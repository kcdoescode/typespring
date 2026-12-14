import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { QuestionDetail } from '../../catalog/api/questions'
import {
  computeMetrics,
  createTypingState,
  formatElapsedTime,
  handleKeyInput,
  type TypingState,
} from '../engine/typingEngine'
import { TypingTelemetryBar } from './TypingTelemetryBar'

interface LineSegment {
  readonly lineNumber: number
  readonly startIndex: number
  readonly text: string
  readonly hasNewline: boolean
}

function splitLinesWithOffsets(code: string): LineSegment[] {
  const rawLines = code.split('\n')
  const segments: LineSegment[] = []
  let offset = 0

  for (let i = 0; i < rawLines.length; i += 1) {
    const text = rawLines[i]
    const hasNewline = i < rawLines.length - 1
    segments.push({
      lineNumber: i + 1,
      startIndex: offset,
      text,
      hasNewline,
    })
    offset += text.length + (hasNewline ? 1 : 0)
  }

  return segments
}

function isInteractiveElement(element: Element | null): boolean {
  if (!element) {
    return false
  }
  const tagName = element.tagName
  return (
    tagName === 'INPUT' ||
    tagName === 'TEXTAREA' ||
    tagName === 'SELECT' ||
    tagName === 'BUTTON' ||
    tagName === 'A'
  )
}

interface TypingPracticeWorkspaceProps {
  readonly question: QuestionDetail
  readonly onActiveLineChange?: (lineNumber: number) => void
}

