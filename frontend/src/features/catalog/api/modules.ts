import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { fetchJson } from '../../../lib/apiClient'
import { difficultySchema, lessonTypeSchema } from './schemas'

export const questionSummarySchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  difficulty: difficultySchema,
  lessonType: lessonTypeSchema,
  sortOrder: z.number().int(),
})

export const moduleDetailSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  trackSlug: z.string().min(1),
  trackTitle: z.string().min(1),
  questions: z.array(questionSummarySchema),
})

export type QuestionSummary = z.infer<typeof questionSummarySchema>
export type ModuleDetail = z.infer<typeof moduleDetailSchema>

export function moduleDetailQueryKey(moduleSlug: string) {
  return ['catalog', 'modules', moduleSlug] as const
}

export function fetchModuleDetail(
  moduleSlug: string,
  signal?: AbortSignal,
): Promise<ModuleDetail> {
  return fetchJson(
    `/api/v1/modules/${encodeURIComponent(moduleSlug)}`,
    moduleDetailSchema,
    { signal },
  )
}

export function useModuleDetailQuery(moduleSlug: string | undefined) {
  return useQuery({
    queryKey: moduleDetailQueryKey(moduleSlug ?? ''),
    queryFn: ({ signal }) => fetchModuleDetail(moduleSlug ?? '', signal),
    enabled: Boolean(moduleSlug),
  })
}
