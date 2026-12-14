import { Link, useParams } from 'react-router'
import { useQuestionDetailQuery } from '../../catalog/api/questions'
import {
  Breadcrumbs,
  CatalogError,
  CatalogLoading,
  DifficultyBadge,
} from '../../catalog/components/CatalogUi'
import { TypingPracticeWorkspace } from '../components/TypingPracticeWorkspace'

function formatTrackTitle(trackSlug: string): string {
  return trackSlug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function PracticePage() {
  const { questionSlug } = useParams<{ questionSlug: string }>()
  const {
    data: question,
    isPending,
    isError,
    error,
    refetch,
  } = useQuestionDetailQuery(questionSlug)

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

          <TypingPracticeWorkspace key={question.slug} question={question} />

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
