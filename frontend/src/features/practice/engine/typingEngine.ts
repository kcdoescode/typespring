export type CharStatus = 'untyped' | 'correct' | 'incorrect'

export type TypingStatus = 'idle' | 'typing' | 'completed'

export interface TypingState {
  readonly targetCode: string
  readonly cursorIndex: number
  readonly typedChars: readonly CharStatus[]
  readonly totalKeystrokes: number
  readonly correctKeystrokes: number
  readonly mistakeCount: number
  readonly startedAtMs: number | null
  readonly finishedAtMs: number | null
  readonly status: TypingStatus
  readonly activeLine: number
}

export interface TypingMetrics {
  readonly wpm: number
  readonly accuracyPercent: number
  readonly elapsedSeconds: number
  readonly progressPercent: number
  readonly mistakes: number
}

function normalizeLineEndings(code: string): string {
  return code.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
}

function computeActiveLine(targetCode: string, cursorIndex: number): number {
  let line = 1
  const limit = Math.min(cursorIndex, targetCode.length)
  for (let i = 0; i < limit; i += 1) {
    if (targetCode[i] === '\n') {
      line += 1
    }
  }
  return line
}

function isIndentChar(char: string | undefined): boolean {
  return char === ' ' || char === '\t'
}

function isSittingOnLeadingIndentation(
  targetCode: string,
  cursorIndex: number,
): boolean {
  if (!isIndentChar(targetCode[cursorIndex])) {
    return false
  }
  const lineStart = targetCode.lastIndexOf('\n', cursorIndex - 1) + 1
  for (let i = lineStart; i < cursorIndex; i += 1) {
    if (!isIndentChar(targetCode[i])) {
      return false
    }
  }
  return true
}

function advanceAcrossIndentation(
  targetCode: string,
  startIndex: number,
  nextTypedChars: CharStatus[],
): number {
  let index = startIndex
  while (index < targetCode.length && isIndentChar(targetCode[index])) {
    nextTypedChars[index] = 'correct'
    index += 1
  }
  return index
}

function findPreviousNewlineAfterIndentation(
  targetCode: string,
  cursorIndex: number,
): number | null {
  if (cursorIndex <= 0) {
    return null
  }
  const prevNewline = targetCode.lastIndexOf('\n', cursorIndex - 1)
  if (prevNewline < 0) {
    return null
  }
  for (let i = prevNewline + 1; i < cursorIndex; i += 1) {
    if (!isIndentChar(targetCode[i])) {
      return null
    }
  }
  return prevNewline
}

function handleBackspace(state: TypingState): TypingState {
  if (state.status === 'idle' || state.status === 'completed') {
    return state
  }

  const nextTypedChars = [...state.typedChars]

  // If the current cursor character was just mistyped, clear its error highlight first.
  if (
    state.cursorIndex < state.targetCode.length &&
    nextTypedChars[state.cursorIndex] === 'incorrect'
  ) {
    nextTypedChars[state.cursorIndex] = 'untyped'
    return {
      ...state,
      typedChars: nextTypedChars,
    }
  }

  if (state.cursorIndex === 0) {
    return state
  }

  const prevNewline = findPreviousNewlineAfterIndentation(
    state.targetCode,
    state.cursorIndex,
  )

  const nextCursor = prevNewline !== null ? prevNewline : state.cursorIndex - 1
  for (let i = nextCursor; i < state.cursorIndex; i += 1) {
    nextTypedChars[i] = 'untyped'
  }

  return {
    ...state,
    cursorIndex: nextCursor,
    typedChars: nextTypedChars,
    activeLine: computeActiveLine(state.targetCode, nextCursor),
  }
}

