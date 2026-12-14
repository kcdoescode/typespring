import { describe, expect, it } from 'vitest'
import {
  computeMetrics,
  createTypingState,
  formatElapsedTime,
  handleKeyInput,
  type TypingState,
} from './typingEngine'

function typeSequence(
  initial: TypingState,
  keys: readonly string[],
  startMs = 1000,
  stepMs = 100,
): TypingState {
  return keys.reduce(
    (state, key, index) => handleKeyInput(state, key, startMs + index * stepMs),
    initial,
  )
}

describe('typingEngine', () => {
  it('initializes idle state and normalizes CRLF line endings to LF', () => {
    const state = createTypingState('int x = 1;\r\nreturn x;')

    expect(state.targetCode).toBe('int x = 1;\nreturn x;')
    expect(state.cursorIndex).toBe(0)
    expect(state.status).toBe('idle')
    expect(state.startedAtMs).toBeNull()
    expect(state.finishedAtMs).toBeNull()
    expect(state.activeLine).toBe(1)
    expect(state.typedChars.every((c) => c === 'untyped')).toBe(true)

    expect(computeMetrics(state, 5000)).toEqual({
      wpm: 0,
      accuracyPercent: 100,
      elapsedSeconds: 0,
      progressPercent: 0,
      mistakes: 0,
    })
  })

  it('starts the timer on the first valid typing keystroke and ignores modifier keys', () => {
    let state = createTypingState('ab')
    state = handleKeyInput(state, 'Shift', 1000)
    state = handleKeyInput(state, 'Control', 1100)
    expect(state.status).toBe('idle')
    expect(state.startedAtMs).toBeNull()

    state = handleKeyInput(state, 'a', 2500)
    expect(state.status).toBe('typing')
    expect(state.startedAtMs).toBe(2500)
    expect(state.cursorIndex).toBe(1)
    expect(state.typedChars).toEqual(['correct', 'untyped'])
  })

  it('records mistakes without advancing cursor and keeps mistake counts honest', () => {
    let state = createTypingState('ab')
    state = handleKeyInput(state, 'x', 1000)

    expect(state.cursorIndex).toBe(0)
    expect(state.typedChars).toEqual(['incorrect', 'untyped'])
    expect(state.totalKeystrokes).toBe(1)
    expect(state.correctKeystrokes).toBe(0)
    expect(state.mistakeCount).toBe(1)

    state = handleKeyInput(state, 'a', 1200)
    expect(state.cursorIndex).toBe(1)
    expect(state.typedChars).toEqual(['correct', 'untyped'])
    expect(state.totalKeystrokes).toBe(2)
    expect(state.correctKeystrokes).toBe(1)
    expect(state.mistakeCount).toBe(1)
  })

  it('handles Enter and auto-skips leading Java indentation without inflating keystrokes', () => {
    const initial = createTypingState('{\n    int x;\n}')
    let state = handleKeyInput(initial, '{', 1000)
    expect(state.activeLine).toBe(1)

    state = handleKeyInput(state, 'Enter', 1200)
    // Cursor skips past '\n' (1) and the 4 leading spaces (2..5) straight to 'i' (6).
    expect(state.cursorIndex).toBe(6)
    expect(state.activeLine).toBe(2)
    expect(state.typedChars.slice(0, 6)).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ])
    expect(state.totalKeystrokes).toBe(2)
    expect(state.correctKeystrokes).toBe(2)
  })

  it('supports Tab to skip leading indentation on the current line', () => {
    const initial = createTypingState('    return 1;')
    const afterTab = handleKeyInput(initial, 'Tab', 1000)

    expect(afterTab.cursorIndex).toBe(4)
    expect(afterTab.status).toBe('typing')
    expect(afterTab.startedAtMs).toBe(1000)
    expect(afterTab.typedChars.slice(0, 4)).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
    ])
    expect(afterTab.totalKeystrokes).toBe(0)

    // Tab mid-line when not on leading indentation is ignored.
    const ignored = handleKeyInput(afterTab, 'Tab', 1100)
    expect(ignored).toBe(afterTab)
  })

  it('steps Backspace across auto-skipped indentation back to previous newline and preserves mistakes', () => {
    const initial = createTypingState('a\n    bc')
    let state = typeSequence(initial, ['a', 'Enter', 'x'], 1000, 100)
    expect(state.cursorIndex).toBe(6)
    expect(state.typedChars[6]).toBe('incorrect')
    expect(state.mistakeCount).toBe(1)

    // First Backspace clears the mistyped status at cursorIndex 6.
    state = handleKeyInput(state, 'Backspace', 1300)
    expect(state.cursorIndex).toBe(6)
    expect(state.typedChars[6]).toBe('untyped')
    expect(state.mistakeCount).toBe(1)

    // Second Backspace steps across the 4 leading spaces back to the newline (index 1).
    state = handleKeyInput(state, 'Backspace', 1400)
    expect(state.cursorIndex).toBe(1)
    expect(state.activeLine).toBe(1)
    expect(state.typedChars.slice(0, 6)).toEqual([
      'correct',
      'untyped',
      'untyped',
      'untyped',
      'untyped',
      'untyped',
    ])
    expect(state.mistakeCount).toBe(1)
    expect(state.totalKeystrokes).toBe(3)
  })

  it('completes on final correct char and computes exact WPM and accuracy', () => {
    // 10 chars total: type 1 mistake then all 10 chars correctly over 30s (1000ms -> 31000ms).
    const initial = createTypingState('int x = 1;')
    let state = handleKeyInput(initial, 'z', 1000)
    expect(state.status).toBe('typing')

    const chars = 'int x = 1;'.split('')
    for (let i = 0; i < chars.length - 1; i += 1) {
      state = handleKeyInput(state, chars[i], 2000 + i * 500)
    }

    // Wrong last character keeps drill open rather than completing.
    state = handleKeyInput(state, '!', 30000)
    expect(state.status).toBe('typing')
    expect(state.finishedAtMs).toBeNull()

    // Correct last character at 31000ms completes the drill.
    state = handleKeyInput(state, ';', 31000)
    expect(state.status).toBe('completed')
    expect(state.finishedAtMs).toBe(31000)
    expect(state.cursorIndex).toBe(10)

    // 10 correct out of 12 total keystrokes -> 83% accuracy; 10/5 = 2 words in 0.5 min = 4 WPM.
    const metrics = computeMetrics(state, 99000)
    expect(metrics).toEqual({
      wpm: 4,
      accuracyPercent: 83,
      elapsedSeconds: 30,
      progressPercent: 100,
      mistakes: 2,
    })

    // Fresh state acts as clean reset.
    const reset = createTypingState(state.targetCode)
    expect(reset.status).toBe('idle')
    expect(reset.cursorIndex).toBe(0)
    expect(reset.mistakeCount).toBe(0)
  })

  it('formats elapsed seconds as mm:ss', () => {
    expect(formatElapsedTime(0)).toBe('0:00')
    expect(formatElapsedTime(9.8)).toBe('0:09')
    expect(formatElapsedTime(65)).toBe('1:05')
  })
})
