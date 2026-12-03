import { useEffect, useState } from 'react'
import {
  MAX_CONFLICTS,
  removeConflictSnapshot,
  type ConflictSnapshot,
} from '../lib/drafts'
import { createNoteCopy } from '../lib/noteCopy'
import { copyText } from '../lib/clipboard'
import { describeError } from '../lib/errors'
import { IconClose } from './icons'

interface NoteSnapshotsDialogProps {
  open: boolean
  snapshots: ConflictSnapshot[]
  courseTitleById: Map<string, string>
  onClose: () => void
  /** 删除副本后通知上层刷新列表 */
  onChanged?: () => void
  /** 创建独立副本后交给上层决定是否跳转 */
  onCreated?: (noteId: string, courseId: string) => void
}

function formatTime(value: number): string {
  const date = new Date(value)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/**
 * 冲突保留版本
 * -----------------
 * 多标签冲突或恢复旧草稿时，两侧内容都会存为副本。
 * 这里只做查看、复制、导出、主动删除与「恢复为一篇新笔记」，不构建完整版本历史。
 * 达到上限时不会自动淘汰旧副本，必须由用户导出或删除。
 */
export function NoteSnapshotsDialog({
  open,
  snapshots,
  courseTitleById,
  onClose,
  onChanged,
  onCreated,
}: NoteSnapshotsDialogProps) {
  const [items, setItems] = useState<ConflictSnapshot[]>(snapshots)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // 打开时同步一次列表；之后父层刷新数据也只更新列表，不清掉删除/导出的反馈
  useEffect(() => {
    if (!open) return
    setItems(snapshots)
  }, [open, snapshots])

  useEffect(() => {
    if (!open) return
    setMessage(null)
    setError(null)
    setBusyId(null)
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busyId) onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, busyId, onClose])

  if (!open) return null

  const atLimit = items.length >= MAX_CONFLICTS

  async function handleCopy(snapshot: ConflictSnapshot) {
    const ok = await copyText(snapshot.text)
    setMessage(ok ? '已复制这份内容' : '复制失败，请手动选择文本')
  }

  function handleExport(snapshot: ConflictSnapshot) {
    try {
      const payload = {
        noteId: snapshot.noteId,
        courseId: snapshot.courseId ?? null,
        title: snapshot.title,
        side: snapshot.side,
        revision: snapshot.revision,
        savedAt: new Date(snapshot.savedAt).toISOString(),
        text: snapshot.text,
        content: snapshot.content,
        rawMarkdown: snapshot.rawMarkdown ?? null,
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `保留版本-${snapshot.side}-${snapshot.revision}-${snapshot.savedAt}.json`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setMessage('已导出这份保留版本')
    } catch (reason) {
      setError(describeError(reason, '导出失败，请稍后重试。'))
    }
  }

  function handleDelete(snapshot: ConflictSnapshot) {
    const remaining = removeConflictSnapshot(snapshot.noteId, snapshot.id)
    if (remaining === null) {
      setError('删除失败，浏览器存储不可用，请稍后重试。')
      return
    }
    setItems((current) => current.filter((item) => item.id !== snapshot.id))
    setMessage(`已删除一份保留版本，当前还剩 ${remaining} 份。`)
    onChanged?.()
  }

  async function handleRestore(snapshot: ConflictSnapshot) {
    setBusyId(snapshot.id)
    setError(null)
    try {
      const result = await createNoteCopy(
        {
          title: snapshot.title,
          content: snapshot.content,
          text: snapshot.text,
          rawMarkdown: snapshot.rawMarkdown,
          courseId: snapshot.courseId,
          courseTitle: snapshot.courseId
            ? courseTitleById.get(snapshot.courseId)
            : undefined,
        },
        '冲突副本',
      )
      if (onCreated) {
        onCreated(result.noteId, result.courseId)
      } else {
        setMessage(`已创建独立副本「${result.title}」，原笔记未改动。`)
      }
    } catch (reason) {
      setError(describeError(reason, '创建独立副本失败，请稍后重试。'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 animate-fade bg-ink/25"
        onClick={() => {
          if (!busyId) onClose()
        }}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="保留版本"
        className="relative flex max-h-[86vh] w-full max-w-[640px] animate-rise flex-col overflow-hidden rounded-none border-2 border-ink bg-surface shadow-float"
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink px-5 py-3.5">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">保留版本</h2>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-muted">
              冲突或恢复旧草稿时保存的副本。可以复制、导出、恢复为独立笔记；
              达到上限后不会自动删除旧副本，需要你主动清理。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={Boolean(busyId)}
            aria-label="关闭保留版本"
            className="-mr-1 border border-transparent p-1.5 text-ink-muted transition-colors hover:border-ink hover:bg-yellow hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconClose size={15} />
          </button>
        </div>

        {atLimit && (
          <p
            data-testid="snapshot-limit"
            className="mx-5 mt-3 border-2 border-vermillion/35 bg-vermillion/[0.06] px-3 py-2 text-[11.5px] leading-relaxed text-vermillion-dark"
          >
            保留版本已达上限（{MAX_CONFLICTS} 份），新的冲突副本将无法保存。
            请先导出或删除不再需要的旧副本。
          </p>
        )}

        <div
          data-testid="snapshot-list"
          className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4"
        >
          {items.length === 0 && (
            <p className="border-2 border-ink/15 bg-paper/50 px-3 py-3 text-[11.5px] text-ink-muted">
              暂无保留版本。
            </p>
          )}

          {items.map((snapshot) => {
            const courseTitle =
              (snapshot.courseId && courseTitleById.get(snapshot.courseId)) ||
              snapshot.courseId ||
              '未分类'
            return (
              <section
                key={snapshot.id}
                data-testid="snapshot-item"
                className="border-2 border-ink/20 bg-paper/50 px-3.5 py-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={
                      snapshot.side === 'local'
                        ? 'px-1.5 py-px text-[10px] text-vermillion-dark ring-1 ring-inset ring-vermillion/30'
                        : 'bg-klein-soft px-1.5 py-px text-[10px] text-klein-dark'
                    }
                  >
                    {snapshot.side === 'local' ? '本标签页未提交' : '数据库较新版本'}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-ink">
                    {snapshot.title || '未命名笔记'}
                  </span>
                  <span className="text-[10.5px] text-ink-muted">
                    {formatTime(snapshot.savedAt)} · v{snapshot.revision}
                  </span>
                </div>
                <p className="mt-1 text-[10.5px] text-ink-muted">{courseTitle}</p>
                <p className="mt-1.5 line-clamp-3 whitespace-pre-wrap break-words text-[11.5px] leading-relaxed text-ink-soft">
                  {snapshot.text.slice(0, 180) || '（正文为空）'}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopy(snapshot)}
                    className="border-2 border-ink/20 bg-surface px-2.5 py-1 text-[11px] text-ink-soft transition-colors hover:border-ink hover:bg-yellow/40 hover:text-ink"
                  >
                    复制文本
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport(snapshot)}
                    className="border-2 border-ink/20 bg-surface px-2.5 py-1 text-[11px] text-ink-soft transition-colors hover:border-ink hover:bg-yellow/40 hover:text-ink"
                  >
                    导出
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleRestore(snapshot)}
                    disabled={Boolean(busyId)}
                    className="border-2 border-ink bg-ink px-2.5 py-1 text-[11px] font-medium text-paper transition-all hover:bg-klein active:translate-x-[1px] active:translate-y-[1px] disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-ink/25"
                  >
                    {busyId === snapshot.id ? '创建中…' : '恢复为独立副本'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(snapshot)}
                    disabled={Boolean(busyId)}
                    className="rounded-none border-2 border-vermillion/30 px-2.5 py-1 text-[11px] text-vermillion-dark transition-colors hover:bg-vermillion/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    删除
                  </button>
                </div>
              </section>
            )
          })}

          {message && (
            <p role="status" className="text-[11.5px] text-klein-dark">
              {message}
            </p>
          )}
          {error && (
            <p role="alert" className="text-[11.5px] text-vermillion-dark">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t-2 border-ink px-5 py-3.5">
          <span className="text-[10.5px] text-ink-muted">
            {items.length} / {MAX_CONFLICTS} 份副本
          </span>
          <button
            type="button"
            onClick={onClose}
            disabled={Boolean(busyId)}
            className="rounded-none border-2 border-ink/25 px-3.5 py-2 text-[12.5px] text-ink-soft transition-colors hover:bg-yellow/40 disabled:cursor-not-allowed disabled:opacity-40"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
