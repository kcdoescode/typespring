import { Link, useParams } from 'react-router'
import { useTrackDetailQuery } from '../api/tracks'
import {
  Breadcrumbs,
  CatalogError,
  CatalogLoading,
} from '../components/CatalogUi'

export function TrackDetailPage() {
  const { trackSlug } = useParams<{ trackSlug: string }>()
  const {
    data: track,
    isPending,
    isError,
    error,
    refetch,
  } = useTrackDetailQuery(trackSlug)

  const totalLessons =
    track?.modules.reduce((sum, mod) => sum + mod.questionCount, 0) ?? 0

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Tracks', to: '/' },
          { label: track?.title ?? trackSlug ?? 'Track' },
        ]}
      />

      {isPending && <CatalogLoading label="Loading track chapters" />}

      {isError && (
        <CatalogError
          error={error}
          fallbackTitle="Could not load track"
          onRetry={() => void refetch()}
        />
      )}

      {!isPending && !isError && track && (
        <div>
          <div className="mb-8 border-l-4 border-[#ea940c] pl-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1f0104]">
                {track.slug}
              </span>
              <span className="text-xs font-medium text-[#1f0104]/65">
                {track.modules.length}{' '}
                {track.modules.length === 1 ? 'chapter' : 'chapters'} &middot;{' '}
                {totalLessons} {totalLessons === 1 ? 'lesson' : 'lessons'}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#1f0104]">
              {track.title}
            </h1>
            <p className="mt-1.5 text-sm text-[#1f0104]/75">
              {track.description}
            </p>
          </div>

          {track.modules.length === 0 ? (
            <div className="rounded-md border border-[#b9bdc7] bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#1f0104]">
                No chapters in this track yet.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-md border border-[#b9bdc7] bg-white">
              <div className="flex items-center justify-between border-b border-[#b9bdc7] bg-[#f8f9fa] px-5 py-3">
                <h2 className="text-xs font-semibold tracking-wide text-[#1f0104]/70 uppercase">
                  Table of Contents
                </h2>
                <span className="font-mono text-xs text-[#1f0104]/60">
                  {track.modules.length} chapters
                </span>
              </div>
              <ul className="divide-y divide-[#b9bdc7]">
                {track.modules.map((module) => (
                  <li key={module.slug}>
                    <Link
                      to={`/modules/${module.slug}`}
                      className="group flex flex-col gap-3 px-5 py-5 transition-colors hover:bg-[#f8f9fa] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <span className="mt-0.5 inline-flex h-8 w-14 shrink-0 items-center justify-center rounded-sm border border-[#b9bdc7] bg-[#f8f9fa] font-mono text-xs font-semibold text-[#1f0104]">
                          Ch. {module.sortOrder}
                        </span>
                        <div>
                          <h3 className="text-base font-semibold text-[#1f0104] group-hover:underline">
                            {module.title}
                          </h3>
                          <p className="mt-1 text-sm leading-relaxed text-[#1f0104]/75">
                            {module.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                        <span className="rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 text-xs font-medium text-[#1f0104]">
                          {module.questionCount}{' '}
                          {module.questionCount === 1 ? 'lesson' : 'lessons'}
                        </span>
                        <span className="text-xs font-medium text-[#ea940c]">
                          Open chapter -&gt;
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
