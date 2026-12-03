/**
 * 内置知识库合并入口（第一轮七学科，保留原有内容与行为）
 * ----------------------------------------------------
 * 全学科扩展内容在 subjects/ 目录按门类分片，由 public.ts 按需加载；
 * 本文件继续负责原有 353 条条目的检索、按学科统计与术语反查。
 */

import type { KnowledgeConcept, KnowledgeSubject } from './types'
import { CALCULUS_CONCEPTS } from './calculus'
import { LINEAR_ALGEBRA_CONCEPTS } from './linearAlgebra'
import { PROBABILITY_CONCEPTS } from './probability'
import { CIRCUIT_CONCEPTS } from './circuits'
import { AUTOMATION_CONCEPTS } from './automation'
import { PHYSICS_CONCEPTS } from './physics'
import { PYTHON_CONCEPTS } from './python'

export type { KnowledgeConcept, KnowledgeSubject }
export { LEGACY_SUBJECTS } from './types'
export {
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_SUBJECTS,
  KNOWLEDGE_SUBJECT_DEFS,
  CATEGORY_SUBJECTS,
  SUBJECT_TO_CATEGORY,
  categoryOfSubject,
  categoryName,
} from './taxonomy'
export type { CategoryId, KnowledgeCategory, KnowledgeSubjectDef } from './taxonomy'

export function normalizeTerm(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[（）()【】[\]·,，。;；:：'"“”‘’]/g, '')
}

function dedupe(list: KnowledgeConcept[]): KnowledgeConcept[] {
  const byKey = new Set<string>()
  const byName = new Set<string>()
  const result: KnowledgeConcept[] = []
  for (const concept of list) {
    if (!concept.key || byKey.has(concept.key)) continue
    const nameKey = normalizeTerm(concept.name)
    if (!concept.name.trim() || byName.has(nameKey)) continue
    byKey.add(concept.key)
    byName.add(nameKey)
    result.push(concept)
  }
  return result
}

export const KNOWLEDGE_BASE: KnowledgeConcept[] = dedupe([
  ...CALCULUS_CONCEPTS,
  ...LINEAR_ALGEBRA_CONCEPTS,
  ...PROBABILITY_CONCEPTS,
  ...CIRCUIT_CONCEPTS,
  ...AUTOMATION_CONCEPTS,
  ...PHYSICS_CONCEPTS,
  ...PYTHON_CONCEPTS,
])

export const KNOWLEDGE_BY_KEY = new Map<string, KnowledgeConcept>(
  KNOWLEDGE_BASE.map((concept) => [concept.key, concept]),
)

/**
 * 名称/别名 → 概念。
 * 跨学科同名术语（如「资本」「结构」「市场」）不强行归属：
 * 只有全库唯一时才登记反查，避免把别的学科概念张冠李戴。
 */
export const KNOWLEDGE_BY_TERM = new Map<string, KnowledgeConcept>()
{
  const buckets = new Map<string, KnowledgeConcept[]>()
  const add = (term: string, concept: KnowledgeConcept) => {
    const key = normalizeTerm(term)
    if (!key) return
    const list = buckets.get(key)
    if (list) {
      if (!list.includes(concept)) list.push(concept)
    } else {
      buckets.set(key, [concept])
    }
  }
  KNOWLEDGE_BASE.forEach((concept) => {
    add(concept.name, concept)
    concept.aliases?.forEach((alias) => add(alias, concept))
  })
  buckets.forEach((list, key) => {
    if (list.length === 1) KNOWLEDGE_BY_TERM.set(key, list[0])
  })
}

export function findKnowledgeConcept(term: string): KnowledgeConcept | null {
  return KNOWLEDGE_BY_TERM.get(normalizeTerm(term)) ?? null
}

/** 跨学科同名时返回全部候选，供调用方让用户主动选择 */
export function findKnowledgeConcepts(term: string): KnowledgeConcept[] {
  const key = normalizeTerm(term)
  if (!key) return []
  return KNOWLEDGE_BASE.filter(
    (concept) =>
      normalizeTerm(concept.name) === key ||
      concept.aliases?.some((alias) => normalizeTerm(alias) === key),
  )
}

export function knowledgeConceptsBySubject(): Array<{
  subject: KnowledgeSubject
  concepts: KnowledgeConcept[]
}> {
  const order: KnowledgeSubject[] = [
    '高等数学',
    '线性代数',
    '概率论与数理统计',
    '电工电子与电路基础',
    '电气自动化',
    '大学物理',
    '计算机与Python基础',
  ]
  return order.map((subject) => ({
    subject,
    concepts: KNOWLEDGE_BASE.filter((concept) => concept.subject === subject),
  }))
}

export interface KnowledgeSearchHit {
  concept: KnowledgeConcept
  /** 命中的字段，用于结果说明 */
  field: 'name' | 'alias' | 'english'
}

export function searchKnowledgeBase(
  query: string,
  limit = 12,
): KnowledgeSearchHit[] {
  const normalized = normalizeTerm(query)
  if (!normalized) return []
  const hits: KnowledgeSearchHit[] = []
  for (const concept of KNOWLEDGE_BASE) {
    const name = normalizeTerm(concept.name)
    const english = normalizeTerm(concept.english)
    if (name.includes(normalized)) {
      hits.push({ concept, field: 'name' })
    } else if (
      concept.aliases?.some((alias) => normalizeTerm(alias).includes(normalized))
    ) {
      hits.push({ concept, field: 'alias' })
    } else if (english.includes(normalized)) {
      hits.push({ concept, field: 'english' })
    }
    if (hits.length >= limit) break
  }
  return hits
}

/** 每条内置概念的模型映射数量（用于验收统计） */
export function countModelMappings(): number {
  return KNOWLEDGE_BASE.filter((concept) => Boolean(concept.modelId)).length
}
