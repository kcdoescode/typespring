import type { LessonType } from '../../catalog/api/schemas'

export type PracticeMode = 'guided' | 'solve'

export type RightPaneTab = 'output' | 'hints' | 'tutor'

export type HintStep = 'concept' | 'callouts' | 'solution'

export interface HintRevealState {
  readonly concept: boolean
  readonly callouts: boolean
  readonly solution: boolean
}

export type RunOutputState =
  | { readonly status: 'idle' }
  | { readonly status: 'validation_error'; readonly message: string }
  | {
      readonly status: 'captured'
      readonly message: string
      readonly lineCount: number
      readonly charCount: number
      readonly stdout: string | null
      readonly stderr: string | null
      readonly passed: boolean | null
    }

export function getDefaultPracticeMode(lessonType: LessonType): PracticeMode {
  return lessonType === 'STANDARD' ? 'guided' : 'solve'
}

export function getDefaultRightTab(mode: PracticeMode): RightPaneTab {
  return mode === 'guided' ? 'hints' : 'output'
}

export function createHintRevealState(): HintRevealState {
  return {
    concept: false,
    callouts: false,
    solution: false,
  }
}

export function revealHint(
  state: HintRevealState,
  step: HintStep,
): HintRevealState {
  return {
    ...state,
    [step]: true,
  }
}

export function hasAnyHintRevealed(state: HintRevealState): boolean {
  return state.concept || state.callouts || state.solution
}

export function evaluateSolveSubmission(code: string): RunOutputState {
  const trimmed = code.trim()
  if (trimmed.length === 0) {
    return {
      status: 'validation_error',
      message: 'Editor is empty — write a Java solution before running.',
    }
  }

  const normalized = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const lineCount = normalized.split('\n').length

  return {
    status: 'captured',
    message:
      'Solution captured cleanly. Live Java 25 sandbox execution and automated test checks connect in Phase 7.',
    lineCount,
    charCount: normalized.length,
    stdout: null,
    stderr: null,
    passed: null,
  }
}