export function TypingPracticeWorkspace({
  question,
  onActiveLineChange,
}: TypingPracticeWorkspaceProps) {
  const [typingState, setTypingState] = useState<TypingState>(() =>
    createTypingState(question.code),
  )
  const [nowMs, setNowMs] = useState<number>(() => Date.now())
  const [isFocused, setIsFocused] = useState<boolean>(false)
  const [isRecallMode, setIsRecallMode] = useState<boolean>(false)
  const inputRef = useRef<HTMLTextAreaElement | null>(null)

  const lines = useMemo(
    () => splitLinesWithOffsets(typingState.targetCode),
    [typingState.targetCode],
  )
  const calloutLines = useMemo(
    () => new Set(question.callouts.map((callout) => callout.line)),
    [question.callouts],
  )

  useEffect(() => {
    onActiveLineChange?.(typingState.activeLine)
  }, [onActiveLineChange, typingState.activeLine])

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true })
  }, [])

  const restartDrill = useCallback(() => {
    setTypingState(createTypingState(question.code))
    setNowMs(Date.now())
    focusInput()
  }, [focusInput, question.code])

  const applyKey = useCallback((key: string) => {
    const timestamp = Date.now()
    setNowMs(timestamp)
    setTypingState((prev) => handleKeyInput(prev, key, timestamp))
  }, [])

  useEffect(() => {
    if (typingState.status !== 'typing') {
      return undefined
    }
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now())
    }, 200)
    return () => {
      window.clearInterval(intervalId)
    }
  }, [typingState.status])

  useEffect(() => {
    focusInput()
  }, [focusInput])

  useEffect(() => {
    function handleWindowKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return
      }

      if (event.key === 'Escape') {
        event.preventDefault()
        restartDrill()
        return
      }

      if (isFocused || typingState.status === 'completed') {
        return
      }

      if (isInteractiveElement(document.activeElement)) {
        return
      }

      if (
        event.key === 'Enter' ||
        event.key === 'Tab' ||
        event.key === 'Backspace' ||
        event.key.length === 1
      ) {
        event.preventDefault()
        focusInput()
        applyKey(event.key)
      }
    }

    window.addEventListener('keydown', handleWindowKeyDown)
    return () => {
      window.removeEventListener('keydown', handleWindowKeyDown)
    }
  }, [applyKey, focusInput, isFocused, restartDrill, typingState.status])

  function handleTextareaKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      restartDrill()
      return
    }

    if (event.key === 'Unidentified') {
      return
    }

    if (
      event.key === 'Tab' ||
      event.key === 'Enter' ||
      event.key === 'Backspace' ||
      event.key === ' ' ||
      event.key.length === 1
    ) {
      event.preventDefault()
      applyKey(event.key)
    }
  }

  function handleTextareaChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const rawValue = event.target.value
    if (!rawValue) {
      return
    }
    for (const ch of rawValue) {
      applyKey(ch === '\n' ? 'Enter' : ch)
    }
  }

  const metrics = computeMetrics(typingState, nowMs)
  const hasCurrentMistake =
    typingState.status === 'typing' &&
    typingState.cursorIndex < typingState.targetCode.length &&
    typingState.typedChars[typingState.cursorIndex] === 'incorrect'

  return (
    <div className="space-y-4">
      <TypingTelemetryBar
        metrics={metrics}
        status={typingState.status}
        onRestart={restartDrill}
      />

      {typingState.status === 'completed' && (
        <section
          aria-label="Lesson completed"
          className="rounded-md border border-[#ea940c] bg-white p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-block rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 text-xs font-semibold text-[#1f0104]">
                Lesson complete
              </span>
              <h2 className="mt-2 text-lg font-semibold text-[#1f0104]">
                {metrics.wpm} WPM &middot; {metrics.accuracyPercent}% accuracy
              </h2>
              <p className="mt-1 text-sm text-[#1f0104]/75">
                Finished in {formatElapsedTime(metrics.elapsedSeconds)} with{' '}
                {metrics.mistakes}{' '}
                {metrics.mistakes === 1 ? 'mistake' : 'mistakes'}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={restartDrill}
                className="cursor-pointer rounded-md border border-[#b9bdc7] bg-[#f8f9fa] px-4 py-2 text-sm font-medium text-[#1f0104] transition-colors hover:border-[#1f0104]"
              >
                Retry lesson
              </button>
              {question.nextQuestionSlug && (
                <Link
                  to={`/practice/${question.nextQuestionSlug}`}
                  className="inline-flex items-center rounded-md bg-[#ea940c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#ea940c]/90"
                >
                  Next lesson -&gt;
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      <section
        aria-label="Interactive code typing editor"
        onClick={focusInput}
        className={`relative cursor-text overflow-hidden rounded-md border bg-white ${
          isFocused ? 'border-[#1f0104]' : 'border-[#b9bdc7]'
        }`}
      >
        <textarea
          ref={inputRef}
          value=""
          onChange={handleTextareaChange}
          onKeyDown={handleTextareaKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label={`Type code for ${question.title}`}
          className="sr-only"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#b9bdc7] bg-[#f8f9fa] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-medium text-[#1f0104]">
              Guided Type
            </span>
            <span className="text-xs text-[#1f0104]/60">
              Line {typingState.activeLine} of {lines.length}
            </span>
          </div>

          <button
            type="button"
            aria-pressed={isRecallMode}
            onClick={(event) => {
              event.stopPropagation()
              setIsRecallMode((prev) => !prev)
              focusInput()
            }}
            className={`cursor-pointer rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
              isRecallMode
                ? 'border-[#ea940c] bg-[#ea940c]/15 text-[#1f0104]'
                : 'border-[#b9bdc7] bg-white text-[#1f0104]/80 hover:border-[#1f0104]'
            }`}
          >
            {isRecallMode ? 'Recall mode: ON' : 'Recall mode (hide guide)'}
          </button>
        </div>

        {!isFocused && typingState.status !== 'completed' && (
          <div className="border-b border-[#b9bdc7] bg-[#c8d7f6]/45 px-4 py-2 text-xs font-medium text-[#1f0104]">
            Click or press any key to focus the code editor
          </div>
        )}

        <div className="overflow-x-auto py-3">
          <pre className="font-mono text-sm leading-6">
            <code>
              {lines.map((line) => {
                const isActiveLine =
                  typingState.status !== 'completed' &&
                  line.lineNumber === typingState.activeLine
                const hasCallout = calloutLines.has(line.lineNumber)
                const newlineIndex = line.startIndex + line.text.length
                const isCursorOnNewline =
                  line.hasNewline &&
                  typingState.status !== 'completed' &&
                  typingState.cursorIndex === newlineIndex
                const isNewlineIncorrect =
                  isCursorOnNewline &&
                  typingState.typedChars[newlineIndex] === 'incorrect'

                return (
                  <div
                    key={line.lineNumber}
                    className={`flex px-4 ${
                      isActiveLine
                        ? 'border-l-2 border-[#ea940c] bg-[#c8d7f6]/30'
                        : 'border-l-2 border-transparent'
                    }`}
                  >
                    <span
                      className={`mr-4 flex w-8 shrink-0 items-center justify-end gap-1.5 select-none text-xs leading-6 ${
                        isActiveLine
                          ? 'font-semibold text-[#ea940c]'
                          : 'text-[#1f0104]/45'
                      }`}
                    >
                      {hasCallout && (
                        <span
                          className="inline-block h-1.5 w-1.5 rounded-full bg-[#ea940c]"
                          title="Has line callout"
                        />
                      )}
                      <span>{line.lineNumber}</span>
                    </span>

                    <span className="whitespace-pre">
                      {line.text.split('').map((char, colIndex) => {
                        const charIndex = line.startIndex + colIndex
                        const charStatus = typingState.typedChars[charIndex]
                        const isCursor =
                          typingState.status !== 'completed' &&
                          charIndex === typingState.cursorIndex
                        const isHiddenRecallChar =
                          isRecallMode &&
                          charStatus !== 'correct' &&
                          typingState.status !== 'completed'

                        let className = 'text-[#6b7280]'
                        if (isHiddenRecallChar) {
                          if (isCursor && charStatus === 'incorrect') {
                            className =
                              'rounded-[2px] bg-[#dc2626]/25 text-transparent select-none underline decoration-2 decoration-[#dc2626]'
                          } else if (isCursor) {
                            className =
                              'rounded-[2px] bg-[#ea940c] text-transparent select-none'
                          } else if (char !== ' ' && char !== '\t') {
                            className =
                              'rounded-[2px] bg-[#b9bdc7]/25 text-transparent select-none'
                          } else {
                            className = 'text-transparent select-none'
                          }
                        } else if (isCursor && charStatus === 'incorrect') {
                          className =
                            'rounded-[2px] bg-[#dc2626]/20 text-[#991b1b] underline decoration-2 decoration-[#dc2626]'
                        } else if (isCursor) {
                          className =
                            'rounded-[2px] bg-[#ea940c] text-[#f8f9fa]'
                        } else if (charStatus === 'correct') {
                          className = 'text-[#1f0104]'
                        } else if (charStatus === 'incorrect') {
                          className = 'bg-[#dc2626]/15 text-[#991b1b]'
                        }

                        return (
                          <span key={charIndex} className={className}>
                            {char}
                          </span>
                        )
                      })}

                      {line.hasNewline && (
                        <span
                          className={
                            isNewlineIncorrect
                              ? 'ml-0.5 rounded-[2px] bg-[#dc2626]/20 px-1 text-xs text-[#991b1b]'
                              : isCursorOnNewline
                                ? 'ml-0.5 rounded-[2px] bg-[#ea940c] px-1 text-xs text-[#f8f9fa]'
                                : 'ml-0.5 text-xs text-[#b9bdc7]'
                          }
                          aria-hidden="true"
                        >
                          &#8629;
                        </span>
                      )}
                    </span>
                  </div>
                )
              })}
            </code>
          </pre>
        </div>

        {hasCurrentMistake && (
          <div className="border-t border-[#dc2626]/30 bg-[#dc2626]/10 px-4 py-2 text-xs font-medium text-[#991b1b]">
            {isRecallMode
              ? 'Unexpected keystroke at cursor — try again or press Backspace.'
              : 'Mismatch at current cursor — type the highlighted character or press Backspace.'}
          </div>
        )}
      </section>
    </div>
  )
}
