import { useTracksQuery } from './features/catalog/api/tracks'

function App() {
  const { data: tracks, isPending, isError, error, refetch } = useTracksQuery()

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#1f0104]">
      <header className="border-b border-[#b9bdc7] bg-[#f8f9fa]">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block h-3 w-3 rounded-xs bg-[#ea940c]"
              aria-hidden="true"
            />
            <span className="font-mono text-base font-semibold tracking-tight text-[#1f0104]">
              TypeSpring
            </span>
          </div>
          <span className="rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 text-xs font-medium text-[#1f0104]">
            Java &amp; Spring Boot
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8 border-l-4 border-[#ea940c] pl-4">
          <h1 className="text-2xl font-semibold tracking-tight text-[#1f0104]">
            Practice Tracks
          </h1>
          <p className="mt-1.5 text-sm text-[#1f0104]/75">
            Choose a curriculum track to build clean Java and Spring Boot
            code-typing muscle memory.
          </p>
        </div>

        {isPending && (
          <div
            className="space-y-4"
            role="status"
            aria-label="Loading practice tracks"
          >
            {[0, 1].map((placeholder) => (
              <div
                key={placeholder}
                className="rounded-md border border-[#b9bdc7] bg-white p-6"
              >
                <div className="h-4 w-24 rounded-sm bg-[#c8d7f6]/60" />
                <div className="mt-3 h-5 w-44 rounded-sm bg-[#b9bdc7]/40" />
                <div className="mt-2 h-4 w-full max-w-md rounded-sm bg-[#b9bdc7]/30" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div
            className="rounded-md border border-[#ea940c] bg-white p-6"
            role="alert"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#1f0104]">
                  Could not load practice tracks
                </h2>
                <p className="mt-1 text-sm text-[#1f0104]/75">
                  {error instanceof Error
                    ? error.message
                    : 'Please verify the backend service is running.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void refetch()}
                className="shrink-0 cursor-pointer rounded-md bg-[#ea940c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#ea940c]/90"
              >
                Retry
              </button>
            </div>
          </div>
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
              <li
                key={track.slug}
                className="flex flex-col justify-between rounded-md border border-[#b9bdc7] bg-white p-6"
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
                <div className="mt-5 border-t border-[#b9bdc7]/60 pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ea940c]">
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full bg-[#ea940c]"
                      aria-hidden="true"
                    />
                    Ready
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

export default App
