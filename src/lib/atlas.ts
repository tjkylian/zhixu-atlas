/**
 * 图鉴节点：把「用户概念」与「系统内置知识」统一成同一种目录节点。
 *
 * - 内置知识只读，不写入 Dexie，不计入用户笔记与学习成果统计；
 * - 两者的区分只通过 builtIn 标记，目录与阅读区共用同一套渲染逻辑；
 * - 公共图鉴的新学科只先提供轻量索引节点，完整内容按学科懒加载后升级。
 */

import type { Concept } from '../types/models'
import { KNOWLEDGE_BASE, findKnowledgeConcept } from '../data/knowledge'
import type { KnowledgeConcept } from '../data/knowledge/types'
import {
  PUBLIC_BY_KEY,
  PUBLIC_CONCEPT_TOTAL,
  PUBLIC_CONCEPT_INDEX,
  type PublicConceptIndexEntry,
} from '../data/knowledge/public'

export const BUILT_IN_COURSE_PREFIX = 'builtin:'

export interface AtlasNode {
  /** 目录与阅读区的稳定 id：内置为 `kb-<key>`，用户概念沿用概念 id */
  id: string
  name: string
  english: string
  aliases: string[]
  summary: string
  definition: string
  /** 通俗解释 */
  plain?: string
  /** 典型示例 */
  example?: string
  /** 容易混淆的概念 */
  confusions?: string[]
  formula?: string
  conditions?: string
  pitfalls?: string
  sourceName: string
  sourceUrl: string
  modelId?: string
  builtIn: boolean
  /** 学科门类 id（内置知识有值） */
  category?: string
  /** 所属课程或学科的展示名 */
  subject: string
  courseId: string | null
  noteIds: string[]
  updatedAt: number
  /** 用户概念 id；内置知识为 null */
  conceptId: string | null
  /** 内置知识的真实相关概念名 */
  relatedTerms: string[]
  /** 内置知识详情是否已加载（公共图鉴分片按需加载） */
  detailLoaded: boolean
}

export function builtInCourseId(subject: string): string {
  return `${BUILT_IN_COURSE_PREFIX}${subject}`
}

export function isBuiltInCourseId(id: string | null | undefined): boolean {
  return Boolean(id && id.startsWith(BUILT_IN_COURSE_PREFIX))
}

export function builtInNodeId(key: string): string {
  return `kb-${key}`
}

export function isBuiltInNodeId(id: string | null | undefined): boolean {
  return Boolean(id && id.startsWith('kb-'))
}

export function nodeFromKnowledge(concept: KnowledgeConcept): AtlasNode {
  return {
    id: builtInNodeId(concept.key),
    name: concept.name,
    english: concept.english,
    aliases: concept.aliases ?? [],
    summary: concept.definition,
    definition: concept.definition,
    plain: concept.plain,
    example: concept.example,
    confusions: concept.confusions,
    formula: concept.formula,
    conditions: concept.conditions,
    pitfalls: concept.pitfalls,
    sourceName: concept.sourceName,
    sourceUrl: concept.sourceUrl,
    modelId: concept.modelId,
    builtIn: true,
    category: concept.category,
    subject: concept.subject,
    courseId: builtInCourseId(concept.subject),
    noteIds: [],
    updatedAt: 0,
    conceptId: null,
    relatedTerms: concept.related ?? [],
    detailLoaded: true,
  }
}

/** 上一轮的七个学科：完整内容随主包加载 */
export const BUILT_IN_NODES: AtlasNode[] = KNOWLEDGE_BASE.map(nodeFromKnowledge)

export const BUILT_IN_NODE_BY_NAME = new Map<string, AtlasNode>(
  BUILT_IN_NODES.map((node) => [node.name, node]),
)

const LEGACY_NODE_BY_ID = new Map<string, AtlasNode>(
  BUILT_IN_NODES.map((node) => [node.id, node]),
)

