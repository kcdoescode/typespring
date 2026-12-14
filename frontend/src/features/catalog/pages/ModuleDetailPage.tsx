import { Link, useParams } from 'react-router'
import { useModuleDetailQuery } from '../api/modules'
import { useTrackDetailQuery } from '../api/tracks'
import {
  Breadcrumbs,
  CatalogError,
  CatalogLoading,
  DifficultyBadge,
  LessonTypeBadge,
} from '../components/CatalogUi'

export function ModuleDetailPage() {
  const { moduleSlug } = useParams<{ moduleSlug: string }>()
  const {
    data: module,
    isPending,
    isError,
    error,
    refetch,
  } = useModuleDetailQuery(moduleSlug)

  const { data: track } = useTrackDetailQuery(module?.trackSlug)
  const chapterNumber =
    track?.modules.find((m) => m.slug === module?.slug)?.sortOrder ?? undefined

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'Tracks', to: '/' },
          ...(module
            ? [{ label: module.trackTitle, to: `/tracks/${module.trackSlug}` }]
            : []),
          { label: module?.title ?? moduleSlug ?? 'Chapter' },
        ]}
      />

      {isPending && <CatalogLoading label="Loading chapter lessons" />}

      {isError && (
        <CatalogError
          error={error}
          fallbackTitle="Could not load chapter"
          onRetry={() => void refetch()}
        />
      )}

      {!isPending && !isError && module && (
        <div>
          <div className="mb-8 border-l-4 border-[#ea940c] pl-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-sm bg-[#c8d7f6] px-2.5 py-0.5 font-mono text-xs font-medium text-[#1f0104]">
                {module.slug}
              </span>
              <span className="text-xs font-medium text-[#1f0104]/65">
                {module.questions.length}{' '}
                {module.questions.length === 1 ? 'lesson' : 'lessons'}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#1f0104]">
              {module.title}
            </h1>
            <p className="mt-1.5 text-sm text-[#1f0104]/75">
              {module.description}
            </p>
          </div>

          {module.questions.length === 0 ? (
            <div className="rounded-md border border-[#b9bdc7] bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#1f0104]">
                No lessons in this chapter yet.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {module.questions.map((question) => {
                const lessonCode = chapterNumber
                  ? `${chapterNumber}.${question.sortOrder}`
                  : String(question.sortOrder).padStart(2, '0')
                return (
                  <li key={question.slug}>
                    <Link
                      to={`/practice/${question.slug}`}
                      className="group flex flex-col gap-3 rounded-md border border-[#b9bdc7] bg-white p-5 transition-colors hover:border-[#1f0104] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <span className="mt-0.5 inline-flex h-7 min-w-10 shrink-0 items-center justify-center rounded-sm bg-[#f8f9fa] px-2 font-mono text-xs font-semibold text-[#1f0104] ring-1 ring-[#b9bdc7]">
                          {lessonCode}
                        </span>
                        <div>
                          <h2 className="text-base font-semibold text-[#1f0104] group-hover:underline">
                            {question.title}
                          </h2>
                          <p className="mt-0.5 font-mono text-xs text-[#1f0104]/60">
                            Lesson {lessonCode} &middot; {question.slug}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
                        <LessonTypeBadge lessonType={question.lessonType} />
                        <DifficultyBadge difficulty={question.difficulty} />
                        <span className="ml-1 text-xs font-medium text-[#ea940c] group-hover:underline">
                          Open lesson -&gt;
                        </span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
