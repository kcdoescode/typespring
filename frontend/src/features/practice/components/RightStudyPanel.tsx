import type { QuestionDetail } from '../../catalog/api/questions'
import {
  formatExecutionStatus,
  hasAnyHintRevealed,
  type ExecutionBannerTone,
  type HintRevealState,
  type HintStep,
  type PracticeMode,
  type RightPaneTab,
  type RunOutputState,
} from '../engine/practiceMode'

interface RightStudyPanelProps {
  readonly question: QuestionDetail
  readonly mode: PracticeMode
  readonly activeTab: RightPaneTab
  readonly onSelectTab: (tab: RightPaneTab) => void
  readonly activeLine: number | null
  readonly runOutput: RunOutputState
  readonly hints: HintRevealState
  readonly onRevealHint: (step: HintStep) => void
  readonly onHideAllHints: () => void
}

const tabs: ReadonlyArray<{
  readonly id: RightPaneTab
  readonly label: string
}> = [
  { id: 'output', label: 'Output Board' },
  { id: 'hints', label: 'Hints' },
  { id: 'tutor', label: 'AI Tutor' },
]

const bannerToneStyles: Record<
  ExecutionBannerTone,
  { readonly container: string; readonly badge: string }
> = {
  passed: {
    container: 'border-[#15803d]/40 bg-[#15803d]/10',
    badge: 'bg-[#15803d] text-white',
  },
  failed: {
    container: 'border-[#ea940c] bg-[#ea940c]/10',
    badge: 'bg-[#ea940c] text-white',
  },
  error: {
    container: 'border-[#dc2626]/40 bg-[#dc2626]/10',
    badge: 'bg-[#dc2626] text-white',
  },
}

const tutorPreviewActions: ReadonlyArray<{
  readonly title: string
  readonly description: string
}> = [
  {
    title: 'Explain Line',
    description:
      'Break down syntax, annotations, or method signatures on the active line.',
  },
  {
    title: 'Explain Error',
    description:
      'Translate Java compiler errors or failing assertions into plain guidance.',
  },
  {
    title: 'Review My Solution',
    description:
      'Get concise feedback on idioms, edge cases, and Spring Boot best practices.',
  },
]

