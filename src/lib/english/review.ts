import type { EnRecord, Familiarity } from '../../types/english'

/**
 * 轻量间隔复习
 * -----------------
 * 规则公开、可测试，不依赖随机数：
 * - 不认识：10 分钟后复习，难度系数下降
 * - 模糊：1 天后复习
 * - 认识：按当前间隔与难度系数延长，最少 3 天，最多 180 天
 * 认识只代表用户自评，不等于系统判定的「已掌握」。
 */

export const MINUTE_MS = 60_000
export const DAY_MS = 86_400_000

export const MIN_EASE = 1.3
export const MAX_EASE = 3
export const MIN_INTERVAL_DAYS = 3
export const MAX_INTERVAL_DAYS = 180

export function emptyRecord(itemId: string): EnRecord {
  return {
    itemId,
    exposures: 0,
    correctCount: 0,
    wrongCount: 0,
    spellingErrors: 0,
    familiarity: null,
    lastStudiedAt: null,
    lastResult: null,
    dueAt: null,
    intervalDays: 0,
    ease: 2.3,
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** 自评后的下一次复习时间；纯函数，便于测试 */
export function applyRating(
  previous: EnRecord | undefined,
  familiarity: Familiarity,
  now: number,
): EnRecord {
  const record = previous ? { ...previous } : emptyRecord('')
  record.exposures += 1
  record.familiarity = familiarity
  record.lastStudiedAt = now
  record.lastResult = 'rating'

  if (familiarity === 'unknown') {
    record.ease = clamp(record.ease - 0.25, MIN_EASE, MAX_EASE)
    record.intervalDays = 10 / 1440
    record.dueAt = now + 10 * MINUTE_MS
    return record
  }

  if (familiarity === 'fuzzy') {
    record.ease = clamp(record.ease - 0.1, MIN_EASE, MAX_EASE)
    record.intervalDays = 1
    record.dueAt = now + DAY_MS
    return record
  }

  record.ease = clamp(record.ease + 0.15, MIN_EASE, MAX_EASE)
  const base =
    record.intervalDays >= 1
      ? record.intervalDays
      : Math.max(MIN_INTERVAL_DAYS, record.intervalDays * 10)
  record.intervalDays = clamp(
    Math.round(base * record.ease),
    MIN_INTERVAL_DAYS,
    MAX_INTERVAL_DAYS,
  )
  record.dueAt = now + record.intervalDays * DAY_MS
  return record
}

/** 打字练习完成后的记录；拼写错误次数只增不减 */
export function applyTypingResult(
  previous: EnRecord | undefined,
  itemId: string,
  input: { correct: boolean; spellingErrors: number },
  now: number,
): EnRecord {
  const record = previous ? { ...previous, itemId } : emptyRecord(itemId)
  record.exposures += 1
  record.lastStudiedAt = now
  record.spellingErrors += Math.max(0, input.spellingErrors)
  record.lastResult = input.correct ? 'correct' : 'wrong'
  if (input.correct) {
    record.correctCount += 1
  } else {
    record.wrongCount += 1
  }

  if (input.correct) {
    const base = record.intervalDays >= 1 ? record.intervalDays : 1
    record.intervalDays = clamp(
      Math.round(base * 2.2),
      MIN_INTERVAL_DAYS,
      MAX_INTERVAL_DAYS,
    )
    record.dueAt = now + record.intervalDays * DAY_MS
  } else {
    record.ease = clamp(record.ease - 0.15, MIN_EASE, MAX_EASE)
    record.intervalDays = 10 / 1440
    record.dueAt = now + 10 * MINUTE_MS
  }
  return record
}

export function isDue(record: EnRecord | undefined, now: number): boolean {
  return Boolean(record && record.dueAt !== null && record.dueAt <= now)
}

export function isWeak(record: EnRecord | undefined): boolean {
  return Boolean(record && (record.familiarity === 'unknown' || record.familiarity === 'fuzzy'))
}

export function dueCount(records: EnRecord[], now: number): number {
  return records.filter((record) => isDue(record, now)).length
}

export const FAMILIARITY_LABEL: Record<Familiarity, string> = {
  unknown: '不认识',
  fuzzy: '模糊',
  known: '认识',
}

export function formatDue(dueAt: number | null, now: number): string {
  if (dueAt === null) return '未学习'
  const diff = dueAt - now
  if (diff <= 0) return '待复习'
  if (diff < 60 * MINUTE_MS) {
    return `${Math.max(1, Math.round(diff / MINUTE_MS))} 分钟后`
  }
  if (diff < DAY_MS) return `${Math.round(diff / (60 * MINUTE_MS))} 小时后`
  return `${Math.round(diff / DAY_MS)} 天后`
}
