import type { JSONContent } from '@tiptap/react'

/**
 * 未落库草稿
 * -----------------
 * IndexedDB 写入是异步的：用户输入后到真正写入数据库之间有一个窗口，
 * 这时刷新或关闭页面会丢失正文。这里用 localStorage 同步保存一份快照。
 *
 * 并发控制以 note.revision 为准（baseRevision），baseUpdatedAt / savedAt
 * 只用于展示与兼容旧草稿，不作为唯一冲突判断依据。
 */
export interface NoteDraft {
  noteId: string
  title: string
  /** 笔记学科与日期；旧草稿可能没有这两个字段 */
  subject?: string
  noteDate?: string
  content: JSONContent
  text: string
  /** 草稿基于的已保存版本号；旧版本草稿可能没有该字段 */
  baseRevision?: number
  /** 草稿基于的已保存时间（兼容旧草稿 / 展示用） */
  baseUpdatedAt: number
  /** 草稿本身的写入时间 */
  savedAt: number
}

/** 冲突保留副本：多标签冲突时两侧内容都不会被静默丢弃 */
export interface ConflictSnapshot {
  id: string
  noteId: string
  /** 恢复为独立副本时用于匹配课程 */
  courseId?: string
  title: string
  content: JSONContent
  text: string
  rawMarkdown?: string
  /** local = 本标签页未提交内容；remote = 数据库中的较新版本 */
  side: 'local' | 'remote'
  revision: number
  savedAt: number
}

const DRAFT_PREFIX = 'zhixu-atlas:draft:v2:'
const LEGACY_DRAFT_PREFIX = 'zhixu-atlas:draft:v1:'
const CONFLICT_PREFIX = 'zhixu-atlas:conflict:v1:'
/** 单篇笔记最多保留的冲突副本份数；达到上限后不再新增，也绝不静默淘汰旧副本 */
export const MAX_CONFLICTS = 6

/**
 * 冲突副本写入结果
 * - saved：写入并读回校验成功
 * - duplicate：相同内容已存在，内容安全
 * - limit：已达上限，未写入
 * - storage：本地存储不可用，未写入
 */
export type SnapshotSaveStatus = 'saved' | 'duplicate' | 'limit' | 'storage'

export interface SnapshotSaveResult {
  status: SnapshotSaveStatus
  /** 当前这篇笔记已保存的副本份数 */
  count: number
}

/** 只有读回确认过、或发现同内容副本已存在时，才能宣称「已保留」 */
export function isSnapshotPreserved(result: SnapshotSaveResult): boolean {
  return result.status === 'saved' || result.status === 'duplicate'
}

function draftKey(noteId: string): string {
  return `${DRAFT_PREFIX}${noteId}`
}

function legacyDraftKey(noteId: string): string {
  return `${LEGACY_DRAFT_PREFIX}${noteId}`
}

