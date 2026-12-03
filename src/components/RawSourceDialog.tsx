import { useEffect, useState } from 'react'
import { IconClose } from './icons'

interface RawSourceDialogProps {
  open: boolean
  markdown: string
  onClose: () => void
}

/**
 * 导入原文查看器
 * -----------------
 * 只读展示导入时保存的原始 Markdown，并提供复制。
 * 原文与渲染后的正文分开保存，格式转换不会改写这段内容。
 */
export function RawSourceDialog({ open, markdown, onClose }: RawSourceDialogProps) {
  const [copyState, setCopyState] = useState<'idle' | 'done' | 'failed'>('idle')

  useEffect(() => {
    if (open) setCopyState('idle')
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(markdown)
      setCopyState('done')
      return
    } catch {
      // 剪贴板权限不可用时回退到选区复制
    }
    try {
      const area = document.createElement('textarea')
      area.value = markdown
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      setCopyState(ok ? 'done' : 'failed')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 animate-fade bg-ink/25"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="原始 Markdown"
        className="relative flex max-h-[86vh] w-full max-w-[760px] animate-rise flex-col overflow-hidden rounded-none border-2 border-ink bg-surface shadow-float"
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink px-5 py-3.5">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">导入时的原始 Markdown</h2>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-muted">
              原文完整保存在这篇笔记里。格式转换只影响阅读视图，不会改写这里的内容。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭原文"
            className="-mr-1 border border-transparent p-1.5 text-ink-muted transition-colors hover:border-ink hover:bg-yellow hover:text-ink"
          >
            <IconClose size={15} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <pre
            data-testid="raw-markdown"
            className="whitespace-pre-wrap break-words border-2 border-ink/20 bg-paper/60 px-3.5 py-3 font-mono text-[12px] leading-[1.8] text-ink"
          >
            {markdown}
          </pre>
        </div>

        <div className="flex items-center justify-between gap-3 border-t-2 border-ink px-5 py-3">
          <span className="text-[10.5px] text-ink-muted">
            {markdown.length} 字符
            {copyState === 'done' && (
              <span role="status" className="ml-2 text-klein">
                已复制
              </span>
            )}
            {copyState === 'failed' && (
              <span role="status" className="ml-2 text-clay-dark">
                复制失败，请手动选择文本
              </span>
            )}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-[12.5px] text-ink-soft transition-colors hover:bg-yellow/40 hover:text-ink"
            >
              关闭
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label="复制原文"
              className="border-2 border-ink bg-ink px-4 py-2 text-[12.5px] font-medium text-paper transition-all hover:bg-klein active:translate-x-[2px] active:translate-y-[2px]"
            >
              复制原文
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