/** 公共图鉴的轻量索引节点：只有名称、别名、学科与一句话简述 */
export function publicStubNode(entry: PublicConceptIndexEntry): AtlasNode {
  return {
    id: builtInNodeId(entry.k),
    name: entry.n,
    english: entry.e,
    aliases: entry.a,
    summary: entry.p,
    definition: '',
    plain: entry.p,
    formula: entry.f || undefined,
    sourceName: '',
    sourceUrl: '',
    modelId: entry.m || undefined,
    builtIn: true,
    category: entry.c,
    subject: entry.s,
    courseId: builtInCourseId(entry.s),
    noteIds: [],
    updatedAt: 0,
    conceptId: null,
    relatedTerms: [],
    detailLoaded: false,
  }
}

export const PUBLIC_STUB_NODES: AtlasNode[] = PUBLIC_CONCEPT_INDEX.map(publicStubNode)

/** 全站内置知识总数：旧七学科完整条目 + 公共图鉴索引条目（无重复 key） */
export const BUILT_IN_TOTAL = BUILT_IN_NODES.length + PUBLIC_CONCEPT_TOTAL

/**
 * 按 id 查找内置知识：先查已加载的旧条目，再查公共索引。
 * 返回的节点在公共图鉴场景下可能是未加载详情的索引节点。
 */
export function findBuiltInNode(id: string): AtlasNode | null {
  const legacy = LEGACY_NODE_BY_ID.get(id)
  if (legacy) return legacy
  if (!id.startsWith('kb-')) return null
  const key = id.slice(3)
  const entry = PUBLIC_BY_KEY.get(key)
  return entry ? publicStubNode(entry) : null
}

function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '')
}

/** 按名称或别名查找内置知识：先查旧条目，再查公共图鉴索引 */
export function findBuiltInNodeByName(name: string): AtlasNode | null {
  const needle = normalizeName(name)
  if (!needle) return null
  const legacy = BUILT_IN_NODES.find(
    (node) =>
      normalizeName(node.name) === needle ||
      node.aliases.some((alias) => normalizeName(alias) === needle),
  )
  if (legacy) return legacy
  const hits = PUBLIC_CONCEPT_INDEX.filter(
    (item) =>
      normalizeName(item.n) === needle ||
      item.a.some((alias) => normalizeName(alias) === needle),
  )
  // 跨学科同名时不强行归属：交给搜索让用户主动选择
  return hits.length === 1 ? publicStubNode(hits[0]) : null
}

/** 按动态模型 id 查找一个承载该模型的内置概念 */
export function findBuiltInNodeByModelId(modelId: string): AtlasNode | null {
  const legacy = BUILT_IN_NODES.find((node) => node.modelId === modelId)
  if (legacy) return legacy
  const entry = PUBLIC_CONCEPT_INDEX.find((item) => item.m === modelId)
  return entry ? publicStubNode(entry) : null
}

export function toAtlasNode(concept: Concept, subject: string): AtlasNode {
  return {
    id: concept.id,
    name: concept.name,
    english: '',
    aliases: [],
    summary: concept.summary,
    definition: '',
    sourceName: '',
    sourceUrl: '',
    builtIn: false,
    subject,
    courseId: concept.courseId,
    noteIds: concept.noteIds,
    updatedAt: concept.updatedAt,
    conceptId: concept.id,
    relatedTerms: [],
    detailLoaded: true,
  }
}

/**
 * 内置概念的真实相关概念：按名称反查知识库。
 * 查不到就跳过，不生成虚假关联。
 */
export function builtInRelatedNodes(node: AtlasNode): AtlasNode[] {
  if (!node.builtIn || node.relatedTerms.length === 0) return []
  const result: AtlasNode[] = []
  const seen = new Set<string>([node.id])
  for (const term of node.relatedTerms) {
    const concept = findKnowledgeConcept(term)
    if (!concept) continue
    const id = builtInNodeId(concept.key)
    if (seen.has(id)) continue
    seen.add(id)
    result.push(nodeFromKnowledge(concept))
  }
  return result
}
