import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { fetchJson } from '../../../lib/apiClient'
import { difficultySchema, lessonTypeSchema } from './schemas'

export const lineCalloutSchema = z.object({
  line: z.number().int().positive(),
  label: z.string().min(1),
  text: z.string().min(1),
})

export const chapterLessonSummarySchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  lessonType: lessonTypeSchema,
  sortOrder: z.number().int(),
})

export const questionDetailSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  difficulty: difficultySchema,
  lessonType: lessonTypeSchema,
  prompt: z.string(),
  code: z.string().min(1),
  starterCode: z.string(),
  sampleOutput: z.string(),
  explanation: z.string().min(1),
  callouts: z.array(lineCalloutSchema),
  moduleSlug: z.string().min(1),
  moduleTitle: z.string().min(1),
  trackSlug: z.string().min(1),
  chapterNumber: z.number().int().positive(),
  lessonNumber: z.number().int().positive(),
  chapterLessons: z.array(chapterLessonSummarySchema),
  nextQuestionSlug: z.string().nullable(),
  previousQuestionSlug: z.string().nullable(),
})

export type LineCallout = z.infer<typeof lineCalloutSchema>
export type ChapterLessonSummary = z.infer<typeof chapterLessonSummarySchema>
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
