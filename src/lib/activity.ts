/**
 * 学习活动：最近位置、收藏与学习事件的真实读写。
 *
 * 约束：
 * - 收藏只保存真实内容 ID 与短标签，不复制正文或词库；
 * - 学习事件只记录有意义的学习动作，按「类型 + 实体」在短时间内去重；
 * - 足迹只使用真实记录，数据不足时如实留白。
 */

import { db, newId } from '../db/db'
import type {
  Concept,
  Favorite,
  FavoriteType,
  LearningEvent,
  Mistake,
  Note,
  VisitKind,
} from '../types/models'
import type { EnRecord } from '../types/english'

export function favoriteKey(type: FavoriteType, targetId: string): string {
  return `${type}:${targetId}`
}

/** 写入最近访问位置（每个模块只有一条） */
export async function recordVisit(visit: {
  kind: VisitKind
  targetId: string
  subId?: string | null
  label: string
  payload?: string
}): Promise<void> {
  await db.recentVisits.put({ ...visit, updatedAt: Date.now() })
}

/** 学习事件：同类同实体在 60 秒内只记一次，避免重复计数 */
export async function recordEvent(event: {
  type: LearningEvent['type']
  entityType: LearningEvent['entityType']
  entityId: string | null
  payload?: Record<string, unknown>
}): Promise<void> {
  try {
    const since = Date.now() - 60_000
    const recent = await db.learningEvents
      .where('type')
      .equals(event.type)
      .filter(
        (item) =>
          item.entityId === event.entityId && item.createdAt >= since,
      )
      .first()
    if (recent) return
    await db.learningEvents.add({
      id: newId(),
      type: event.type,
      entityType: event.entityType,
      entityId: event.entityId,
      payload: event.payload,
      createdAt: Date.now(),
    })
  } catch (reason) {
    // 事件记录失败不阻塞学习本身
    console.warn('记录学习事件失败，技术详情：', reason)
  }
}

export async function toggleFavorite(input: {
  type: FavoriteType
  targetId: string
  label: string
  sub?: string
}): Promise<'added' | 'removed'> {
  const key = favoriteKey(input.type, input.targetId)
  return db.transaction('rw', db.favorites, async () => {
    const existing = await db.favorites.get(key)
    if (existing) {
      await db.favorites.delete(key)
      return 'removed' as const
    }
    const favorite: Favorite = {
      key,
      type: input.type,
      targetId: input.targetId,
      label: input.label,
      sub: input.sub,
      createdAt: Date.now(),
    }
    await db.favorites.put(favorite)
    return 'added' as const
  })
}

export async function removeFavorite(key: string): Promise<void> {
  await db.favorites.delete(key)
}

/** 英语会话恢复状态：真实队列、位置、模式与本次会话已完成内容 */
export interface EnglishResumePayload {
  mode: 'type' | 'flow'
  scope: string
  itemIds: string[]
  currentItemId: string | null
  completedIds: string[]
  keystrokes: number
  errors: number
  counts: { unknown: number; fuzzy: number; known: number }
  weakIds: string[]
  done: boolean
}

const MAX_RESUME_ITEMS = 50

function stringList(value: unknown, limit: number): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is string => typeof item === 'string' && item.length > 0)
    .slice(0, limit)
}

function safeCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.round(value)
    : 0
}

export function parseEnglishPayload(raw: string | undefined): EnglishResumePayload | null {
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return null
    const value = parsed as Record<string, unknown>
    const mode = value.mode === 'flow' ? 'flow' : value.mode === 'type' ? 'type' : null
    if (!mode) return null
    const itemIds = stringList(value.itemIds, MAX_RESUME_ITEMS)
    if (itemIds.length === 0) return null
    const counts =
      typeof value.counts === 'object' && value.counts !== null
        ? (value.counts as Record<string, unknown>)
        : {}
    return {
      mode,
      scope: typeof value.scope === 'string' ? value.scope : 'pack:basic',
      itemIds,
      currentItemId:
        typeof value.currentItemId === 'string' ? value.currentItemId : null,
      completedIds: stringList(value.completedIds, MAX_RESUME_ITEMS),
      keystrokes: safeCount(value.keystrokes),
      errors: safeCount(value.errors),
      counts: {
        unknown: safeCount(counts.unknown),
        fuzzy: safeCount(counts.fuzzy),
        known: safeCount(counts.known),
      },
      weakIds: stringList(value.weakIds, MAX_RESUME_ITEMS),
      done: value.done === true,
    }
  } catch {
    return null
  }
}

export function serializeEnglishPayload(payload: EnglishResumePayload): string {
  return JSON.stringify({
    ...payload,
    itemIds: payload.itemIds.slice(0, MAX_RESUME_ITEMS),
    completedIds: payload.completedIds.slice(0, MAX_RESUME_ITEMS),
    weakIds: payload.weakIds.slice(0, MAX_RESUME_ITEMS),
  })
}

export type FootprintModule = 'note' | 'concept' | 'mistake' | 'english'

