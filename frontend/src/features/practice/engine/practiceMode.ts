import { ApiError } from '../../../lib/apiClient'
import type { LessonType } from '../../catalog/api/schemas'
import type { ExecutionResponse, ExecutionStatus } from '../api/execution'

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
  | { readonly status: 'running' }
  | { readonly status: 'validation_error'; readonly message: string }
  | {
      readonly status: 'request_error'
      readonly httpStatus: number | null
      readonly title: string
      readonly message: string
    }
  | { readonly status: 'result'; readonly result: ExecutionResponse }

export type ExecutionBannerTone = 'passed' | 'failed' | 'error'

export interface ExecutionBannerMeta {
  readonly badgeLabel: string
  readonly headline: string
  readonly tone: ExecutionBannerTone
  readonly durationLabel: string | null
}

const statusMetaConfig: Record<
  ExecutionStatus,
  { readonly badgeLabel: string; readonly tone: ExecutionBannerTone }
> = {
  PASSED: { badgeLabel: 'PASSED', tone: 'passed' },
  FAILED: { badgeLabel: 'FAILED', tone: 'failed' },
  COMPILE_ERROR: { badgeLabel: 'COMPILE ERROR', tone: 'error' },
  RUNTIME_ERROR: { badgeLabel: 'RUNTIME ERROR', tone: 'error' },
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

export function validateSolveCode(code: string): string | null {
  if (code.trim().length === 0) {
    return 'Editor is empty — write a Java solution before running.'
  }
  return null
}

export function formatExecutionDuration(
  executionTimeMs: number | null,
): string | null {
  if (executionTimeMs === null || executionTimeMs < 0) {
    return null
  }
  return `${executionTimeMs} ms`
}

export function formatExecutionStatus(
  result: ExecutionResponse,
): ExecutionBannerMeta {
  const config = statusMetaConfig[result.status]
  const durationLabel = formatExecutionDuration(result.executionTimeMs)

  let headline: string
  switch (result.status) {
    case 'PASSED':
      headline = 'All tests passed'
      break
    case 'FAILED':
      headline = `${result.passedTests} of ${result.totalTests} checks passed`
      break
    case 'COMPILE_ERROR':
      headline = 'Compilation failed'
      break
    case 'RUNTIME_ERROR':
      headline = 'Runtime error'
      break
  }

  return {
    badgeLabel: config.badgeLabel,
    headline,
    tone: config.tone,
    durationLabel,
  }
}

export function formatExecutionError(error: unknown): RunOutputState {
  if (error instanceof ApiError) {
    if (error.status === 429) {
      return {
        status: 'request_error',
        httpStatus: 429,
        title: 'Rate limit reached',
        message: error.message,
      }
    }
    if (error.status === 503) {
      return {
        status: 'request_error',
        httpStatus: 503,
        title: 'Sandbox unavailable',
        message: error.message,
      }
    }
    return {
      status: 'request_error',
      httpStatus: error.status,
      title: error.title,
      message: error.message,
    }
  }

  return {
    status: 'request_error',
    httpStatus: null,
    title: 'Network error',
    message:
      error instanceof Error
        ? error.message
        : 'Could not reach the TypeSpring backend service.',
  }
}
