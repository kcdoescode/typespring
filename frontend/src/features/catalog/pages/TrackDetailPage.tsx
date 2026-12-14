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

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Tracks', to: '/' },
          { label: track?.title ?? trackSlug ?? 'Track' },
        ]}
      />

      {isPending && <CatalogLoading label="Loading track modules" />}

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
            <span className="rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1f0104]">
              {track.slug}
            </span>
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
                No modules in this track yet.
              </p>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {track.modules.map((module) => (
                <li key={module.slug}>
                  <Link
                    to={`/modules/${module.slug}`}
                    className="group flex h-full flex-col justify-between rounded-md border border-[#b9bdc7] bg-white p-6 transition-colors hover:border-[#1f0104]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-xs text-[#1f0104]/60">
                          Module {module.sortOrder}
                        </span>
                        <span className="rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 text-xs font-medium text-[#1f0104]">
                          {module.questionCount}{' '}
                          {module.questionCount === 1 ? 'drill' : 'drills'}
                        </span>
                      </div>
                      <h2 className="mt-3 text-lg font-semibold text-[#1f0104]">
                        {module.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#1f0104]/80">
                        {module.description}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#b9bdc7]/60 pt-3">
                      <span className="text-xs font-medium text-[#ea940c]">
                        Open module
                      </span>
                      <span
                        className="text-sm font-medium text-[#1f0104]/60 transition-transform group-hover:translate-x-0.5 group-hover:text-[#1f0104]"
                        aria-hidden="true"
                      >
                        -&gt;
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