export function RightStudyPanel({
  question,
  mode,
  activeTab,
  onSelectTab,
  activeLine,
  runOutput,
  hints,
  onRevealHint,
  onHideAllHints,
}: RightStudyPanelProps) {
  const referenceLines = question.code.replace(/\r\n/g, '\n').split('\n')
  const anyHintOpen = hasAnyHintRevealed(hints)

  return (
    <aside
      aria-label="Study and output panel"
      className="overflow-hidden rounded-md border border-[#b9bdc7] bg-white"
    >
      <div
        role="tablist"
        aria-label="Lesson support tabs"
        className="flex border-b border-[#b9bdc7] bg-[#f8f9fa]"
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectTab(tab.id)}
              className={`cursor-pointer border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${
                isSelected
                  ? 'border-[#ea940c] bg-white text-[#1f0104]'
                  : 'border-transparent text-[#1f0104]/65 hover:text-[#1f0104]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className="p-5">
        {activeTab === 'output' && (
          <div role="tabpanel" aria-label="Output Board" className="space-y-5">
            <div>
              <h2 className="text-xs font-semibold tracking-wide text-[#1f0104]/70 uppercase">
                Expected Output
              </h2>
              <pre className="mt-2 overflow-x-auto rounded-md border border-[#b9bdc7] bg-[#f8f9fa] p-3.5 font-mono text-xs leading-5 text-[#1f0104]">
                <code>{question.sampleOutput}</code>
              </pre>
            </div>

            <div className="space-y-4">
              <h2 className="text-xs font-semibold tracking-wide text-[#1f0104]/70 uppercase">
                Console / Test Results
              </h2>

              {runOutput.status === 'idle' && (
                <div className="rounded-md border border-[#b9bdc7] bg-[#f8f9fa] p-4 text-xs leading-relaxed text-[#1f0104]/75">
                  {mode === 'solve'
                    ? 'Click Run Code (Ctrl+Enter) to compile and test your solution in Java 25.'
                    : 'Switch to Solve Mode to write and run your own Java solution.'}
                </div>
              )}

              {runOutput.status === 'running' && (
                <div
                  role="status"
                  className="flex items-center gap-2.5 rounded-md border border-[#ea940c] bg-[#f8f9fa] p-4 text-xs font-medium text-[#1f0104]"
                >
                  <span
                    className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#ea940c]/30 border-t-[#ea940c]"
                    aria-hidden="true"
                  />
                  <span>Running in Java 25...</span>
                </div>
              )}

              {runOutput.status === 'validation_error' && (
                <div
                  role="alert"
                  className="rounded-md border border-[#dc2626]/40 bg-[#dc2626]/10 p-4 text-xs font-medium text-[#991b1b]"
                >
                  {runOutput.message}
                </div>
              )}

              {runOutput.status === 'request_error' && (
                <div
                  role="alert"
                  className="space-y-1.5 rounded-md border border-[#dc2626]/40 bg-[#dc2626]/10 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#991b1b]">
                      {runOutput.title}
                    </span>
                    {runOutput.httpStatus !== null && (
                      <span className="rounded-sm bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#991b1b] ring-1 ring-[#dc2626]/30">
                        HTTP {runOutput.httpStatus}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[#991b1b]">
                    {runOutput.message}
                  </p>
                </div>
              )}

              {runOutput.status === 'result' && (
                <ExecutionResultView result={runOutput.result} />
              )}
            </div>
          </div>
        )}

        {activeTab === 'hints' && (
          <div role="tabpanel" aria-label="Hints" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#1f0104]/70">
                Reveal one layer at a time to avoid spoilers.
              </p>
              {anyHintOpen && (
                <button
                  type="button"
                  onClick={onHideAllHints}
                  className="cursor-pointer rounded-sm border border-[#b9bdc7] bg-[#f8f9fa] px-2.5 py-1 text-xs font-medium text-[#1f0104] hover:border-[#1f0104]"
                >
                  Hide all hints
                </button>
              )}
            </div>

            <div className="rounded-md border border-[#b9bdc7] bg-[#f8f9fa] p-4">
              {!hints.concept ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1f0104]">
                      1. Concept Hint
                    </h3>
                    <p className="mt-0.5 text-xs text-[#1f0104]/70">
                      Read why this Java / Spring pattern matters.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRevealHint('concept')}
                    className="shrink-0 cursor-pointer rounded-md border border-[#b9bdc7] bg-white px-3 py-1.5 text-xs font-medium text-[#1f0104] hover:border-[#1f0104]"
                  >
                    Reveal Concept Hint
                  </button>
                </div>
              ) : (
                <div>
                  <h3 className="text-sm font-semibold text-[#1f0104]">
                    Why this matters
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#1f0104]/85">
                    {question.explanation}
                  </p>
                </div>
              )}
            </div>

            {question.callouts.length > 0 && (
              <div className="rounded-md border border-[#b9bdc7] bg-[#f8f9fa] p-4">
                {!hints.callouts ? (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1f0104]">
                        2. Line Callouts
                      </h3>
                      <p className="mt-0.5 text-xs text-[#1f0104]/70">
                        {question.callouts.length} annotated line notes for this
                        snippet.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRevealHint('callouts')}
                      className="shrink-0 cursor-pointer rounded-md border border-[#b9bdc7] bg-white px-3 py-1.5 text-xs font-medium text-[#1f0104] hover:border-[#1f0104]"
                    >
                      Reveal Line Callouts
                    </button>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-sm font-semibold text-[#1f0104]">
                      Line callouts
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {question.callouts.map((callout) => {
                        const isActiveCallout =
                          activeLine !== null && callout.line === activeLine
                        return (
                          <li
                            key={`${callout.line}-${callout.label}`}
                            className={`rounded-md border p-3 ${
                              isActiveCallout
                                ? 'border-[#ea940c] bg-[#c8d7f6]/35'
                                : 'border-[#b9bdc7] bg-white'
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-sm bg-[#c8d7f6] px-2 py-0.5 font-mono text-xs font-semibold text-[#1f0104]">
                                Line {callout.line}
                              </span>
                              <span className="text-xs font-semibold text-[#1f0104]">
                                {callout.label}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#1f0104]/80">
                              {callout.text}
                            </p>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-md border border-[#b9bdc7] bg-[#f8f9fa] p-4">
              {!hints.solution ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1f0104]">
                      3. Reference Solution
                    </h3>
                    <p className="mt-0.5 text-xs text-[#1f0104]/70">
                      View the complete target solution if you are stuck.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRevealHint('solution')}
                    className="shrink-0 cursor-pointer rounded-md border border-[#ea940c] bg-white px-3 py-1.5 text-xs font-medium text-[#1f0104] hover:bg-[#ea940c]/10"
                  >
                    Reveal Reference Solution
                  </button>
                </div>
              ) : (
                <div>
                  <h3 className="text-sm font-semibold text-[#1f0104]">
                    Reference Solution
                  </h3>
                  <pre className="mt-2 overflow-x-auto rounded-md border border-[#b9bdc7] bg-white py-2.5 font-mono text-xs leading-5 text-[#1f0104]">
                    <code>
                      {referenceLines.map((line, index) => (
                        <div key={index + 1} className="flex px-3">
                          <span className="mr-3 w-5 shrink-0 select-none text-right text-[#1f0104]/45">
                            {index + 1}
                          </span>
                          <span className="whitespace-pre">
                            {line.length > 0 ? line : ' '}
                          </span>
                        </div>
                      ))}
                    </code>
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'tutor' && (
          <div role="tabpanel" aria-label="AI Tutor" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#1f0104]">
                AI Tutor Preview
              </h2>
              <span className="rounded-sm bg-[#c8d7f6] px-2 py-0.5 text-[11px] font-medium text-[#1f0104]">
                Coming in Phase 8
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#1f0104]/75">
              One-click Java and Spring Boot coaching grounded in your current
              lesson and editor code will connect here in Phase 8.
            </p>
            <ul className="space-y-2.5">
              {tutorPreviewActions.map((action) => (
                <li
                  key={action.title}
                  className="rounded-md border border-[#b9bdc7] bg-[#f8f9fa] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1f0104]">
                      {action.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#ea940c]">
                      Phase 8
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#1f0104]/75">
                    {action.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  )
}

function ExecutionResultView({
  result,
}: {
  readonly result: Extract<RunOutputState, { status: 'result' }>['result']
}) {
  const banner = formatExecutionStatus(result)
  const toneStyle = bannerToneStyles[banner.tone]
  const hasStdout = result.stdout.length > 0
  const hasStderr = result.stderr.trim().length > 0

  return (
    <div className="space-y-4">
      <div className={`rounded-md border p-4 ${toneStyle.container}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`rounded-sm px-2 py-0.5 font-mono text-[11px] font-semibold ${toneStyle.badge}`}
            >
              {banner.badgeLabel}
            </span>
            <span className="text-xs font-semibold text-[#1f0104]">
              {banner.headline}
            </span>
          </div>
          {banner.durationLabel && (
            <span className="font-mono text-[11px] text-[#1f0104]/70">
              {banner.durationLabel}
            </span>
          )}
        </div>
        {result.summary && (
          <p className="mt-2 text-xs leading-relaxed text-[#1f0104]/80">
            {result.summary}
          </p>
        )}
      </div>

      {hasStdout && (
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-[#1f0104]/70 uppercase">
            Your Output (stdout)
          </h3>
          <pre className="mt-1.5 overflow-x-auto rounded-md border border-[#b9bdc7] bg-[#f8f9fa] p-3.5 font-mono text-xs leading-5 text-[#1f0104]">
            <code>{result.stdout}</code>
          </pre>
        </div>
      )}

      {hasStderr && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold tracking-wide text-[#991b1b] uppercase">
            Compiler / Error Output (stderr)
          </h3>
          <pre className="overflow-x-auto rounded-md border border-[#dc2626]/40 bg-[#dc2626]/10 p-3.5 font-mono text-xs leading-5 text-[#991b1b]">
            <code>{result.stderr}</code>
          </pre>
          <div>
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center rounded-sm border border-[#b9bdc7] bg-[#f8f9fa] px-2.5 py-1 text-[11px] font-medium text-[#1f0104]/60"
            >
              Explain this error with AI (Phase 8)
            </button>
          </div>
        </div>
      )}

      {result.testResults.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-[#1f0104]/70 uppercase">
            Test Checks ({result.passedTests}/{result.totalTests})
          </h3>
          <ul className="mt-2 space-y-2">
            {result.testResults.map((testCase, index) => (
              <li
                key={`${testCase.name}-${index}`}
                className="rounded-md border border-[#b9bdc7] bg-[#f8f9fa] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1f0104]">
                    {testCase.name}
                  </span>
                  <span
                    className={`rounded-sm px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      testCase.passed
                        ? 'bg-[#15803d]/15 text-[#166534]'
                        : 'bg-[#dc2626]/15 text-[#991b1b]'
                    }`}
                  >
                    {testCase.passed ? 'Pass' : 'Fail'}
                  </span>
                </div>
                {testCase.message && (
                  <p className="mt-1 text-xs text-[#1f0104]/75">
                    {testCase.message}
                  </p>
                )}
                {!testCase.passed &&
                  (testCase.expected !== null || testCase.actual !== null) && (
                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {testCase.expected !== null && (
                        <div className="rounded-sm border border-[#b9bdc7] bg-white p-2">
                          <span className="block text-[10px] font-semibold tracking-wide text-[#1f0104]/60 uppercase">
                            Expected
                          </span>
                          <pre className="mt-1 overflow-x-auto font-mono text-xs text-[#1f0104]">
                            <code>{testCase.expected}</code>
                          </pre>
                        </div>
                      )}
                      {testCase.actual !== null && (
                        <div className="rounded-sm border border-[#dc2626]/35 bg-white p-2">
                          <span className="block text-[10px] font-semibold tracking-wide text-[#991b1b] uppercase">
                            Actual
                          </span>
                          <pre className="mt-1 overflow-x-auto font-mono text-xs text-[#991b1b]">
                            <code>{testCase.actual}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
