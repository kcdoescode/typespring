import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { fetchJson } from '../../../lib/apiClient'
import { difficultySchema } from './schemas'

export const lineCalloutSchema = z.object({
  line: z.number().int().positive(),
  label: z.string().min(1),
  text: z.string().min(1),
})

export const questionDetailSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  difficulty: difficultySchema,
  code: z.string().min(1),
  explanation: z.string().min(1),
  callouts: z.array(lineCalloutSchema),
  moduleSlug: z.string().min(1),
  moduleTitle: z.string().min(1),
  trackSlug: z.string().min(1),
  nextQuestionSlug: z.string().nullable(),
  previousQuestionSlug: z.string().nullable(),
})

export type LineCallout = z.infer<typeof lineCalloutSchema>
export type QuestionDetail = z.infer<typeof questionDetailSchema>

export function questionDetailQueryKey(questionSlug: string) {
  return ['catalog', 'questions', questionSlug] as const
}

export function fetchQuestionDetail(
  questionSlug: string,
  signal?: AbortSignal,
): Promise<QuestionDetail> {
  return fetchJson(
    `/api/v1/questions/${encodeURIComponent(questionSlug)}`,
    questionDetailSchema,
    { signal },
  )
}

export function useQuestionDetailQuery(questionSlug: string | undefined) {
  return useQuery({
    queryKey: questionDetailQueryKey(questionSlug ?? ''),
    queryFn: ({ signal }) => fetchQuestionDetail(questionSlug ?? '', signal),
    enabled: Boolean(questionSlug),
  })
}