/** 当日的一条真实活动：来自本轮记录的学习事件，或现有记录的最后活动时间 */
export interface FootprintEntry {
  module: FootprintModule
  entityId: string
  at: number
  origin: 'event' | 'record'
}

export interface FootprintDay {
  key: string
  /** 当日真实活动条目数（按实体去重） */
  total: number
  by: Record<FootprintModule, number>
  /** 当日去重后的条目，按发生时间排序 */
  entries: FootprintEntry[]
}

export interface FootprintResult {
  days: FootprintDay[]
  totals: Record<FootprintModule, number>
  /** 最早的真实学习事件时间；没有事件时为 null */
  eventsSince: number | null
  hasHistory: boolean
}

export function localDateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function emptyCounts(): Record<FootprintModule, number> {
  return { note: 0, concept: 0, mistake: 0, english: 0 }
}

/**
 * 足迹聚合：把「本轮起的学习事件」与「现有记录的最后活动时间」
 * 按日期 + 实体去重，避免同一动作被两边重复计数。
 */
export function buildFootprint(
  input: {
    events: LearningEvent[]
    notes: Note[]
    concepts: Concept[]
    mistakes: Mistake[]
    englishRecords: EnRecord[]
    today?: Date
    length?: number
  },
): FootprintResult {
  const length = input.length ?? 28
  const today = input.today ?? new Date()
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  start.setDate(start.getDate() - (length - 1))

  const entriesByDay = new Map<string, Map<string, FootprintEntry>>()
  const touch = (
    dateKey: string,
    module: FootprintModule,
    entityId: string,
    at: number,
    origin: FootprintEntry['origin'],
  ) => {
    const entries = entriesByDay.get(dateKey) ?? new Map<string, FootprintEntry>()
    const token = `${module}:${entityId}`
    if (entries.has(token)) return
    entries.set(token, { module, entityId, at, origin })
    entriesByDay.set(dateKey, entries)
  }

  const eventModule = (event: LearningEvent): FootprintModule | null => {
    switch (event.type) {
      case 'note_opened':
      case 'note_edited':
        return 'note'
      case 'concept_reviewed':
        return 'concept'
      case 'mistake_created':
        return 'mistake'
      case 'session':
        return 'english'
      default:
        return null
    }
  }

  let eventsSince: number | null = null
  input.events.forEach((event) => {
    if (eventsSince === null || event.createdAt < eventsSince) {
      eventsSince = event.createdAt
    }
    const module = eventModule(event)
    if (!module) return
    const entity =
      event.entityId ??
      `${module}:${String(event.payload?.mode ?? event.type)}`
    touch(
      localDateKey(new Date(event.createdAt)),
      module,
      entity,
      event.createdAt,
      'event',
    )
  })

  const sampleNoteIds = new Set(
    input.notes.filter((note) => note.source === 'sample').map((note) => note.id),
  )

  input.notes.forEach((note) => {
    // 内置示例不是用户学习行为，不进入足迹
    if (note.source === 'sample' || note.id.startsWith('sample-')) return
    touch(
      localDateKey(new Date(note.updatedAt)),
      'note',
      note.id,
      note.updatedAt,
      'record',
    )
  })
  input.concepts.forEach((concept) => {
    if (concept.id.startsWith('sample-')) return
    const onlySampleSources =
      concept.noteIds.length > 0 &&
      concept.noteIds.every((noteId) => sampleNoteIds.has(noteId))
    if (onlySampleSources) return
    touch(
      localDateKey(new Date(concept.createdAt)),
      'concept',
      concept.id,
      concept.createdAt,
      'record',
    )
    if (concept.updatedAt !== concept.createdAt) {
      touch(
        localDateKey(new Date(concept.updatedAt)),
        'concept',
        concept.id,
        concept.updatedAt,
        'record',
      )
    }
  })
  input.mistakes.forEach((mistake) => {
    if (mistake.id.startsWith('sample-')) return
    touch(
      localDateKey(new Date(mistake.createdAt)),
      'mistake',
      mistake.id,
      mistake.createdAt,
      'record',
    )
  })
  input.englishRecords.forEach((record) => {
    if (!record.lastStudiedAt) return
    touch(
      localDateKey(new Date(record.lastStudiedAt)),
      'english',
      record.itemId,
      record.lastStudiedAt,
      'record',
    )
  })

  const days: FootprintDay[] = []
  const totals = emptyCounts()
  for (let offset = 0; offset < length; offset += 1) {
    const date = new Date(start)
    date.setDate(start.getDate() + offset)
    const key = localDateKey(date)
    const entries = [...(entriesByDay.get(key)?.values() ?? [])].sort(
      (a, b) => a.at - b.at,
    )
    const by = emptyCounts()
    entries.forEach((entry) => {
      by[entry.module] += 1
      totals[entry.module] += 1
    })
    days.push({
      key,
      total: entries.length,
      by,
      entries,
    })
  }

  return {
    days,
    totals,
    eventsSince,
    hasHistory: days.some((day) => day.total > 0),
  }
}
