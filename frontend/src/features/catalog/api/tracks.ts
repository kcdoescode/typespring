import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { fetchJson } from '../../../lib/apiClient'

export const trackSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  sortOrder: z.number().int(),
})

export const trackListSchema = z.array(trackSchema)

export const moduleSummarySchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  sortOrder: z.number().int(),
  questionCount: z.number().int().nonnegative(),
})

export const trackDetailSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  modules: z.array(moduleSummarySchema),
})

export type Track = z.infer<typeof trackSchema>
export type ModuleSummary = z.infer<typeof moduleSummarySchema>
export type TrackDetail = z.infer<typeof trackDetailSchema>

export const tracksQueryKey = ['catalog', 'tracks'] as const

export function trackDetailQueryKey(trackSlug: string) {
  return ['catalog', 'tracks', trackSlug] as const
}

export function fetchTracks(signal?: AbortSignal): Promise<Track[]> {
  return fetchJson('/api/v1/tracks', trackListSchema, { signal })
}

export function fetchTrackDetail(
  trackSlug: string,
  signal?: AbortSignal,
): Promise<TrackDetail> {
  return fetchJson(
    `/api/v1/tracks/${encodeURIComponent(trackSlug)}`,
    trackDetailSchema,
    { signal },
  )
}

export function useTracksQuery() {
  return useQuery({
    queryKey: tracksQueryKey,
    queryFn: ({ signal }) => fetchTracks(signal),
  })
}

export function useTrackDetailQuery(trackSlug: string | undefined) {
  return useQuery({
    queryKey: trackDetailQueryKey(trackSlug ?? ''),
    queryFn: ({ signal }) => fetchTrackDetail(trackSlug ?? '', signal),
    enabled: Boolean(trackSlug),
  })
}
