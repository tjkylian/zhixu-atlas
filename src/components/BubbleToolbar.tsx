import type { Editor } from '@tiptap/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../lib/utils'
import {
  IconArchive,
  IconBold,
  IconBulletList,
  IconConcept,
  IconH1,
  IconH2,
  IconOrderedList,
  IconQuote,
} from './icons'

interface ToolbarButtonProps {
  label: string
  active: boolean
  onClick: () => void
  children: ReactNode
}

function ToolbarButton({ label, active, onClick, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onMouseDown={(event) => {
        // 防止编辑器失去选区
        event.preventDefault()
      }}
      onClick={onClick}
      className={cn(
        'flex h-7 w-7 items-center justify-center rounded-none transition-colors',
        active
          ? 'bg-klein text-paper'
          : 'text-ink-soft hover:bg-yellow/40 hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}

/**
 * 选中文字后出现的轻量浮动工具栏，不占据常驻空间。
 *
 * 不使用 tippy：在 React 18 StrictMode 下，tippy 会接管工具栏 DOM 节点，
 * 卸载或重新渲染时 React 再执行 removeChild 会抛 NotFoundError，
 * 进而把整个编辑器（甚至页面）卸载。这里用自身管理的 fixed 浮层，
 * 定位完全由 ProseMirror 的选区坐标驱动。
 */
export function BubbleToolbar({
  editor,
  onCreateConcept,
  onCollectMistake,
}: {
  editor: Editor
  onCreateConcept: (text: string) => void
  onCollectMistake: (text: string) => void
}) {
  const [position, setPosition] = useState<{ left: number; top: number } | null>(
    null,
  )
  const frameRef = useRef(0)

  useEffect(() => {
    function hide() {
      setPosition(null)
    }

    function update() {
      const { from, to } = editor.state.selection
      if (from === to || !editor.isEditable || !editor.view.hasFocus()) {
        hide()
        return
      }
      try {
        const start = editor.view.coordsAtPos(from)
        const end = editor.view.coordsAtPos(to)
        const left = Math.min(
          Math.max((start.left + end.left) / 2, 96),
          window.innerWidth - 96,
        )
        const top = Math.min(start.top, end.top) - 10
        setPosition((prev) => {
          if (
            prev &&
            Math.abs(prev.left - left) < 0.5 &&
            Math.abs(prev.top - top) < 0.5
          ) {
            return prev
          }
          return { left, top }
        })
      } catch {
        hide()
      }
    }

    function schedule() {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = requestAnimationFrame(update)
    }

    editor.on('selectionUpdate', schedule)
    editor.on('transaction', schedule)
    editor.on('focus', schedule)
    editor.on('blur', hide)
    window.addEventListener('scroll', schedule, true)
    window.addEventListener('resize', schedule)
    schedule()

    return () => {
      cancelAnimationFrame(frameRef.current)
      editor.off('selectionUpdate', schedule)
      editor.off('transaction', schedule)
      editor.off('focus', schedule)
      editor.off('blur', hide)
      window.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
    }
  }, [editor])

  function handleCreateConcept() {
    const { from, to } = editor.state.selection
    if (from === to) return
    const text = editor.state.doc.textBetween(from, to, ' ')
    onCreateConcept(text)
  }

  function handleCollectMistake() {
    const { from, to } = editor.state.selection
    if (from === to) return
    const text = editor.state.doc.textBetween(from, to, ' ')
    onCollectMistake(text)
  }

  if (!position) return null

  return createPortal(
    <div
      className="fixed z-50 max-w-[calc(100vw-16px)]"
      style={{
        left: position.left,
        top: position.top,
        transform: 'translate(-50%, -100%)',
      }}
    >
      <div className="flex items-center gap-0.5 overflow-x-auto rounded-none border-2 border-ink bg-surface px-1.5 py-1 shadow-float">
        <ToolbarButton
          label="粗体"
          active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <IconBold size={15} />
        </ToolbarButton>
        <span className="mx-1 h-4 w-px bg-line" />
        <ToolbarButton
          label="一级标题"
          active={editor.isActive('heading', { level: 1 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          <IconH1 size={15} />
        </ToolbarButton>
        <ToolbarButton
          label="二级标题"
          active={editor.isActive('heading', { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <IconH2 size={15} />
        </ToolbarButton>
        <span className="mx-1 h-4 w-px bg-line" />
        <ToolbarButton
          label="无序列表"
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <IconBulletList size={15} />
        </ToolbarButton>
        <ToolbarButton
          label="有序列表"
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <IconOrderedList size={15} />
        </ToolbarButton>
        <ToolbarButton
          label="引用"
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <IconQuote size={15} />
        </ToolbarButton>
        <span className="mx-1 h-4 w-px bg-line" />
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={handleCollectMistake}
          aria-label="将选中文字收录为错题"
          title="收录错题"
          className="flex h-7 shrink-0 items-center gap-1 rounded-none border-l-2 border-ink/15 px-2 text-[11.5px] text-ink-soft transition-colors hover:bg-yellow/40 hover:text-ink"
        >
          <IconArchive size={14} />
          收录错题
        </button>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={handleCreateConcept}
          aria-label="将选中文字设为概念"
          title="设为概念"
          className="flex h-7 shrink-0 items-center gap-1 rounded-none border-l-2 border-ink/15 px-2 text-[11.5px] text-ink-soft transition-colors hover:bg-yellow/40 hover:text-ink"
        >
          <IconConcept size={14} />
          设为概念
        </button>
      </div>
    </div>,
    document.body,
  )
}
