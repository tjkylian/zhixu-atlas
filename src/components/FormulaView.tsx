import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { useEffect, useRef, useState } from 'react'
import { renderLatexInto } from '../lib/katex'
import { cn } from '../lib/utils'

/**
 * 可编辑公式节点视图。
 * 展示态用 KaTeX 排版；点击后展开一个小型 LaTeX 编辑框，
 * 保存时通过 updateAttributes 修改节点属性，因此可被撤销 / 重做。
 */
export function FormulaView({
  node,
  updateAttributes,
  deleteNode,
  selected,
  editor,
}: NodeViewProps) {
  const latex = typeof node.attrs.latex === 'string' ? node.attrs.latex : ''
  const renderRef = useRef<HTMLSpanElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(latex)

  useEffect(() => {
    setDraft(latex)
  }, [latex])

  useEffect(() => {
    if (!renderRef.current) return
    renderLatexInto(renderRef.current, latex || '\\text{空公式}')
  }, [latex])

  useEffect(() => {
    if (!editing) return
    const input = inputRef.current
    if (!input) return
    input.focus()
    input.select()
  }, [editing])

  function openEditor() {
    if (!editor.isEditable) return
    setDraft(latex)
    setEditing(true)
  }

  function commit() {
    const next = draft.trim()
    if (!next) return
    updateAttributes({ latex: next })
    setEditing(false)
  }

  return (
    <NodeViewWrapper
      as="span"
      className={cn(
        'formula-node',
        selected && 'is-selected',
        editing && 'is-editing',
      )}
      data-testid="formula-node"
      data-latex={latex}
      contentEditable={false}
    >
      <span
        ref={renderRef}
        className="formula-render"
        data-testid="formula-render"
        title="点击编辑公式"
        onClick={openEditor}
      />
      {/* 保留可核对的 LaTeX 原文：屏幕阅读器可读，导入保真测试也依赖它 */}
      <span className="sr-only">{`$${latex}$`}</span>

      {editing && (
        <span
          className="formula-editor"
          data-testid="formula-editor"
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
        >
          <span className="formula-editor-label">LaTeX</span>
          <textarea
            ref={inputRef}
            data-testid="formula-latex-input"
            value={draft}
            rows={2}
            spellCheck={false}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                commit()
              }
              if (event.key === 'Escape') {
                event.preventDefault()
                setEditing(false)
              }
            }}
            className="w-full resize-none rounded-none border-2 border-ink/25 bg-paper/70 px-2 py-1.5 font-mono text-[11px] leading-relaxed text-ink outline-none focus:border-klein"
          />
          <span className="mt-1.5 flex items-center gap-1.5">
            <button
              type="button"
              data-testid="formula-save"
              onMouseDown={(event) => event.preventDefault()}
              onClick={commit}
              disabled={!draft.trim()}
              className="border border-ink bg-ink px-2 py-0.5 text-[10.5px] font-medium text-paper transition-colors hover:bg-klein disabled:cursor-not-allowed disabled:opacity-50"
            >
              保存
            </button>
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setEditing(false)}
              className="rounded-none border border-ink/25 px-2 py-0.5 text-[10.5px] text-ink-soft transition-colors hover:bg-yellow/40"
            >
              取消
            </button>
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setEditing(false)
                deleteNode()
              }}
              className="ml-auto rounded px-2 py-0.5 text-[10.5px] text-clay-dark transition-colors hover:bg-clay/[0.08]"
            >
              删除
            </button>
          </span>
        </span>
      )}
    </NodeViewWrapper>
  )
}
