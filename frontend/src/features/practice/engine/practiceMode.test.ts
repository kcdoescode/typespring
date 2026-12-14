import { describe, expect, it } from 'vitest'
import {
  createHintRevealState,
  evaluateSolveSubmission,
  getDefaultPracticeMode,
  getDefaultRightTab,
  hasAnyHintRevealed,
  revealHint,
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

  it('rejects empty submissions and captures non-empty solve code metadata', () => {
    expect(evaluateSolveSubmission('   \n\t  ')).toEqual({
      status: 'validation_error',
      message: 'Editor is empty — write a Java solution before running.',
    })

    const captured = evaluateSolveSubmission(
      'void main() {\r\n    IO.println("Hi");\r\n}',
    )
    expect(captured).toEqual({
      status: 'captured',
      message:
        'Solution captured cleanly. Live Java 25 sandbox execution and automated test checks connect in Phase 7.',
      lineCount: 3,
      charCount: 37,
      stdout: null,
      stderr: null,
      passed: null,
    })
  })
})
