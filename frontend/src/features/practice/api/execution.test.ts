import { describe, expect, it } from 'vitest'
import { ZodError } from 'zod'
import { parseExecutionResponse } from './execution'

describe('execution schema parser', () => {
  it('parses PASSED and FAILED responses with stdout and test diffs', () => {
    const failed = parseExecutionResponse({
      status: 'FAILED',
      stdout: 'Hellloo\n',
      stderr: '',
      exitCode: 0,
      executionTimeMs: 24,
      passedTests: 0,
      totalTests: 1,
      testResults: [
        {
          name: 'Expected output',
          passed: false,
          expected: 'Hello, World!',
          actual: 'Hellloo',
          message: 'Output did not match expected output.',
        },
      ],
      summary: 'Program ran, but output did not match the expected result.',
    })

    expect(failed.status).toBe('FAILED')
    expect(failed.stdout).toBe('Hellloo\n')
    expect(failed.executionTimeMs).toBe(24)
    expect(failed.testResults[0].actual).toBe('Hellloo')

    const compileError = parseExecutionResponse({
      status: 'COMPILE_ERROR',
      stdout: '',
      stderr: "Solution.java:2: error: ';' expected",
      exitCode: 1,
      executionTimeMs: null,
      passedTests: 0,
      totalTests: 1,
      testResults: [
        {
          name: 'Compilation',
          passed: false,
          expected: null,
          actual: null,
          message: "Solution.java:2: error: ';' expected",
        },
      ],
      summary: 'Compilation failed.',
    })

    expect(compileError.status).toBe('COMPILE_ERROR')
    expect(compileError.executionTimeMs).toBeNull()
  })

  it('rejects unexpected status values or missing required fields', () => {
    expect(() =>
      parseExecutionResponse({
        status: 'UNKNOWN_STATUS',
        stdout: '',
        stderr: '',
        exitCode: 0,
        executionTimeMs: null,
        passedTests: 0,
        totalTests: 0,
        testResults: [],
        summary: '',
      }),
    ).toThrow(ZodError)
  })
})