function handleTab(state: TypingState, nowMs: number): TypingState {
  if (
    state.status === 'completed' ||
    !isSittingOnLeadingIndentation(state.targetCode, state.cursorIndex)
  ) {
    return state
  }

  const nextTypedChars = [...state.typedChars]
  const nextCursor = advanceAcrossIndentation(
    state.targetCode,
    state.cursorIndex,
    nextTypedChars,
  )
  const startedAtMs = state.startedAtMs ?? nowMs
  const completed = nextCursor === state.targetCode.length

  return {
    ...state,
    cursorIndex: nextCursor,
    typedChars: nextTypedChars,
    startedAtMs,
    finishedAtMs: completed ? nowMs : null,
    status: completed ? 'completed' : 'typing',
    activeLine: computeActiveLine(state.targetCode, nextCursor),
  }
}

export function createTypingState(targetCode: string): TypingState {
  const normalized = normalizeLineEndings(targetCode)
  const typedChars: CharStatus[] = Array.from(
    { length: normalized.length },
    () => 'untyped',
  )

  return {
    targetCode: normalized,
    cursorIndex: 0,
    typedChars,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    mistakeCount: 0,
    startedAtMs: null,
    finishedAtMs: null,
    status: 'idle',
    activeLine: 1,
  }
}

export function handleKeyInput(
  state: TypingState,
  key: string,
  nowMs: number,
): TypingState {
  if (state.status === 'completed' || state.targetCode.length === 0) {
    return state
  }

  if (key === 'Backspace') {
    return handleBackspace(state)
  }

  if (key === 'Tab') {
    return handleTab(state, nowMs)
  }

  const charInput = key === 'Enter' ? '\n' : key
  if (charInput.length !== 1) {
    return state
  }

  const startedAtMs = state.startedAtMs ?? nowMs
  const expectedChar = state.targetCode[state.cursorIndex]
  const nextTypedChars = [...state.typedChars]

  if (charInput === expectedChar) {
    nextTypedChars[state.cursorIndex] = 'correct'
    let nextCursor = state.cursorIndex + 1

    if (charInput === '\n') {
      nextCursor = advanceAcrossIndentation(
        state.targetCode,
        nextCursor,
        nextTypedChars,
      )
    }

    const completed = nextCursor === state.targetCode.length

    return {
      ...state,
      cursorIndex: nextCursor,
      typedChars: nextTypedChars,
      totalKeystrokes: state.totalKeystrokes + 1,
      correctKeystrokes: state.correctKeystrokes + 1,
      startedAtMs,
      finishedAtMs: completed ? nowMs : null,
      status: completed ? 'completed' : 'typing',
      activeLine: computeActiveLine(state.targetCode, nextCursor),
    }
  }

  // Strict character progression: register mistake and stay on the broken character.
  nextTypedChars[state.cursorIndex] = 'incorrect'
  return {
    ...state,
    typedChars: nextTypedChars,
    totalKeystrokes: state.totalKeystrokes + 1,
    mistakeCount: state.mistakeCount + 1,
    startedAtMs,
    status: 'typing',
  }
}

export function computeMetrics(
  state: TypingState,
  nowMs: number,
): TypingMetrics {
  const accuracyPercent =
    state.totalKeystrokes === 0
      ? 100
      : Math.round((state.correctKeystrokes / state.totalKeystrokes) * 100)

  const progressPercent =
    state.targetCode.length === 0
      ? 100
      : Math.round((state.cursorIndex / state.targetCode.length) * 100)

  if (state.status === 'idle' || state.startedAtMs === null) {
    return {
      wpm: 0,
      accuracyPercent,
      elapsedSeconds: 0,
      progressPercent,
      mistakes: state.mistakeCount,
    }
  }

  const endTimeMs = state.finishedAtMs ?? nowMs
  const elapsedSeconds = Math.max(0, (endTimeMs - state.startedAtMs) / 1000)
  const wpm = Math.round(
    state.correctKeystrokes / 5 / Math.max(elapsedSeconds / 60, 1 / 60),
  )

  return {
    wpm,
    accuracyPercent,
    elapsedSeconds,
    progressPercent,
    mistakes: state.mistakeCount,
  }
}

export function formatElapsedTime(elapsedSeconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedSeconds))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
