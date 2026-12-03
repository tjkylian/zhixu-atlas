import type { EnItem, EnKindFilter, EnRecord } from '../../types/english'
import { PACK_BY_ID } from '../../data/english/registry'
import { isDue, isWeak } from './review'

/**
 * 会话范围：all / due / weak / custom / pack:<id>
 * 首页的当前词库就是 pack:<id>，进入 TYPE / FLOW 时直接复用。
 */
export type EnScope = string

export const SESSION_SIZES = [10, 20, 50] as const

export function scopeLabel(scope: EnScope): string {
  if (scope === 'all') return '全部内置内容'
  if (scope === 'due') return '今日待复习'
  if (scope === 'weak') return '薄弱词汇'
  if (scope === 'custom') return '我的内容'
  if (scope.startsWith('pack:')) {
    return PACK_BY_ID.get(scope.slice(5))?.title ?? '内容库'
  }
  return '内容库'
}

/** 合并内置与用户内容；重复词条保留内置版本，避免同一内容出现两次 */
export function mergeWithUser(builtin: EnItem[], userItems: EnItem[]): EnItem[] {
  const seen = new Set(builtin.map((item) => item.term.trim().toLocaleLowerCase()))
  const merged = [...builtin]
  userItems.forEach((item) => {
    const key = item.term.trim().toLocaleLowerCase()
    if (!key || seen.has(key)) return
    seen.add(key)
    merged.push(item)
  })
  return merged
}

export function recordMap(records: EnRecord[]): Map<string, EnRecord> {
  return new Map(records.map((record) => [record.itemId, record]))
}

export function itemBelongsToPack(item: EnItem, packId: string): boolean {
  if (item.packs && item.packs.length > 0) return item.packs.includes(packId)
  return item.packId === packId || item.category === packId
}

export function filterByScope(
  items: EnItem[],
  records: Map<string, EnRecord>,
  scope: EnScope,
  now: number,
  kind: EnKindFilter = 'all',
): EnItem[] {
  let pool: EnItem[]
  if (scope === 'due') {
    pool = items
      .filter((item) => isDue(records.get(item.id), now))
      .sort(
        (a, b) =>
          (records.get(a.id)?.dueAt ?? 0) - (records.get(b.id)?.dueAt ?? 0),
      )
  } else if (scope === 'weak') {
    pool = items.filter((item) => isWeak(records.get(item.id)))
  } else if (scope === 'custom') {
    pool = items.filter((item) => item.source === 'user')
  } else if (scope.startsWith('pack:')) {
    const packId = scope.slice(5)
    pool = items.filter((item) => itemBelongsToPack(item, packId))
  } else {
    pool = items
  }

  if (kind !== 'all') pool = pool.filter((item) => item.kind === kind)
  return pool
}

/** 学习顺序：未学过 → 待复习 → 已排期，之后按词条排序，保证可复现 */
function learningOrder(
  records: Map<string, EnRecord>,
  now: number,
): (a: EnItem, b: EnItem) => number {
  const rank = (item: EnItem) => {
    const record = records.get(item.id)
    if (!record || record.lastStudiedAt === null) return 0
    if (isDue(record, now)) return 1
    return 2
  }
  return (a, b) => {
    const rankA = rank(a)
    const rankB = rank(b)
    if (rankA !== rankB) return rankA - rankB
    const dueA = records.get(a.id)?.dueAt ?? 0
    const dueB = records.get(b.id)?.dueAt ?? 0
    if (dueA !== dueB) return dueA - dueB
    return a.term.localeCompare(b.term)
  }
}

export function buildQueue(
  items: EnItem[],
  records: EnRecord[] | Map<string, EnRecord>,
  scope: EnScope,
  size: number,
  now = Date.now(),
  kind: EnKindFilter = 'all',
): EnItem[] {
  const map = records instanceof Map ? records : recordMap(records)
  const pool = filterByScope(items, map, scope, now, kind).sort(
    learningOrder(map, now),
  )
  return pool.slice(0, Math.max(1, size))
}

/** 从待复习直接进入任意模式的入口数据；没有到期内容时返回空数组 */
export function dueQueue(
  items: EnItem[],
  records: EnRecord[],
  size: number,
  now = Date.now(),
): EnItem[] {
  return buildQueue(items, records, 'due', size, now)
}
