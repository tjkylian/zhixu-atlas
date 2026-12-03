import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  createBackup,
  downloadBackup,
  parseBackup,
  planRestore,
  restoreBackup,
  UNCHANGED_REASON,
  type BackupFile,
  type RestoreBucket,
  type RestorePlan,
} from '../lib/backup'
import { readAllConflictSnapshots, type ConflictSnapshot } from '../lib/drafts'
import { createNoteCopy } from '../lib/noteCopy'
import { describeError } from '../lib/errors'
import type { Course, Note } from '../types/models'
import { NoteSnapshotsDialog } from './NoteSnapshotsDialog'
import { IconClose } from './icons'

interface BackupDialogProps {
  open: boolean
  courses: Course[]
  onClose: () => void
  onDone: (message: string) => void
  onOpenNote?: (noteId: string, courseId: string) => void
}

function bucketTotal(bucket: RestoreBucket): number {
  return bucket.add + bucket.update + bucket.conflict + bucket.skip
}

function totalAdded(plan: RestorePlan): number {
  return (
    plan.courses.add +
    plan.notes.add +
    plan.concepts.add +
    plan.relations.add +
    plan.mistakes.add +
    plan.mistakeImages.add +
    plan.englishItems.add +
    plan.englishRecords.add +
    plan.favorites.add +
    plan.recentVisits.add +
    plan.learningEvents.add
  )
}

function totalUpdated(plan: RestorePlan): number {
  return (
    plan.courses.update +
    plan.notes.update +
    plan.concepts.update +
    plan.relations.update +
    plan.mistakes.update +
    plan.mistakeImages.update +
    plan.englishItems.update +
    plan.englishRecords.update +
    plan.favorites.update +
    plan.recentVisits.update +
    plan.learningEvents.update
  )
}

function totalConflicts(plan: RestorePlan): number {
  return (
    plan.courses.conflict +
    plan.notes.conflict +
    plan.concepts.conflict +
    plan.relations.conflict +
    plan.mistakes.conflict +
    plan.mistakeImages.conflict +
    plan.englishItems.conflict +
    plan.englishRecords.conflict +
    plan.favorites.conflict +
    plan.recentVisits.conflict +
    plan.learningEvents.conflict
  )
}

function totalSkipped(plan: RestorePlan): number {
  return (
    plan.courses.skip +
    plan.notes.skip +
    plan.concepts.skip +
    plan.relations.skip +
    plan.mistakes.skip +
    plan.mistakeImages.skip +
    plan.englishItems.skip +
    plan.englishRecords.skip +
    plan.favorites.skip +
    plan.recentVisits.skip +
    plan.learningEvents.skip
  )
}

/** 跳过数量里排除「内容一致」，得到真正没有导入的记录数 */
function realSkipped(plan: RestorePlan): number {
  const unchanged = plan.skipReasons[UNCHANGED_REASON] ?? 0
  return totalSkipped(plan) - unchanged
}

function bucketText(label: string, bucket: RestoreBucket): string {
  if (bucketTotal(bucket) === 0) return `${label}：无变化`
  const parts = [`新增 ${bucket.add}`, `更新 ${bucket.update}`]
  if (bucket.conflict > 0) parts.push(`冲突 ${bucket.conflict}`)
  parts.push(`跳过 ${bucket.skip}`)
  return `${label}：${parts.join(' · ')}`
}

