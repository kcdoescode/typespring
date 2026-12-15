import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { postJson } from '../../../lib/apiClient'

export const executionStatusSchema = z.enum([
  'PASSED',
  'FAILED',
  'COMPILE_ERROR',
  'RUNTIME_ERROR',
])

export const testCaseResultSchema = z.object({
  name: z.string().min(1),
  passed: z.boolean(),
  expected: z.string().nullable(),
  actual: z.string().nullable(),
  message: z.string(),
})

export const executionResponseSchema = z.object({
  status: executionStatusSchema,
  stdout: z.string(),
  stderr: z.string(),
  exitCode: z.number().int(),
  executionTimeMs: z.number().nullable(),
  passedTests: z.number().int().nonnegative(),
  totalTests: z.number().int().nonnegative(),
  testResults: z.array(testCaseResultSchema),
  summary: z.string(),
})

export type ExecutionStatus = z.infer<typeof executionStatusSchema>
export type TestCaseResult = z.infer<typeof testCaseResultSchema>
export type ExecutionResponse = z.infer<typeof executionResponseSchema>

export interface RunCodeRequest {
  readonly questionSlug: string
  readonly code: string
}

export function parseExecutionResponse(raw: unknown): ExecutionResponse {
  return executionResponseSchema.parse(raw)
}

export function runCodeRequest(
  input: RunCodeRequest,
): Promise<ExecutionResponse> {
  return postJson('/api/v1/practice/run', input, executionResponseSchema)
}

export function useRunCode() {
  return useMutation({
    mutationFn: runCodeRequest,
  })
}
