/**
 * 每日知识一瞥：按本地日期稳定选择一条已验证的知识概念。
 *
 * 不使用随机数、不依赖网络；同一天刷新页面得到同一条，
 * 用户点「换一个」时按跨学科交错的固定顺序探索下一条。
 *
 * 推荐池覆盖全部内置知识（旧七学科 353 条 + 公共图鉴 803 条），
 * 不要求概念必须带动态模型；轻量索引没有摘要时只展示名称与学科，
 * 不为了推荐而提前加载全部知识详情。
 */

import {
  KNOWLEDGE_BASE,
  type KnowledgeConcept,
} from '../data/knowledge'
import { PUBLIC_CONCEPT_INDEX } from '../data/knowledge/public'
import { categoryOfSubject } from '../data/knowledge/taxonomy'
import { MODEL_META } from '../models/catalog'

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** FNV-1a：同一字符串得到稳定整数 */
export function hashString(value: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

const LEGACY_DAILY_POOL: KnowledgeConcept[] = [...KNOWLEDGE_BASE]

const PUBLIC_DAILY_POOL: KnowledgeConcept[] = PUBLIC_CONCEPT_INDEX.map((entry) => ({
  key: entry.k,
  name: entry.n,
  english: entry.e,
  aliases: entry.a,
  subject: entry.s,
  category: entry.c as KnowledgeConcept['category'],
  definition: entry.p,
  formula: entry.f || undefined,
  sourceName: '内置知识图鉴',
  sourceUrl: '',
  modelId: (entry.m || undefined) as KnowledgeConcept['modelId'],
}))

/** 按队列轮流取一条，保证相邻条目来自不同学科 */
function interleave<T>(lists: T[][]): T[] {
  const result: T[] = []
  const max = lists.reduce((length, list) => Math.max(length, list.length), 0)
  for (let index = 0; index < max; index += 1) {
    for (const list of lists) {
      if (index < list.length) result.push(list[index])
    }
  }
  return result
}

/**
 * 构建跨学科推荐池：
 * 1. 先按「门类 → 学科」分组；
 * 2. 同一门类内按学科轮流交错；
 * 3. 门类之间再轮流交错。
 *
 * 这样相邻的每日知识来自不同学科，避免长期集中在数学与工程。
 */
function buildDailyPool(): KnowledgeConcept[] {
  const byCategory = new Map<string, Map<string, KnowledgeConcept[]>>()

  const push = (category: string, concept: KnowledgeConcept) => {
    let subjects = byCategory.get(category)
    if (!subjects) {
      subjects = new Map()
      byCategory.set(category, subjects)
    }
    const list = subjects.get(concept.subject) ?? []
    list.push(concept)
    subjects.set(concept.subject, list)
  }

  for (const concept of LEGACY_DAILY_POOL) {
    // 旧七学科把未归类写成字符串 'none'，需要回到真实学科门类
    const category =
      concept.category && (concept.category as string) !== 'none'
        ? concept.category
        : categoryOfSubject(concept.subject) ?? 'other'
    push(category, concept)
  }
  for (const concept of PUBLIC_DAILY_POOL) {
    push(concept.category ?? categoryOfSubject(concept.subject) ?? 'other', concept)
  }

  const categoryLists = [...byCategory.values()].map((subjects) =>
    interleave([...subjects.values()]),
  )
  return interleave(categoryLists)
}

export const DAILY_POOL: KnowledgeConcept[] = buildDailyPool()

export interface DailyPick {
  concept: KnowledgeConcept
  /** 动态模型标题；没有模型时为空 */
  modelTitle: string | null
  /** 在推荐池中的位置，仅用于内部「换一个」状态，不展示为完成度 */
  order: number
  total: number
}

export function pickDailyConcept(
  dateKey: string,
  offset = 0,
  pool: KnowledgeConcept[] = DAILY_POOL,
): DailyPick {
  const total = pool.length
  const base = hashString(dateKey) % total
  const index = (base + offset) % total
  const concept = pool[index]
  const modelTitle = concept.modelId
    ? MODEL_META[concept.modelId as keyof typeof MODEL_META]?.title ?? null
    : null
  return {
    concept,
    modelTitle,
    order: index + 1,
    total,
  }
}

/** 距离下一个本地零点还有多少毫秒，用于跨天自动换一条 */
export function msUntilNextLocalMidnight(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return Math.max(1000, next.getTime() - now.getTime())
}
