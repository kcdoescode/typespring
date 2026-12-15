import { useState } from 'react'
import { Link } from 'react-router'
import type { QuestionDetail } from '../../catalog/api/questions'
import { LessonTypeBadge } from '../../catalog/components/CatalogUi'
import { useRunCode } from '../api/execution'
import {
  createHintRevealState,
  formatExecutionError,
  getDefaultPracticeMode,
  getDefaultRightTab,
  revealHint,
  validateSolveCode,
  type HintRevealState,
  type HintStep,
  type PracticeMode,
  type RightPaneTab,
  type RunOutputState,
} from '../engine/practiceMode'
import { CodeEditor } from './CodeEditor'
import { RightStudyPanel } from './RightStudyPanel'
import { TypingPracticeWorkspace } from './TypingPracticeWorkspace'

export function PracticeWorkspace({
  question,
}: {
  readonly question: QuestionDetail
}) {
  const [mode, setMode] = useState<PracticeMode>(() =>
    getDefaultPracticeMode(question.lessonType),
  )
  const [activeTab, setActiveTab] = useState<RightPaneTab>(() =>
    getDefaultRightTab(getDefaultPracticeMode(question.lessonType)),
  )
  const [chaptersOpen, setChaptersOpen] = useState<boolean>(false)
  const [solveCode, setSolveCode] = useState<string>(question.starterCode)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [hints, setHints] = useState<HintRevealState>(() =>
    createHintRevealState(),
  )
  const [activeLine, setActiveLine] = useState<number>(1)

  const runCodeMutation = useRunCode()

  let runOutput: RunOutputState
  if (validationError !== null) {
    runOutput = { status: 'validation_error', message: validationError }
  } else if (runCodeMutation.isPending) {
    runOutput = { status: 'running' }
  } else if (runCodeMutation.isError) {
    runOutput = formatExecutionError(runCodeMutation.error)
  } else if (runCodeMutation.isSuccess) {
    runOutput = { status: 'result', result: runCodeMutation.data }
  } else {
    runOutput = { status: 'idle' }
  }

  function handleModeChange(nextMode: PracticeMode) {
    setMode(nextMode)
    setActiveTab(getDefaultRightTab(nextMode))
  }

  function handleRunCode() {
    if (runCodeMutation.isPending) {
      return
    }
    setActiveTab('output')

    const codeError = validateSolveCode(solveCode)
    if (codeError !== null) {
      setValidationError(codeError)
      runCodeMutation.reset()
      return
    }

    setValidationError(null)
    runCodeMutation.mutate({
      questionSlug: question.slug,
      code: solveCode,
    })
  }

  function handleResetStarterCode() {
    if (runCodeMutation.isPending) {
      return
    }
    setSolveCode(question.starterCode)
    setValidationError(null)
    runCodeMutation.reset()
  }

  function handleRevealHint(step: HintStep) {
    setHints((prev) => revealHint(prev, step))
  }

  function handleHideAllHints() {
    setHints(createHintRevealState())
  }

  return (
    <div className="space-y-5">
      <div className="relative flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#b9bdc7] bg-white px-4 py-3">
        <div className="relative">
          <button
            type="button"
            aria-expanded={chaptersOpen}
            onClick={() => setChaptersOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#b9bdc7] bg-[#f8f9fa] px-3 py-1.5 text-xs font-semibold text-[#1f0104] hover:border-[#1f0104]"
          >
            <span>Chapters</span>
            <span className="rounded-sm bg-[#c8d7f6] px-1.5 py-0.5 font-mono text-[11px]">
              {question.chapterNumber}.{question.lessonNumber} /{' '}
              {question.chapterLessons.length}
            </span>
          </button>

          {chaptersOpen && (
            <div
              role="region"
              aria-label="Chapter lessons outline"
              className="absolute left-0 z-20 mt-2 w-80 max-w-[calc(100vw-3rem)] rounded-md border border-[#b9bdc7] bg-white p-2 shadow-sm"
            >
              <div className="border-b border-[#b9bdc7] px-2.5 py-2">
                <p className="text-[11px] font-semibold tracking-wide text-[#1f0104]/60 uppercase">
                  Chapter {question.chapterNumber}
                </p>
                <p className="text-xs font-semibold text-[#1f0104]">
                  {question.moduleTitle}
                </p>
              </div>
              <ul className="mt-1.5 max-h-72 space-y-1 overflow-y-auto">
                {question.chapterLessons.map((lesson) => {
                  const isCurrent = lesson.slug === question.slug
                  return (
                    <li key={lesson.slug}>
                      <Link
                        to={`/practice/${lesson.slug}`}
                        onClick={() => setChaptersOpen(false)}
                        className={`flex items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-xs transition-colors ${
                          isCurrent
                            ? 'border-l-2 border-[#ea940c] bg-[#c8d7f6]/40 font-semibold text-[#1f0104]'
                            : 'text-[#1f0104]/80 hover:bg-[#f8f9fa] hover:text-[#1f0104]'
                        }`}
                      >
                        <span className="truncate">
                          {question.chapterNumber}.{lesson.sortOrder}{' '}
                          {lesson.title}
                        </span>
                        <LessonTypeBadge lessonType={lesson.lessonType} />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        <div
          role="group"
          aria-label="Practice mode"
          className="inline-flex rounded-md border border-[#b9bdc7] bg-[#f8f9fa] p-0.5"
        >
          <button
            type="button"
            aria-pressed={mode === 'guided'}
            onClick={() => handleModeChange('guided')}
            className={`cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'guided'
                ? 'bg-[#ea940c] text-white'
                : 'text-[#1f0104]/75 hover:text-[#1f0104]'
            }`}
          >
            Guided Type
          </button>
          <button
            type="button"
            aria-pressed={mode === 'solve'}
            onClick={() => handleModeChange('solve')}
            className={`cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'solve'
                ? 'bg-[#ea940c] text-white'
                : 'text-[#1f0104]/75 hover:text-[#1f0104]'
            }`}
          >
            Solve Mode
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="min-w-0 space-y-4">
          <section
            aria-label="Lesson task"
            className="rounded-md border border-[#b9bdc7] bg-white p-4"
          >
            <h2 className="text-xs font-semibold tracking-wide text-[#1f0104]/70 uppercase">
              Task
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#1f0104]">
              {question.prompt}
            </p>
          </section>

          {mode === 'guided' ? (
            <TypingPracticeWorkspace
              question={question}
              onActiveLineChange={setActiveLine}
            />
          ) : (
            <section
              aria-label="Solve Mode Java editor"
              className="overflow-hidden rounded-md border border-[#b9bdc7] bg-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#b9bdc7] bg-[#f8f9fa] px-4 py-2.5">
                <span className="font-mono text-xs font-medium text-[#1f0104]">
                  Solve Mode &middot; Free Java Editor
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={runCodeMutation.isPending}
                    onClick={handleResetStarterCode}
                    className="cursor-pointer rounded-md border border-[#b9bdc7] bg-white px-3 py-1.5 text-xs font-medium text-[#1f0104] transition-colors hover:border-[#1f0104] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Reset Starter Code
                  </button>
                  <button
                    type="button"
                    disabled={runCodeMutation.isPending}
                    onClick={handleRunCode}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#ea940c] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#ea940c]/90 disabled:cursor-wait disabled:opacity-75"
                  >
                    {runCodeMutation.isPending ? (
                      <>
                        <span
                          className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-white"
                          aria-hidden="true"
                        />
                        <span>Running in Java 25...</span>
                      </>
                    ) : (
                      <>
                        <span>Run Code</span>
                        <span className="opacity-85">(Ctrl+Enter)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <CodeEditor
                value={solveCode}
                onChange={(nextValue) => {
                  setSolveCode(nextValue)
                  if (validationError !== null) {
                    setValidationError(null)
                  }
                }}
                onRunShortcut={handleRunCode}
                ariaLabel={`Java solution editor for ${question.title}`}
              />
            </section>
          )}
        </div>

        <RightStudyPanel
          question={question}
          mode={mode}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          activeLine={mode === 'guided' ? activeLine : null}
          runOutput={runOutput}
          hints={hints}
          onRevealHint={handleRevealHint}
          onHideAllHints={handleHideAllHints}
        />
      </div>
    </div>
  )
}
