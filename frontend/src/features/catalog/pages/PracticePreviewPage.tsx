import { Link, useParams } from 'react-router'
import { useQuestionDetailQuery } from '../api/questions'
import {
  Breadcrumbs,
  CatalogError,
  CatalogLoading,
  DifficultyBadge,
} from '../components/CatalogUi'

function formatTrackTitle(trackSlug: string): string {
  return trackSlug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function PracticePreviewPage() {
  const { questionSlug } = useParams<{ questionSlug: string }>()
  const {
    data: question,
    isPending,
    isError,
    error,
    refetch,
  } = useQuestionDetailQuery(questionSlug)

  const lines = question ? question.code.split('\n') : []
  const calloutLines = new Set(question?.callouts.map((c) => c.line) ?? [])

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Tracks', to: '/' },
          ...(question
            ? [
                {
                  label: formatTrackTitle(question.trackSlug),
                  to: `/tracks/${question.trackSlug}`,
                },
                {
                  label: question.moduleTitle,
                  to: `/modules/${question.moduleSlug}`,
                },
              ]
            : []),
          { label: question?.title ?? questionSlug ?? 'Drill' },
        ]}
      />

      {isPending && <CatalogLoading label="Loading practice drill" />}

      {isError && (
        <CatalogError
          error={error}
          fallbackTitle="Could not load drill"
          onRetry={() => void refetch()}
        />
      )}

      {!isPending && !isError && question && (
        <div className="space-y-6">
          <div className="border-l-4 border-[#ea940c] pl-4">
            <div className="flex flex-wrap items-center gap-3">
              <DifficultyBadge difficulty={question.difficulty} />
              <span className="font-mono text-xs text-[#1f0104]/60">
                {question.slug}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#1f0104]">
              {question.title}
            </h1>
          </div>

          <div className="rounded-md border border-[#ea940c] bg-white px-4 py-3 text-sm text-[#1f0104]">
            <span className="font-semibold text-[#ea940c]">
              Read-only drill preview:
            </span>{' '}
            The interactive typing engine and live WPM/accuracy tracking arrive
            next.
          </div>

          <section
            aria-label="Code snippet"
            className="overflow-hidden rounded-md border border-[#b9bdc7] bg-white"
          >
            <div className="flex items-center justify-between border-b border-[#b9bdc7] bg-[#f8f9fa] px-4 py-2.5">
              <span className="font-mono text-xs font-medium text-[#1f0104]">
                Java / Spring Boot Snippet
              </span>
              <span className="text-xs text-[#1f0104]/65">
                {lines.length} lines
              </span>
            </div>
            <div className="overflow-x-auto py-3">
              <pre className="font-mono text-sm leading-6 text-[#1f0104]">
                <code>
                  {lines.map((line, index) => {
                    const lineNumber = index + 1
                    const hasCallout = calloutLines.has(lineNumber)
                    return (
                      <div
                        key={lineNumber}
                        className={`flex px-4 ${
                          hasCallout
                            ? 'border-l-2 border-[#ea940c] bg-[#c8d7f6]/35'
                            : 'border-l-2 border-transparent'
                        }`}
                      >
                        <span className="mr-5 w-6 shrink-0 select-none text-right text-xs leading-6 text-[#1f0104]/45">
                          {lineNumber}
                        </span>
                        <span className="whitespace-pre">
                          {line.length > 0 ? line : ' '}
                        </span>
                      </div>
                    )
                  })}
                </code>
              </pre>
            </div>
          </section>

          <section className="rounded-md border border-[#b9bdc7] bg-white p-6">
            <h2 className="text-base font-semibold text-[#1f0104]">
              Why this matters
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#1f0104]/85">
              {question.explanation}
            </p>
          </section>

          {question.callouts.length > 0 && (
            <section className="rounded-md border border-[#b9bdc7] bg-white p-6">
              <h2 className="text-base font-semibold text-[#1f0104]">
                Line callouts
              </h2>
              <ul className="mt-4 space-y-3">
                {question.callouts.map((callout) => (
                  <li
                    key={`${callout.line}-${callout.label}`}
                    className="rounded-md border border-[#b9bdc7]/80 bg-[#f8f9fa] p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-sm bg-[#c8d7f6] px-2 py-0.5 font-mono text-xs font-semibold text-[#1f0104]">
                        Line {callout.line}
                      </span>
                      <span className="text-sm font-semibold text-[#1f0104]">
                        {callout.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#1f0104]/80">
                      {callout.text}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <nav
            aria-label="Drill navigation"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-[#b9bdc7] pt-5"
          >
            <div>
              {question.previousQuestionSlug ? (
                <Link
                  to={`/practice/${question.previousQuestionSlug}`}
                  className="inline-flex items-center rounded-md border border-[#b9bdc7] bg-white px-4 py-2 text-sm font-medium text-[#1f0104] hover:border-[#1f0104]"
                >
                  &lt;- Previous drill
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-md border border-[#b9bdc7]/60 bg-[#f8f9fa] px-4 py-2 text-sm font-medium text-[#1f0104]/40">
                  &lt;- Previous drill
                </span>
              )}
            </div>

            <Link
              to={`/modules/${question.moduleSlug}`}
              className="text-sm font-medium text-[#1f0104]/75 hover:text-[#1f0104] hover:underline"
            >
              All drills in {question.moduleTitle}
            </Link>

            <div>
              {question.nextQuestionSlug ? (
                <Link
                  to={`/practice/${question.nextQuestionSlug}`}
                  className="inline-flex items-center rounded-md bg-[#ea940c] px-4 py-2 text-sm font-medium text-white hover:bg-[#ea940c]/90"
                >
                  Next drill -&gt;
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-md border border-[#b9bdc7]/60 bg-[#f8f9fa] px-4 py-2 text-sm font-medium text-[#1f0104]/40">
                  Next drill -&gt;
                </span>
              )}
            </div>
          </nav>
        </div>
      )}
    </div>
  )
}