function formatDate(value: number): string {
  const date = new Date(value)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function reasonList(plan: RestorePlan): Array<[string, number]> {
  return Object.entries(plan.skipReasons).filter(([, count]) => count > 0)
}

function warningList(plan: RestorePlan): Array<[string, number]> {
  return Object.entries(plan.warnings).filter(([, count]) => count > 0)
}

/** 字段被调整（记录仍保留）的总数，与「跳过」是两个不同概念 */
function adjustmentsTotal(plan: RestorePlan): number {
  return plan.adjustments.conceptCourseCleared
}

/**
 * 数据备份：导出 JSON、恢复前预览、确认后合并。
 * 另外支持从旧备份中取回单篇笔记为独立副本，以及查看冲突保留版本。
 * 入口放在侧栏次级导航，不占用首页主流程。
 */
export function BackupDialog({
  open,
  courses,
  onClose,
  onDone,
  onOpenNote,
}: BackupDialogProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [exporting, setExporting] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [exported, setExported] = useState<string | null>(null)
  const [pending, setPending] = useState<{
    name: string
    backup: BackupFile
    plan: RestorePlan
  } | null>(null)
  const [result, setResult] = useState<RestorePlan | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedNoteId, setSelectedNoteId] = useState('')
  const [copying, setCopying] = useState(false)
  const [copied, setCopied] = useState<{
    title: string
    noteId: string
    courseId: string
  } | null>(null)
  const [snapshots, setSnapshots] = useState<ConflictSnapshot[]>([])
  const [snapshotsOpen, setSnapshotsOpen] = useState(false)

  const courseTitleById = new Map(courses.map((course) => [course.id, course.title]))

  useEffect(() => {
    if (open) {
      setSnapshots(readAllConflictSnapshots())
      return
    }
    setExported(null)
    setPending(null)
    setResult(null)
    setError(null)
    setSelectedNoteId('')
    setCopied(null)
    setSnapshotsOpen(false)
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !restoring && !exporting) onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [open, restoring, exporting, onClose])

  if (!open) return null

  async function handleExport() {
    setExporting(true)
    setError(null)
    try {
      const backup = await createBackup()
      downloadBackup(backup)
      setExported(
        `已导出 ${backup.data.courses.length} 门课程、${backup.data.notes.length} 篇笔记、` +
          `${backup.data.concepts.length} 个概念、${backup.data.relations.length} 条关联、` +
          `${backup.data.mistakes?.length ?? 0} 道错题（含 ${
            backup.data.mistakeImages?.length ?? 0
          } 张图片）、${backup.data.englishItems?.length ?? 0} 条自定义英语内容、${
            backup.data.englishRecords?.length ?? 0
          } 条英语学习记录、${backup.data.favorites?.length ?? 0} 条收藏与 ${
            backup.data.learningEvents?.length ?? 0
          } 条真实学习事件。${
            (backup.data.drafts?.length ?? 0) + (backup.data.conflictSnapshots?.length ?? 0) > 0
              ? ` 另有 ${
                  (backup.data.drafts?.length ?? 0) +
                  (backup.data.conflictSnapshots?.length ?? 0)
                } 条尚未写入正式存储的草稿或冲突副本已一并导出，恢复后会作为独立笔记保留。`
              : ''
          }`,
      )
    } catch (reason) {
      console.warn('导出备份失败，技术详情：', reason)
      setError(describeError(reason, '导出失败，请稍后重试。'))
    } finally {
      setExporting(false)
    }
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError(null)
    setResult(null)
    setCopied(null)
    setSelectedNoteId('')
    try {
      const text = await file.text()
      const backup = parseBackup(text)
      // 预览与实际恢复共用同一套分析逻辑，避免「预览一套、写入另一套」
      const plan = await planRestore(backup)
      setPending({ name: file.name, backup, plan })
    } catch (reason) {
      setPending(null)
      const message = describeError(reason, '文件无法读取，现有数据没有变化。')
      setError(`${message} 现有数据没有变化。`)
    }
  }

  async function handleRestore() {
    if (!pending) return
    setRestoring(true)
    setError(null)
    try {
      const actual = await restoreBackup(pending.backup)
      setResult(actual)
      setPending({ ...pending, plan: actual })
      const added = totalAdded(actual)
      const updated = totalUpdated(actual)
      const skipped = realSkipped(actual)
      const adjusted = adjustmentsTotal(actual)
      const base = `数据已合并：新增 ${added}，更新 ${updated}`
      if (skipped > 0) {
        onDone(
          adjusted > 0
            ? `${base}，跳过 ${skipped}，${adjusted} 个概念课程归属被清空（详见备份弹窗）。`
            : `${base}，跳过 ${skipped}（详见备份弹窗）。`,
        )
      } else if (adjusted > 0) {
        onDone(`${base}，${adjusted} 个概念课程归属被清空（详见备份弹窗）。`)
      } else {
        onDone(`${base}。`)
      }
    } catch (reason) {
      console.warn('恢复备份失败，技术详情：', reason)
      setError(
        `${describeError(reason, '恢复失败')} 恢复已中止，现有数据没有变化。`,
      )
    } finally {
      setRestoring(false)
    }
  }

  async function handleRestoreNoteCopy() {
    if (!pending || !selectedNoteId) return
    const note: Note | undefined = pending.backup.data.notes.find(
      (item) => item.id === selectedNoteId,
    )
    if (!note) return
    const courseTitle = pending.backup.data.courses.find(
      (course) => course.id === note.courseId,
    )?.title
    setCopying(true)
    setError(null)
    try {
      const created = await createNoteCopy(
        {
          title: note.title,
          content: note.content,
          text: note.text,
          rawMarkdown: note.rawMarkdown,
          courseId: note.courseId,
          courseTitle,
        },
        '恢复副本',
      )
      setCopied({
        title: created.title,
        noteId: created.noteId,
        courseId: created.courseId,
      })
    } catch (reason) {
      console.warn('从备份恢复单篇笔记失败，技术详情：', reason)
      setError(describeError(reason, '创建恢复副本失败，请稍后重试。'))
    } finally {
      setCopying(false)
    }
  }

  const preview = pending?.backup.data
  const selectedNote = pending?.backup.data.notes.find(
    (note) => note.id === selectedNoteId,
  )
  const backupCourseTitle = new Map(
    (pending?.backup.data.courses ?? []).map((course) => [course.id, course.title]),
  )

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 animate-fade bg-ink/25"
        onClick={() => {
          if (!restoring && !exporting) onClose()
        }}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="数据备份"
        className="relative flex max-h-[88vh] w-full max-w-[620px] animate-rise flex-col overflow-hidden rounded-none border-2 border-ink bg-surface shadow-float"
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink px-5 py-3.5">
          <div>
            <h2 className="text-[15px] font-semibold text-ink">数据备份</h2>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-muted">
              导出课程、笔记、概念、关联、错题（含图片）、语境英语、收藏、最近学习位置与真实学习事件为一个 JSON 文件；需要时可在任何浏览器里恢复。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={restoring || exporting}
            aria-label="关闭数据备份"
            className="-mr-1 border border-transparent p-1.5 text-ink-muted transition-colors hover:border-ink hover:bg-yellow hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconClose size={15} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <p className="border-2 border-vermillion/35 bg-vermillion/[0.05] px-3 py-2 text-[11px] leading-relaxed text-vermillion-dark">
            本地存储不等于云同步：数据只保存在当前浏览器。清理浏览器数据或更换设备前，
            请先导出备份。
          </p>

          <section className="rounded-none border-2 border-ink/20 bg-paper/50 px-4 py-3.5">
            <h3 className="text-[12.5px] font-medium text-ink">导出备份</h3>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
              文件带有格式标识与版本号（zhixu-atlas-backup / v1），可直接保存到网盘。
            </p>
            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={exporting}
              aria-label="导出备份文件"
              className="mt-3 border-2 border-ink bg-ink px-3.5 py-2 text-[12px] font-medium text-paper transition-all hover:bg-klein active:translate-x-[2px] active:translate-y-[2px] disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-ink/25"
            >
              {exporting ? '导出中…' : '导出备份文件'}
            </button>
            {exported && (
              <p role="status" className="mt-2 text-[11px] leading-relaxed text-klein-dark">
                {exported}
              </p>
            )}
          </section>

          <section className="rounded-none border-2 border-ink/20 bg-paper/50 px-4 py-3.5">
            <h3 className="text-[12.5px] font-medium text-ink">从备份恢复</h3>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
              恢复前会先校验文件并预览结果；只新增或补全较旧的数据，不会删除现有内容。
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              aria-label="备份文件"
              className="hidden"
              onChange={(event) => void handleFile(event)}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={restoring}
              aria-label="选择备份文件"
              className="mt-3 border-2 border-ink/25 bg-surface px-3.5 py-2 text-[12px] text-ink-soft transition-colors hover:border-ink hover:bg-yellow/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              {pending ? '重新选择备份文件' : '选择备份文件'}
            </button>

            {preview && pending && (
              <div className="mt-3 space-y-2 border-2 border-klein/25 bg-klein-soft/40 px-3 py-2.5">
                <p className="text-[11.5px] leading-relaxed text-ink">
                  文件「{pending.name}」包含 {preview.courses.length} 门课程、
                  {preview.notes.length} 篇笔记、{preview.concepts.length} 个概念、
                  {preview.relations.length} 条关联、{preview.mistakes?.length ?? 0}{' '}
                  道错题（{preview.mistakeImages?.length ?? 0} 张图片）、
                  {preview.englishItems?.length ?? 0} 条自定义英语内容、
                  {preview.englishRecords?.length ?? 0} 条英语学习记录、
                  {preview.favorites?.length ?? 0} 条收藏、
                  {preview.learningEvents?.length ?? 0} 条学习事件。
                </p>
                {preview.favorites === undefined &&
                  preview.recentVisits === undefined && (
                    <p className="text-[11px] leading-relaxed text-ink-muted">
                      这份备份来自较早版本，不含收藏与最近学习位置；恢复后现有收藏保持不变。
                    </p>
                  )}

                <div data-testid="restore-plan" className="space-y-0.5 text-[11px] leading-relaxed text-ink-soft">
                  <p className="text-ink">
                    恢复预览：新增 {totalAdded(pending.plan)} · 更新{' '}
                    {totalUpdated(pending.plan)} · 冲突 {totalConflicts(pending.plan)} ·
                    跳过 {totalSkipped(pending.plan)}
                  </p>
                  <p>{bucketText('课程', pending.plan.courses)}</p>
                  <p>{bucketText('笔记', pending.plan.notes)}</p>
                  <p>{bucketText('概念', pending.plan.concepts)}</p>
                  <p>{bucketText('关联', pending.plan.relations)}</p>
                  <p>{bucketText('错题', pending.plan.mistakes)}</p>
                  <p>{bucketText('错题图片', pending.plan.mistakeImages)}</p>
                  <p>{bucketText('自定义英语内容', pending.plan.englishItems)}</p>
                  <p>{bucketText('英语学习记录', pending.plan.englishRecords)}</p>
                  <p>{bucketText('收藏', pending.plan.favorites)}</p>
                  <p>{bucketText('最近学习位置', pending.plan.recentVisits)}</p>
                  <p>{bucketText('学习事件', pending.plan.learningEvents)}</p>
                  {pending.plan.sampleRemap.courses +
                    pending.plan.sampleRemap.notes >
                    0 && (
                    <p>
                      示例数据：将 {pending.plan.sampleRemap.courses} 门课程、
                      {pending.plan.sampleRemap.notes} 篇笔记合并到现有示例，不重复生成。
                    </p>
                  )}
                  {reasonList(pending.plan).map(([reason, count]) => (
                    <p key={reason} className="text-vermillion-dark">
                      跳过原因：{reason} × {count}
                    </p>
                  ))}
                  {warningList(pending.plan).map(([reason, count]) => (
                    <p key={reason} className="text-vermillion-dark">
                      注意：{reason} × {count}
                    </p>
                  ))}
                  {adjustmentsTotal(pending.plan) > 0 && (
                    <p className="text-vermillion-dark">
                      字段调整：{adjustmentsTotal(pending.plan)}{' '}
                      个概念的所属课程在备份中缺失，课程归属将被清空；这些概念记录仍会导入，不计入跳过。
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleRestore()}
                    disabled={restoring}
                    aria-label="确认恢复"
                    className="border-2 border-ink bg-ink px-3 py-1.5 text-[11.5px] font-medium text-paper transition-all hover:bg-klein active:translate-x-[1px] active:translate-y-[1px] disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-ink/25"
                  >
                    {restoring ? '恢复中…' : '确认恢复'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPending(null)
                      setSelectedNoteId('')
                    }}
                    disabled={restoring}
                    className="rounded-md px-2.5 py-1.5 text-[11.5px] text-ink-soft transition-colors hover:bg-ink/[0.05] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    取消
                  </button>
                </div>
              </div>
            )}

            {result && (
              <div
                role="status"
                data-testid="restore-result"
                className="mt-3 space-y-1 rounded-none border-2 border-klein/25 bg-klein-soft/40 px-3 py-2.5 text-[11px] leading-relaxed text-ink-soft"
              >
                <p className="text-[11.5px] text-ink">
                  恢复完成：新增 {totalAdded(result)}、更新 {totalUpdated(result)}、
                  冲突 {totalConflicts(result)}、跳过 {totalSkipped(result)}。
                </p>
                <p>{bucketText('课程', result.courses)}</p>
                <p>{bucketText('笔记', result.notes)}</p>
                <p>{bucketText('概念', result.concepts)}</p>
                <p>{bucketText('关联', result.relations)}</p>
                <p>{bucketText('错题', result.mistakes)}</p>
                <p>{bucketText('错题图片', result.mistakeImages)}</p>
                <p>{bucketText('自定义英语内容', result.englishItems)}</p>
                <p>{bucketText('英语学习记录', result.englishRecords)}</p>
                <p>{bucketText('收藏', result.favorites)}</p>
                <p>{bucketText('最近学习位置', result.recentVisits)}</p>
                <p>{bucketText('学习事件', result.learningEvents)}</p>
                {result.partial ? (
                  <p className="text-vermillion-dark">
                    本次有 {realSkipped(result)} 条记录没有导入，属于部分恢复，现有数据未被删除。
                  </p>
                ) : adjustmentsTotal(result) > 0 ? (
                  <p className="text-vermillion-dark">
                    记录均已导入，但有 {adjustmentsTotal(result)}{' '}
                    个概念因所属课程缺失，课程归属被清空（记录保留，不计入跳过）。
                  </p>
                ) : (
                  <p className="text-klein-dark">
                    全部可导入记录已合并；内容一致的记录未重复写入。
                  </p>
                )}
                {result.partial &&
                  reasonList(result).map(([reason, count]) => (
                    <p key={reason} className="text-vermillion-dark">
                      {reason} × {count}
                    </p>
                  ))}
                {warningList(result).map(([reason, count]) => (
                  <p key={reason} className="text-vermillion-dark">
                    注意：{reason} × {count}
                  </p>
                ))}
                {adjustmentsTotal(result) > 0 && (
                  <p className="text-vermillion-dark">
                    字段调整：{adjustmentsTotal(result)}{' '}
                    个概念的课程归属已清空（记录已保留，未计入跳过）。
                  </p>
                )}
              </div>
            )}
          </section>

          {pending && pending.backup.data.notes.length > 0 && (
            <section className="rounded-none border-2 border-ink/20 bg-paper/50 px-4 py-3.5">
              <h3 className="text-[12.5px] font-medium text-ink">
                从备份取回单篇笔记
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                恢复为一篇新的独立副本，原来的笔记保持不变。概念关联与自动联系不会被复制。
              </p>
              <label className="mt-3 block text-[11px] text-ink-muted">
                选择备份中的笔记
                <select
                  aria-label="选择备份中的笔记"
                  value={selectedNoteId}
                  onChange={(event) => {
                    setSelectedNoteId(event.target.value)
                    setCopied(null)
                  }}
                  className="mt-1 w-full border-2 border-ink/25 bg-surface px-2.5 py-1.5 text-[12px] text-ink outline-none focus:border-klein"
                >
                  <option value="">请选择一篇笔记</option>
                  {pending.backup.data.notes.map((note) => (
                    <option key={note.id} value={note.id}>
                      {note.title || '未命名笔记'} ·{' '}
                      {backupCourseTitle.get(note.courseId) ?? '未知课程'} ·{' '}
                      {formatDate(note.updatedAt)}
                    </option>
                  ))}
                </select>
              </label>

              {selectedNote && (
                <div className="mt-3 border-2 border-ink/15 bg-surface px-3 py-2.5">
                  <p className="text-[11.5px] font-medium text-ink">
                    {selectedNote.title || '未命名笔记'}（恢复副本）
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-ink-muted">
                    原课程：
                    {backupCourseTitle.get(selectedNote.courseId) ?? '未知课程'} ·
                    更新于 {formatDate(selectedNote.updatedAt)} ·{' '}
                    {selectedNote.text.replace(/\s+/g, '').length} 字
                  </p>
                  <p className="mt-1.5 line-clamp-3 whitespace-pre-wrap break-words text-[11px] leading-relaxed text-ink-soft">
                    {selectedNote.text.slice(0, 180) || '（正文为空）'}
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleRestoreNoteCopy()}
                    disabled={copying}
                    aria-label="确认恢复为独立副本"
                    className="mt-2 rounded-none border-2 border-ink bg-ink px-3 py-1.5 text-[11.5px] font-medium text-paper transition-all hover:bg-klein active:translate-x-[2px] active:translate-y-[2px] disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-ink/25"
                  >
                    {copying ? '创建中…' : '确认恢复为独立副本'}
                  </button>
                  {copied && (
                    <p role="status" className="mt-2 text-[11px] leading-relaxed text-klein-dark">
                      已创建「{copied.title}」，原笔记未改动。
                      {onOpenNote && (
                        <button
                          type="button"
                          onClick={() => onOpenNote(copied.noteId, copied.courseId)}
                          className="ml-2 rounded-none border-2 border-klein/30 px-1.5 py-0.5 text-[10.5px] text-klein-dark transition-colors hover:bg-yellow/40"
                        >
                          打开副本
                        </button>
                      )}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}

          {snapshots.length > 0 && (
            <section className="rounded-none border-2 border-vermillion/25 bg-vermillion/[0.05] px-4 py-3.5">
              <h3 className="text-[12.5px] font-medium text-ink">冲突保留版本</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                多标签冲突或恢复旧草稿时保留的副本，共 {snapshots.length}{' '}
                份。可查看内容或恢复为新的独立笔记。
              </p>
              <button
                type="button"
                onClick={() => setSnapshotsOpen(true)}
                className="mt-2.5 border-2 border-ink/20 bg-surface px-3 py-1.5 text-[11.5px] text-ink-soft transition-colors hover:border-ink hover:bg-yellow/40 hover:text-ink"
              >
                查看保留版本
              </button>
            </section>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-none border-2 border-vermillion/40 bg-vermillion/[0.06] px-3 py-2 text-[11.5px] leading-relaxed text-vermillion-dark"
            >
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t-2 border-ink px-5 py-3.5">
          <span className="text-[10.5px] text-ink-muted">
            格式：zhixu-atlas-backup · v1
          </span>
          <button
            type="button"
            onClick={onClose}
            disabled={restoring || exporting}
            className="rounded-none border-2 border-ink/25 px-3.5 py-2 text-[12.5px] text-ink-soft transition-colors hover:bg-yellow/40 disabled:cursor-not-allowed disabled:opacity-40"
          >
            关闭
          </button>
        </div>
      </div>

      <NoteSnapshotsDialog
        open={snapshotsOpen}
        snapshots={snapshots}
        courseTitleById={courseTitleById}
        onClose={() => {
          setSnapshotsOpen(false)
          setSnapshots(readAllConflictSnapshots())
        }}
        onChanged={() => setSnapshots(readAllConflictSnapshots())}
        onCreated={(noteId, courseId) => {
          setSnapshotsOpen(false)
          onOpenNote?.(noteId, courseId)
        }}
      />
    </div>
  )
}
