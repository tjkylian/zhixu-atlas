import { useEffect, useState } from 'react'
import { IconClose, IconImport } from './icons'

interface ImportDialogProps {
  open: boolean
  onClose: () => void
  onImport: (markdown: string) => Promise<void>
}

/**
 * 导入并整理：一个粘贴框 + 一个按钮。
 * 关闭或失败时保留已粘贴内容，只有导入成功后才清空。
 */
export function ImportDialog({ open, onClose, onImport }: ImportDialogProps) {
  const [text, setText] = useState('')
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) setError(null)
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !importing) onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, importing, onClose])

  if (!open) return null

  const canSubmit = Boolean(text.trim()) && !importing

  async function handleSubmit() {
    if (!canSubmit) return
    setImporting(true)
    setError(null)
    try {
      await onImport(text)
      setText('')
      onClose()
    } catch (reason) {
      setError(
        reason instanceof Error && reason.message
          ? reason.message
          : '整理失败，内容仍在下方，可以再次尝试。',
      )
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 animate-fade bg-ink/25"
        onClick={() => {
          if (!importing) onClose()
        }}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="导入并整理"
        className="relative flex max-h-[86vh] w-full max-w-[720px] animate-rise flex-col overflow-hidden rounded-none border-2 border-ink bg-surface shadow-float"
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink px-5 py-3.5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center bg-klein text-paper">
              <IconImport size={16} />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold text-ink">导入并整理</h2>
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-muted">
                粘贴 ChatGPT、豆包、DeepSeek、通义等工具整理好的课堂笔记。
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            aria-label="关闭导入"
            className="-mr-1 border border-transparent p-1.5 text-ink-muted transition-colors hover:border-ink hover:bg-yellow hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconClose size={15} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-5 py-4">
          <label
            htmlFor="import-note-content"
            className="text-[11px] font-medium tracking-[0.08em] text-ink-muted"
          >
            笔记原文
          </label>
          <textarea
            id="import-note-content"
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label="粘贴笔记内容"
            placeholder={'直接粘贴即可，例如：\n# 第一节 极限的定义\n\n- 数列极限\n- 函数极限\n\n> 只关心“无限接近哪里”。'}
            spellCheck={false}
            className="mt-2 min-h-[240px] flex-1 resize-none rounded-none border-2 border-ink/25 bg-paper/70 px-3.5 py-3 font-mono text-[12.5px] leading-[1.8] text-ink outline-none transition-colors placeholder:text-ink-muted/55 focus:border-klein focus:bg-surface"
          />

          <div className="mt-2 flex items-center justify-between text-[10.5px] text-ink-muted">
            <span>原文会完整保留；无法渲染的格式按原文保存。</span>
            <span className="tabular-nums">{text.length} 字符</span>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 border-2 border-vermillion/40 bg-vermillion/[0.06] px-3 py-2 text-[11.5px] leading-relaxed text-vermillion-dark"
            >
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t-2 border-ink px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            className="px-3.5 py-2 text-[12.5px] text-ink-soft transition-colors hover:bg-yellow/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={!canSubmit}
            aria-label="开始整理"
            className="border-2 border-ink bg-ink px-4 py-2 text-[12.5px] font-medium text-paper transition-all hover:bg-klein active:translate-x-[2px] active:translate-y-[2px] disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-ink/25"
          >
            {importing ? '整理中…' : '整理'}
          </button>
        </div>
      </div>
    </div>
  )
}
