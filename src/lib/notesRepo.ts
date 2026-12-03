import type { JSONContent } from '@tiptap/react'
import { db } from '../db/db'
import type { Note } from '../types/models'

/**
 * 笔记写入的乐观并发控制
 * -----------------
 * 版本校验与写入在同一个 IndexedDB 读写事务中完成，
 * 不能先在事务外读取版本、再单独提交写入。
 * IndexedDB 会串行化同一对象仓库上的读写事务，
 * 因此两个标签页几乎同时保存时，后提交的一方一定能看到新版本号。
 */

export interface NoteSavePayload {
  noteId: string
  title: string
  subject?: string
  noteDate?: string
  content: JSONContent
  text: string
}

export type NoteSaveResult =
  | { status: 'saved'; revision: number; updatedAt: number }
  | { status: 'conflict'; current: Note }
  | { status: 'missing' }

export function noteRevision(note: Pick<Note, 'revision'>): number {
  return typeof note.revision === 'number' && Number.isFinite(note.revision)
    ? note.revision
    : 0
}

/** 仅当数据库版本仍等于编辑基线时才提交；否则返回较新版本供用户处理 */
export async function saveNoteIfUnchanged(
  payload: NoteSavePayload,
  baseRevision: number,
): Promise<NoteSaveResult> {
  return db.transaction('rw', db.notes, async () => {
    const current = await db.notes.get(payload.noteId)
    if (!current) return { status: 'missing' as const }

    if (noteRevision(current) !== baseRevision) {
      return { status: 'conflict' as const, current }
    }

    const revision = baseRevision + 1
    // 保持 updatedAt 单调递增，避免系统时钟回拨或同一毫秒写入造成歧义
    const updatedAt = Math.max(Date.now(), current.updatedAt + 1)
    await db.notes.update(payload.noteId, {
      title: payload.title,
      content: payload.content,
      text: payload.text,
      ...(payload.subject !== undefined ? { subject: payload.subject } : {}),
      ...(payload.noteDate !== undefined ? { noteDate: payload.noteDate } : {}),
      revision,
      updatedAt,
    })
    return { status: 'saved' as const, revision, updatedAt }
  })
}

/** 用户明确选择保留自己的修改后，强制推进版本；数据库较新内容需另行保留副本 */
export async function forceSaveNote(
  payload: NoteSavePayload,
): Promise<{ status: 'saved'; revision: number; updatedAt: number } | { status: 'missing' }> {
  return db.transaction('rw', db.notes, async () => {
    const current = await db.notes.get(payload.noteId)
    if (!current) return { status: 'missing' as const }

    const revision = noteRevision(current) + 1
    const updatedAt = Math.max(Date.now(), current.updatedAt + 1)
    await db.notes.update(payload.noteId, {
      title: payload.title,
      content: payload.content,
      text: payload.text,
      ...(payload.subject !== undefined ? { subject: payload.subject } : {}),
      ...(payload.noteDate !== undefined ? { noteDate: payload.noteDate } : {}),
      revision,
      updatedAt,
    })
    return { status: 'saved' as const, revision, updatedAt }
  })
}