function conflictKey(noteId: string): string {
  return `${CONFLICT_PREFIX}${noteId}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseDraft(raw: string | null, noteId: string): NoteDraft | null {
  if (!raw) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (!isRecord(value)) return null
    if (value.noteId !== noteId) return null
    if (typeof value.savedAt !== 'number') return null
    if (typeof value.baseUpdatedAt !== 'number') return null
    if (typeof value.title !== 'string') return null
    if (typeof value.text !== 'string') return null
    if (!isRecord(value.content)) return null
    return value as unknown as NoteDraft
  } catch {
    return null
  }
}

/** 读取草稿；同时兼容上一版本的 v1 键 */
export function readDraft(noteId: string): NoteDraft | null {
  try {
    const current = parseDraft(window.localStorage.getItem(draftKey(noteId)), noteId)
    if (current) return current
    return parseDraft(window.localStorage.getItem(legacyDraftKey(noteId)), noteId)
  } catch {
    return null
  }
}

/**
 * 同步写入草稿，并立即读回校验。
 * @returns 只有读回内容与写入内容一致才返回 true；失败时调用方必须如实提示「尚未保存」。
 */
export function writeDraft(draft: NoteDraft): boolean {
  try {
    const raw = JSON.stringify(draft)
    const key = draftKey(draft.noteId)
    window.localStorage.setItem(key, raw)
    if (window.localStorage.getItem(key) !== raw) return false
    return parseDraft(raw, draft.noteId) !== null
  } catch {
    return false
  }
}

/** 内容已经安全写入数据库后清除草稿（同时清理旧键） */
export function clearDraft(noteId: string): void {
  try {
    window.localStorage.removeItem(draftKey(noteId))
    window.localStorage.removeItem(legacyDraftKey(noteId))
  } catch {
    // 忽略
  }
}

/** 删除笔记/课程时清理对应草稿，避免残留内容日后被误恢复 */
export function clearDraftsFor(noteIds: readonly string[]): void {
  noteIds.forEach(clearDraft)
}

function parseConflictList(raw: string | null): ConflictSnapshot[] {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []
    return value.filter(
      (item): item is ConflictSnapshot =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.noteId === 'string' &&
        typeof item.title === 'string' &&
        typeof item.text === 'string' &&
        (item.side === 'local' || item.side === 'remote') &&
        isRecord(item.content),
    )
  } catch {
    return []
  }
}

export function readConflictSnapshots(noteId: string): ConflictSnapshot[] {
  try {
    return parseConflictList(window.localStorage.getItem(conflictKey(noteId)))
  } catch {
    return []
  }
}

/**
 * 保存一份冲突副本。
 * - 不静默淘汰旧副本：达到上限时返回 limit，由调用方明确提示。
 * - 写入后读回校验，确认副本真实存在才返回 saved。
 */
export function addConflictSnapshot(snapshot: ConflictSnapshot): SnapshotSaveResult {
  let existing: ConflictSnapshot[]
  try {
    existing = readConflictSnapshots(snapshot.noteId)
  } catch {
    return { status: 'storage', count: 0 }
  }

  const duplicate = existing.some(
    (item) =>
      item.side === snapshot.side &&
      item.revision === snapshot.revision &&
      item.text === snapshot.text,
  )
  if (duplicate) return { status: 'duplicate', count: existing.length }

  if (existing.length >= MAX_CONFLICTS) {
    return { status: 'limit', count: existing.length }
  }

  try {
    const next = [snapshot, ...existing]
    const key = conflictKey(snapshot.noteId)
    window.localStorage.setItem(key, JSON.stringify(next))
    const verified = parseConflictList(window.localStorage.getItem(key))
    if (!verified.some((item) => item.id === snapshot.id)) {
      return { status: 'storage', count: existing.length }
    }
    return { status: 'saved', count: verified.length }
  } catch {
    return { status: 'storage', count: existing.length }
  }
}

/** 用户主动删除某份冲突副本；返回删除后剩余份数，失败返回 null */
export function removeConflictSnapshot(
  noteId: string,
  snapshotId: string,
): number | null {
  try {
    const existing = readConflictSnapshots(noteId)
    const next = existing.filter((item) => item.id !== snapshotId)
    if (next.length === existing.length) return existing.length
    const key = conflictKey(noteId)
    window.localStorage.setItem(key, JSON.stringify(next))
    const verified = parseConflictList(window.localStorage.getItem(key))
    if (verified.some((item) => item.id === snapshotId)) return null
    return verified.length
  } catch {
    return null
  }
}

export function clearConflictsFor(noteIds: readonly string[]): void {
  try {
    noteIds.forEach((noteId) => window.localStorage.removeItem(conflictKey(noteId)))
  } catch {
    // 忽略
  }
}

/** 读取当前浏览器里所有未落库草稿（用于备份前的完整性检查） */
export function readAllDrafts(): NoteDraft[] {
  const result: NoteDraft[] = []
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index)
      if (!key || !key.startsWith(DRAFT_PREFIX)) continue
      const noteId = key.slice(DRAFT_PREFIX.length)
      const draft = parseDraft(window.localStorage.getItem(key), noteId)
      if (draft) result.push(draft)
    }
  } catch {
    return result
  }
  return result.sort((a, b) => b.savedAt - a.savedAt)
}

/** 读取当前浏览器里所有冲突副本（用于备份弹窗中的取回入口） */
export function readAllConflictSnapshots(): ConflictSnapshot[] {
  const result: ConflictSnapshot[] = []
  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index)
      if (!key || !key.startsWith(CONFLICT_PREFIX)) continue
      result.push(...parseConflictList(window.localStorage.getItem(key)))
    }
  } catch {
    return []
  }
  return result.sort((a, b) => b.savedAt - a.savedAt)
}
