import { java } from '@codemirror/lang-java'
import { EditorState, Prec } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { basicSetup } from 'codemirror'
import { useEffect, useRef } from 'react'

interface CodeEditorProps {
  readonly value: string
  readonly onChange: (nextValue: string) => void
  readonly onRunShortcut?: () => void
  readonly ariaLabel?: string
}

const typeSpringEditorTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#ffffff',
      color: '#1f0104',
      fontSize: '14px',
      fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    },
    '.cm-scroller': {
      minHeight: '280px',
      maxHeight: '520px',
      lineHeight: '1.6',
      fontFamily: 'inherit',
    },
    '.cm-content': {
      padding: '12px 0',
      caretColor: '#ea940c',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: '#ea940c',
      borderLeftWidth: '2px',
    },
    '.cm-gutters': {
      backgroundColor: '#f8f9fa',
      color: 'rgba(31, 1, 4, 0.45)',
      borderRight: '1px solid #b9bdc7',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(200, 215, 246, 0.28)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(234, 148, 12, 0.14)',
      color: '#ea940c',
      fontWeight: '600',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(200, 215, 246, 0.65) !important',
    },
  },
  { dark: false },
)

export function CodeEditor({
  value,
  onChange,
  onRunShortcut,
  ariaLabel = 'Java code editor',
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)
  const initialValueRef = useRef(value)
  const onChangeRef = useRef(onChange)
  const onRunShortcutRef = useRef(onRunShortcut)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    onRunShortcutRef.current = onRunShortcut
  }, [onRunShortcut])

  useEffect(() => {
    const parent = containerRef.current
    if (!parent) {
      return undefined
    }

    const state = EditorState.create({
      doc: initialValueRef.current,
      extensions: [
        basicSetup,
        java(),
        typeSpringEditorTheme,
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
        Prec.highest(
          keymap.of([
            {
              key: 'Mod-Enter',
              run: () => {
                onRunShortcutRef.current?.()
                return true
              },
            },
          ]),
        ),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString())
          }
        }),
      ],
    })

    const view = new EditorView({ state, parent })
    viewRef.current = view

    return () => {
      view.destroy()
      viewRef.current = null
    }
  }, [ariaLabel])

  useEffect(() => {
    const view = viewRef.current
    if (!view) {
      return
    }
    const currentDoc = view.state.doc.toString()
    if (currentDoc !== value) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
      })
    }
  }, [value])

  return (
    <div ref={containerRef} className="overflow-hidden rounded-b-md bg-white" />
  )
}
