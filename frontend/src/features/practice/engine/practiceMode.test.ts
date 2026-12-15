import { describe, expect, it } from 'vitest'
import { ApiError } from '../../../lib/apiClient'
import {
  createHintRevealState,
  formatExecutionError,
  formatExecutionStatus,
  getDefaultPracticeMode,
  getDefaultRightTab,
  hasAnyHintRevealed,
  revealHint,
  validateSolveCode,
} from './practiceMode'

describe('practiceMode', () => {
  it('defaults STANDARD lessons to guided mode and DEBUG/INTERVIEW lessons to solve mode', () => {
    expect(getDefaultPracticeMode('STANDARD')).toBe('guided')
    expect(getDefaultPracticeMode('DEBUG')).toBe('solve')
    expect(getDefaultPracticeMode('INTERVIEW')).toBe('solve')
  })

  it('defaults guided mode right pane to hints and solve mode right pane to output', () => {
    expect(getDefaultRightTab('guided')).toBe('hints')
    expect(getDefaultRightTab('solve')).toBe('output')
  })

  it('supports progressive spoiler-free hint disclosure and full reset', () => {
    let hints = createHintRevealState()
    expect(hints).toEqual({ concept: false, callouts: false, solution: false })
    expect(hasAnyHintRevealed(hints)).toBe(false)

    hints = revealHint(hints, 'concept')
    expect(hints).toEqual({ concept: true, callouts: false, solution: false })
    expect(hasAnyHintRevealed(hints)).toBe(true)

    hints = revealHint(hints, 'callouts')
    expect(hints).toEqual({ concept: true, callouts: true, solution: false })

    hints = revealHint(hints, 'solution')
    expect(hints).toEqual({ concept: true, callouts: true, solution: true })

    const hidden = createHintRevealState()
    expect(hasAnyHintRevealed(hidden)).toBe(false)
  })

  it('validates blank vs non-empty solve code', () => {
    expect(validateSolveCode('   \n\t  ')).toBe(
      'Editor is empty — write a Java solution before running.',
    )
    expect(validateSolveCode('void main() { IO.println("Hi"); }')).toBeNull()
  })

  it('formats execution status banners across all execution verdicts', () => {
    expect(
      formatExecutionStatus({
        status: 'PASSED',
        stdout: 'Hello, World!\n',
        stderr: '',
        exitCode: 0,
        executionTimeMs: 22,
        passedTests: 1,
        totalTests: 1,
        testResults: [],
        summary: 'All checks passed.',
      }),
    ).toEqual({
      badgeLabel: 'PASSED',
      headline: 'All tests passed',
      tone: 'passed',
      durationLabel: '22 ms',
    })

    expect(
      formatExecutionStatus({
        status: 'FAILED',
        stdout: 'Hellloo\n',
        stderr: '',
        exitCode: 0,
        executionTimeMs: 18,
        passedTests: 1,
        totalTests: 3,
        testResults: [],
        summary: '1 of 3 checks passed.',
      }),
    ).toEqual({
      badgeLabel: 'FAILED',
      headline: '1 of 3 checks passed',
      tone: 'failed',
      durationLabel: '18 ms',
    })

    expect(
      formatExecutionStatus({
        status: 'COMPILE_ERROR',
        stdout: '',
        stderr: 'error',
        exitCode: 1,
        executionTimeMs: null,
        passedTests: 0,
        totalTests: 1,
        testResults: [],
        summary: 'Compilation failed.',
      }),
    ).toEqual({
      badgeLabel: 'COMPILE ERROR',
      headline: 'Compilation failed',
      tone: 'error',
      durationLabel: null,
    })

    expect(
      formatExecutionStatus({
        status: 'RUNTIME_ERROR',
        stdout: '',
        stderr: 'NPE',
        exitCode: 1,
        executionTimeMs: 12,
        passedTests: 0,
        totalTests: 1,
        testResults: [],
        summary: 'Runtime error.',
      }),
    ).toEqual({
      badgeLabel: 'RUNTIME ERROR',
      headline: 'Runtime error',
      tone: 'error',
      durationLabel: '12 ms',
    })
  })

  it('formats 429, 503, and network errors cleanly for Output Board', () => {
    expect(
      formatExecutionError(
        new ApiError(
          429,
          'Too many requests',
          'Rate limit exceeded: maximum 15 code runs per minute.',
        ),
      ),
    ).toEqual({
      status: 'request_error',
      httpStatus: 429,
      title: 'Rate limit reached',
      message: 'Rate limit exceeded: maximum 15 code runs per minute.',
    })

    expect(
      formatExecutionError(
        new ApiError(
          503,
          'Execution sandbox unavailable',
          'Code execution sandbox is not configured.',
        ),
      ),
    ).toEqual({
      status: 'request_error',
      httpStatus: 503,
      title: 'Sandbox unavailable',
      message: 'Code execution sandbox is not configured.',
    })

    expect(formatExecutionError(new Error('Failed to fetch'))).toEqual({
      status: 'request_error',
      httpStatus: null,
      title: 'Network error',
      message: 'Failed to fetch',
    })
  })
})
