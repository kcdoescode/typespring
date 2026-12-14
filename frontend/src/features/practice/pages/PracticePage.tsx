import { Link, useParams } from 'react-router'
import { useQuestionDetailQuery } from '../../catalog/api/questions'
import {
  Breadcrumbs,
  CatalogError,
  CatalogLoading,
  DifficultyBadge,
  LessonTypeBadge,
} from '../../catalog/components/CatalogUi'
import { PracticeWorkspace } from '../components/PracticeWorkspace'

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
                  label: `Chapter ${question.chapterNumber}`,
                  to: `/modules/${question.moduleSlug}`,
                },
                {
                  label: `Lesson ${question.chapterNumber}.${question.lessonNumber}`,
                },
              ]
            : [{ label: questionSlug ?? 'Lesson' }]),
        ]}
      />

      {isPending && <CatalogLoading label="Loading lesson workspace" />}

      {isError && (
        <CatalogError
          error={error}
          fallbackTitle="Could not load lesson"
          onRetry={() => void refetch()}
        />
      )}

      {!isPending && !isError && question && (
        <div className="space-y-6">
          <div className="border-l-4 border-[#ea940c] pl-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1f0104]">
                Lesson {question.chapterNumber}.{question.lessonNumber}
              </span>
              <DifficultyBadge difficulty={question.difficulty} />
              <LessonTypeBadge lessonType={question.lessonType} showStandard />
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#1f0104]">
              {question.title}
            </h1>
          </div>

          <PracticeWorkspace key={question.slug} question={question} />

          <nav
            aria-label="Lesson navigation"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-[#b9bdc7] pt-5"
          >
            <div>
              {question.previousQuestionSlug ? (
                <Link
                  to={`/practice/${question.previousQuestionSlug}`}
                  className="inline-flex items-center rounded-md border border-[#b9bdc7] bg-white px-4 py-2 text-sm font-medium text-[#1f0104] hover:border-[#1f0104]"
                >
                  &lt;- Previous lesson
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-md border border-[#b9bdc7]/60 bg-[#f8f9fa] px-4 py-2 text-sm font-medium text-[#1f0104]/40">
                  &lt;- Previous lesson
                </span>
              )}
            </div>

            <Link
              to={`/modules/${question.moduleSlug}`}
              className="text-sm font-medium text-[#1f0104]/75 hover:text-[#1f0104] hover:underline"
            >
              All lessons in chapter
            </Link>

            <div>
              {question.nextQuestionSlug ? (
                <Link
                  to={`/practice/${question.nextQuestionSlug}`}
                  className="inline-flex items-center rounded-md bg-[#ea940c] px-4 py-2 text-sm font-medium text-white hover:bg-[#ea940c]/90"
                >
                  Next lesson -&gt;
                </Link>
              ) : (
                <span className="inline-flex items-center rounded-md border border-[#b9bdc7]/60 bg-[#f8f9fa] px-4 py-2 text-sm font-medium text-[#1f0104]/40">
                  Next lesson -&gt;
                </span>
              )}
            </div>
          </nav>
        </div>
      )}
    </div>
  )
}
