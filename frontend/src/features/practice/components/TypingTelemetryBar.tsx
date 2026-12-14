import {
  formatElapsedTime,
  type TypingMetrics,
  type TypingStatus,
} from '../engine/typingEngine'

interface TypingTelemetryBarProps {
  readonly metrics: TypingMetrics
  readonly status: TypingStatus
  readonly onRestart: () => void
}

export function TypingTelemetryBar({
  metrics,
  status,
  onRestart,
}: TypingTelemetryBarProps) {
  return (
    <div className="rounded-md border border-[#b9bdc7] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3">
        <dl className="flex flex-wrap items-center gap-6">
          <div>
            <dt className="text-[11px] font-medium tracking-wide text-[#1f0104]/60 uppercase">
              WPM
            </dt>
            <dd className="font-mono text-lg font-semibold text-[#1f0104]">
              {metrics.wpm}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium tracking-wide text-[#1f0104]/60 uppercase">
              Accuracy
            </dt>
            <dd className="font-mono text-lg font-semibold text-[#1f0104]">
              {metrics.accuracyPercent}%
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium tracking-wide text-[#1f0104]/60 uppercase">
              Time
            </dt>
            <dd className="font-mono text-lg font-semibold text-[#1f0104]">
              {formatElapsedTime(metrics.elapsedSeconds)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium tracking-wide text-[#1f0104]/60 uppercase">
              Errors
            </dt>
            <dd
              className={`font-mono text-lg font-semibold ${
                metrics.mistakes > 0 ? 'text-[#b91c1c]' : 'text-[#1f0104]'
              }`}
            >
              {metrics.mistakes}
            </dd>
          </div>
        </dl>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-xs text-[#1f0104]/60 sm:inline">
            {status === 'completed'
              ? '100% done'
              : `${metrics.progressPercent}%`}
          </span>
          <button
            type="button"
            onClick={onRestart}
            className="cursor-pointer rounded-md border border-[#b9bdc7] bg-[#f8f9fa] px-3 py-1.5 text-xs font-medium text-[#1f0104] transition-colors hover:border-[#1f0104]"
          >
            Restart <span className="text-[#1f0104]/55">(Esc)</span>
          </button>
        </div>
      </div>

      <div
        className="h-1 w-full bg-[#f8f9fa]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={metrics.progressPercent}
        aria-label="Drill typing progress"
      >
        <div
          className="h-full bg-[#ea940c] transition-[width] duration-150"
          style={{ width: `${metrics.progressPercent}%` }}
        />
      </div>
    </div>
  )
}
