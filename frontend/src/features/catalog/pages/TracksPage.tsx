import { Link } from 'react-router'
import { useTracksQuery } from '../api/tracks'
import { CatalogError, CatalogLoading } from '../components/CatalogUi'

export function TracksPage() {
  const { data: tracks, isPending, isError, error, refetch } = useTracksQuery()

  return (
    <div>
      <div className="mb-8 border-l-4 border-[#ea940c] pl-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1f0104]">
          Practice Tracks
        </h1>
        <p className="mt-1.5 text-sm text-[#1f0104]/75">
          Choose a curriculum track to build clean Java and Spring Boot
          code-typing muscle memory.
        </p>
      </div>

      {isPending && <CatalogLoading label="Loading practice tracks" />}

      {isError && (
        <CatalogError
          error={error}
          fallbackTitle="Could not load practice tracks"
          onRetry={() => void refetch()}
        />
      )}

      {!isPending && !isError && tracks.length === 0 && (
        <div className="rounded-md border border-[#b9bdc7] bg-white p-8 text-center">
          <p className="text-sm font-medium text-[#1f0104]">
            No practice tracks available yet.
          </p>
          <p className="mt-1 text-xs text-[#1f0104]/70">
            Tracks seeded by the backend database will appear here.
          </p>
        </div>
      )}

      {!isPending && !isError && tracks.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {tracks.map((track) => (
            <li key={track.slug}>
              <Link
                to={`/tracks/${track.slug}`}
                className="group flex h-full flex-col justify-between rounded-md border border-[#b9bdc7] bg-white p-6 transition-colors hover:border-[#1f0104]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1f0104]">
                      {track.slug}
                    </span>
                    <span className="text-xs font-medium text-[#1f0104]/60">
                      Track {track.sortOrder}
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-[#1f0104]">
                    {track.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#1f0104]/80">
                    {track.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#b9bdc7]/60 pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ea940c]">
                    Explore modules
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
  )
}
