/**
 * 公共知识图鉴运行时
 * ------------------
 * - 首屏只加载 taxonomy 与轻量索引（publicIndex.generated.ts）；
 * - 展开学科或打开概念时，才按门类动态导入 subjects/*，并缓存已加载内容；
 * - 加载失败时抛出真实错误，由界面显示可重试的提示。
 */

import {
  PUBLIC_CONCEPT_INDEX,
  PUBLIC_INDEX_META,
  type PublicConceptIndexEntry,
} from './publicIndex.generated'
import {
  CATEGORY_SUBJECTS,
  KNOWLEDGE_CATEGORIES,
  SUBJECT_BY_NAME,
  SUBJECT_TO_CATEGORY,
  type CategoryId,
  type KnowledgeCategory,
  type KnowledgeSubjectDef,
} from './taxonomy'
import type { KnowledgeConcept, SubjectContent } from './types'

export type { PublicConceptIndexEntry }
export { PUBLIC_CONCEPT_INDEX, PUBLIC_INDEX_META }

const LOADERS: Record<CategoryId, () => Promise<{ CONTENT: SubjectContent[] }>> = {
  science: () => import('./subjects/science'),
  engineering: () => import('./subjects/engineering'),
  economics: () => import('./subjects/economics'),
  management: () => import('./subjects/management'),
  law: () => import('./subjects/law'),
  medicine: () => import('./subjects/medicine'),
  literature: () => import('./subjects/literature'),
  education: () => import('./subjects/education'),
  history: () => import('./subjects/history'),
  philosophy: () => import('./subjects/philosophy'),
  agriculture: () => import('./subjects/agriculture'),
  art: () => import('./subjects/art'),
}

export const PUBLIC_INDEX: PublicConceptIndexEntry[] = PUBLIC_CONCEPT_INDEX
export const PUBLIC_META = PUBLIC_INDEX_META
export const PUBLIC_CONCEPT_TOTAL = PUBLIC_CONCEPT_INDEX.length

export const PUBLIC_BY_KEY = new Map<string, PublicConceptIndexEntry>(
  PUBLIC_CONCEPT_INDEX.map((entry) => [entry.k, entry]),
)

export const PUBLIC_INDEX_BY_SUBJECT = new Map<string, PublicConceptIndexEntry[]>()
PUBLIC_CONCEPT_INDEX.forEach((entry) => {
  const list = PUBLIC_INDEX_BY_SUBJECT.get(entry.s)
  if (list) list.push(entry)
  else PUBLIC_INDEX_BY_SUBJECT.set(entry.s, [entry])
})

export interface PublicCategoryGroup {
  category: KnowledgeCategory
  subjects: Array<KnowledgeSubjectDef & { count: number }>
  count: number
}

/** 门类 → 学科 → 概念数量：全部由真实索引计算 */
export const PUBLIC_TREE: PublicCategoryGroup[] = KNOWLEDGE_CATEGORIES.map(
  (category) => {
    const subjects = CATEGORY_SUBJECTS[category.id].map((subject) => ({
      ...subject,
      count: PUBLIC_INDEX_BY_SUBJECT.get(subject.name)?.length ?? 0,
    }))
    return {
      category,
      subjects,
      count: subjects.reduce((sum, subject) => sum + subject.count, 0),
    }
  },
)

export function categoryOfPublicEntry(entry: PublicConceptIndexEntry): CategoryId {
  return (
    (entry.c as CategoryId) ||
    SUBJECT_TO_CATEGORY[entry.s] ||
    'science'
  )
}

export function publicSubjectLabel(subject: string): {
  subject: KnowledgeSubjectDef | null
  category: KnowledgeCategory | null
} {
  const def = SUBJECT_BY_NAME.get(subject) ?? null
  return {
    subject: def,
    category: def
      ? KNOWLEDGE_CATEGORIES.find((item) => item.id === def.category) ?? null
      : null,
  }
}

const subjectCache = new Map<string, KnowledgeConcept[]>()
const conceptCache = new Map<string, KnowledgeConcept>()
const loadingSubjects = new Map<string, Promise<KnowledgeConcept[]>>()

/** 按学科加载完整内容；同一学科只请求一次 */
export async function loadSubjectConcepts(
  subject: string,
): Promise<KnowledgeConcept[]> {
  const cached = subjectCache.get(subject)
  if (cached) return cached
  const loading = loadingSubjects.get(subject)
  if (loading) return loading

  const category = SUBJECT_TO_CATEGORY[subject]
  if (!category) throw new Error(`未登记的学科：${subject}`)

  const promise = LOADERS[category]()
    .then((module) => {
      const group = module.CONTENT.find((item) => item.subject === subject)
      if (!group) throw new Error(`学科内容缺失：${subject}`)
      subjectCache.set(subject, group.concepts)
      group.concepts.forEach((concept) => conceptCache.set(concept.key, concept))
      return group.concepts
    })
    .finally(() => {
      loadingSubjects.delete(subject)
    })

  loadingSubjects.set(subject, promise)
  return promise
}

/** 按 key 加载单个概念的完整内容 */
export async function loadPublicConcept(
  key: string,
): Promise<KnowledgeConcept | null> {
  const cached = conceptCache.get(key)
  if (cached) return cached
  const entry = PUBLIC_BY_KEY.get(key)
  if (!entry) return null
  const concepts = await loadSubjectConcepts(entry.s)
  return concepts.find((concept) => concept.key === key) ?? null
}

export function isSubjectLoaded(subject: string): boolean {
  return subjectCache.has(subject)
}

export interface PublicSearchHit {
  entry: PublicConceptIndexEntry
  field: 'name' | 'alias' | 'english' | 'formula'
}

const normalize = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, '')

/** 轻量索引搜索：中文名、英文名、别名与公式 */
export function searchPublicIndex(
  query: string,
  limit = 12,
): PublicSearchHit[] {
  const needle = normalize(query)
  if (!needle) return []
  const hits: PublicSearchHit[] = []
  for (const entry of PUBLIC_CONCEPT_INDEX) {
    if (normalize(entry.n).includes(needle)) {
      hits.push({ entry, field: 'name' })
    } else if (entry.a.some((alias) => normalize(alias).includes(needle))) {
      hits.push({ entry, field: 'alias' })
    } else if (normalize(entry.e).includes(needle)) {
      hits.push({ entry, field: 'english' })
    } else if (entry.f && normalize(entry.f).includes(needle)) {
      hits.push({ entry, field: 'formula' })
    }
    if (hits.length >= limit) break
  }
  return hits
}

/** 所有已登记学科（含旧七学科）的展示信息 */
export function subjectDef(name: string): KnowledgeSubjectDef | null {
  return SUBJECT_BY_NAME.get(name) ?? null
}
