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

export type Track = z.infer<typeof trackSchema>

export const tracksQueryKey = ['catalog', 'tracks'] as const

export function fetchTracks(signal?: AbortSignal): Promise<Track[]> {
  return fetchJson('/api/v1/tracks', trackListSchema, { signal })
}

export function useTracksQuery() {
  return useQuery({
    queryKey: tracksQueryKey,
    queryFn: ({ signal }) => fetchTracks(signal),
  })
}
