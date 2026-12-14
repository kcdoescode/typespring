import { Link } from 'react-router'
import type { Difficulty, LessonType } from '../api/schemas'
import { ApiError } from '../../../lib/apiClient'

export interface BreadcrumbItem {
  label: string
  to?: string
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#1f0104]/70">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-2"
            >
              {index > 0 && (
                <span className="text-[#b9bdc7]" aria-hidden="true">
                  /
                </span>
              )}
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className="text-[#1f0104]/75 underline-offset-4 hover:text-[#1f0104] hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-[#1f0104]">{item.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

const difficultyStyles: Record<
  Difficulty,
  { label: string; className: string }
> = {
  BEGINNER: {
    label: 'Beginner',
    className: 'bg-[#c8d7f6] text-[#1f0104]',
  },
  INTERMEDIATE: {
    label: 'Intermediate',
    className: 'border border-[#ea940c] bg-[#ea940c]/15 text-[#1f0104]',
  },
  ADVANCED: {
    label: 'Advanced',
    className: 'bg-[#1f0104] text-[#f8f9fa]',
  },
}

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const style = difficultyStyles[difficulty]
  return (
    <span
      className={`inline-flex items-center rounded-sm px-2.5 py-0.5 text-xs font-medium ${style.className}`}
    >
      {style.label}
    </span>
  )
}

const lessonTypeStyles: Record<
  LessonType,
  { label: string; className: string }
> = {
  STANDARD: {
    label: 'Lesson',
    className: 'border border-[#b9bdc7] bg-[#f8f9fa] text-[#1f0104]',
  },
  DEBUG: {
    label: 'Fix the Bug',
    className: 'border border-[#dc2626]/40 bg-[#dc2626]/10 text-[#991b1b]',
  },
  INTERVIEW: {
    label: 'Interview',
    className: 'border border-[#ea940c] bg-[#ea940c]/15 text-[#1f0104]',
  },
}

export function LessonTypeBadge({
  lessonType,
  showStandard = false,
}: {
  lessonType: LessonType
  showStandard?: boolean
}) {
  if (lessonType === 'STANDARD' && !showStandard) {
    return null
  }
  const style = lessonTypeStyles[lessonType]
  return (
    <span
      className={`inline-flex items-center rounded-sm px-2.5 py-0.5 text-xs font-medium ${style.className}`}
    >
      {style.label}
    </span>
  )
}

export function CatalogLoading({ label }: { label: string }) {
  return (
    <div className="space-y-4" role="status" aria-label={label}>
      {[0, 1].map((placeholder) => (
        <div
          key={placeholder}
          className="rounded-md border border-[#b9bdc7] bg-white p-6"
        >
          <div className="h-4 w-24 rounded-sm bg-[#c8d7f6]/60" />
          <div className="mt-3 h-5 w-48 rounded-sm bg-[#b9bdc7]/40" />
          <div className="mt-2 h-4 w-full max-w-md rounded-sm bg-[#b9bdc7]/30" />
        </div>
      ))}
    </div>
  )
}

export function CatalogError({
  error,
  fallbackTitle,
  onRetry,
}: {
  error: unknown
  fallbackTitle: string
  onRetry?: () => void
}) {
  const isNotFound = error instanceof ApiError && error.status === 404
  const title = isNotFound ? 'Not found' : fallbackTitle
  const message =
    error instanceof Error
      ? error.message
      : 'Please verify the backend service is running.'

  return (
    <div
      className="rounded-md border border-[#ea940c] bg-white p-6"
      role="alert"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#1f0104]">{title}</h2>
          <p className="mt-1 text-sm text-[#1f0104]/75">{message}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {!isNotFound && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="cursor-pointer rounded-md bg-[#ea940c] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#ea940c]/90"
            >
              Retry
            </button>
          )}
          <Link
            to="/"
            className="rounded-md border border-[#b9bdc7] bg-[#f8f9fa] px-4 py-2 text-sm font-medium text-[#1f0104] hover:border-[#1f0104]"
          >
            Back to Tracks
          </Link>
        </div>
      </div>
    </div>
  )
}
