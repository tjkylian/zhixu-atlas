import type { JSONContent } from '@tiptap/react'
import { db, newId } from '../db/db'
import type { Course } from '../types/models'
import { UNCATEGORIZED_COURSE } from './markdownImport'

export interface NoteCopySource {
  title: string
  content: JSONContent
  text: string
  rawMarkdown?: string
  subject?: string
  noteDate?: string
  courseId?: string | null
  courseTitle?: string | null
}

export interface NoteCopyResult {
  noteId: string
  courseId: string
  title: string
}

function copyTitle(title: string, label: string): string {
  const base = (title.trim() || '未命名笔记').replace(
    new RegExp(`（${label}）$`),
    '',
  )
  return `${base}（${label}）`
}

/**
 * 把一份正文恢复为全新的独立笔记。
 * - 使用新 ID，原笔记完全不变
 * - 保留正文、纯文本与 rawMarkdown
 * - 课程优先沿用原课程；找不到时退回同名课程或「未分类」
 * - 不复制任何概念关联
 */
export async function createNoteCopy(
  source: NoteCopySource,
  label: '恢复副本' | '冲突副本',
): Promise<NoteCopyResult> {
  const now = Date.now()
  const noteId = newId()
  const title = copyTitle(source.title, label)
  let courseId = ''
  let createdCourse: Course | null = null

  await db.transaction('rw', db.courses, db.notes, async () => {
    if (source.courseId) {
      const existing = await db.courses.get(source.courseId)
      if (existing) courseId = existing.id
    }
    if (!courseId && source.courseTitle) {
      const byTitle = await db.courses
        .where('title')
        .equals(source.courseTitle)
        .first()
      if (byTitle) courseId = byTitle.id
    }
    if (!courseId) {
      const uncategorized = await db.courses
        .where('title')
        .equals(UNCATEGORIZED_COURSE)
        .first()
      if (uncategorized) {
        courseId = uncategorized.id
      } else {
        courseId = newId()
        createdCourse = {
          id: courseId,
          title: UNCATEGORIZED_COURSE,
          source: 'user',
          createdAt: now,
          updatedAt: now,
        }
      }
    }

    if (createdCourse) await db.courses.add(createdCourse)

    await db.notes.add({
      id: noteId,
      courseId,
      title,
      content: source.content,
      text: source.text,
      ...(source.rawMarkdown ? { rawMarkdown: source.rawMarkdown } : {}),
      ...(source.subject ? { subject: source.subject } : {}),
      ...(source.noteDate ? { noteDate: source.noteDate } : {}),
      source: 'user',
      revision: 0,
      createdAt: now,
      updatedAt: now,
    })
  })

  return { noteId, courseId, title }
}
