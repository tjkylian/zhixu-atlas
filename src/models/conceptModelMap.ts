/**
 * 概念 → 动态模型的显式映射。
 *
 * 只接受可核对的匹配依据：
 * 1. 内置知识条目自带的稳定 concept key 与显式 modelId；
 * 2. 同一条目的已登记别名（仍限定学科）；
 * 3. 少量经过人工确认的同义术语（同样限定学科）。
 *
 * 不使用字符串包含、编辑距离或任何模糊匹配。找不到唯一、
 * 同学科的显式映射时不展示模型，宁可留白也不张冠李戴。
 */

import { KNOWLEDGE_BASE, normalizeTerm } from '../data/knowledge'
import { MODEL_META } from './catalog'
import type { ModelId } from './types'

interface ModelBinding {
  term: string
  subject: string
  modelId: ModelId
  source: 'builtin' | 'alias' | 'curated'
}

/** 词库中的旧学科名归一到内置知识库的学科名 */
export function canonicalSubject(subject?: string | null): string {
  const value = (subject ?? '').trim()
  switch (value) {
    case '电工电子':
    case '电路基础':
      return '电工电子与电路基础'
    case '概率论':
      return '概率论与数理统计'
    case 'Python':
      return '计算机与Python基础'
    default:
      return value
  }
}

function isModelId(value: string): value is ModelId {
  return value in MODEL_META
}

const BINDINGS: ModelBinding[] = []

function register(
  term: string,
  subject: string,
  modelId: string,
  source: ModelBinding['source'],
) {
  const cleanTerm = term.trim()
  const cleanSubject = canonicalSubject(subject)
  if (!cleanTerm || !cleanSubject || !isModelId(modelId)) return
  BINDINGS.push({
    term: normalizeTerm(cleanTerm),
    subject: cleanSubject,
    modelId,
    source,
  })
}

for (const concept of KNOWLEDGE_BASE) {
  if (!concept.modelId) continue
  register(concept.name, concept.subject, concept.modelId, 'builtin')
  concept.aliases?.forEach((alias) =>
    register(alias, concept.subject, concept.modelId as string, 'alias'),
  )
}

/**
 * 人工确认的同义术语：仅处理内置库中没有同名条目、
 * 但语义可以一一对应的旧词库称呼。每条都必须限定学科。
 */
const CURATED_ALIASES: Array<{
  subject: string
  names: string[]
  modelId: ModelId
}> = [
  { subject: '高等数学', names: ['极限'], modelId: 'calc-limit' },
  { subject: '高等数学', names: ['切线'], modelId: 'calc-tangent' },
  { subject: '高等数学', names: ['麦克劳林展开'], modelId: 'calc-taylor' },
  { subject: '线性代数', names: ['特征值'], modelId: 'la-eigen' },
  { subject: '线性代数', names: ['特征向量'], modelId: 'la-eigen' },
  { subject: '概率论与数理统计', names: ['最小二乘'], modelId: 'prob-least-squares' },
  { subject: '电工电子与电路基础', names: ['并联电阻'], modelId: 'cir-series-parallel' },
  { subject: '电工电子与电路基础', names: ['串联电阻'], modelId: 'cir-series-parallel' },
  { subject: '电气自动化', names: ['PID控制'], modelId: 'auto-pid' },
  { subject: '大学物理', names: ['波'], modelId: 'phy-wave' },
  { subject: '计算机与Python基础', names: ['循环'], modelId: 'py-loop' },
  { subject: '计算机与Python基础', names: ['排序'], modelId: 'py-sorting' },
]

for (const entry of CURATED_ALIASES) {
  entry.names.forEach((name) =>
    register(name, entry.subject, entry.modelId, 'curated'),
  )
}

export interface ConceptModelQuery {
  /** 概念名称（个人概念或词库条目） */
  name: string
  subject?: string | null
  /** 内置知识中显式声明的模型 id */
  declaredModelId?: string | null
}

/**
 * 解析概念对应的动态模型。返回 null 表示本轮不展示模型。
 */
export function resolveConceptModel({
  name,
  subject,
  declaredModelId,
}: ConceptModelQuery): ModelId | null {
  const canonical = canonicalSubject(subject)

  // 1. 显式声明优先，但学科必须与模型学科一致
  if (declaredModelId && isModelId(declaredModelId)) {
    const meta = MODEL_META[declaredModelId]
    if (!canonical || canonical === meta.family) return declaredModelId
    return null
  }

  // 2. 精确名称 / 已验证别名，限定同一学科
  if (!canonical) return null
  const term = normalizeTerm(name)
  if (!term) return null
  const matches = BINDINGS.filter(
    (binding) => binding.term === term && binding.subject === canonical,
  )
  const ids = new Set(matches.map((binding) => binding.modelId))
  return ids.size === 1 ? [...ids][0] : null
}

/** 供自动化校验读取的映射表快照 */
export const CONCEPT_MODEL_BINDINGS: ReadonlyArray<ModelBinding> =
  BINDINGS.slice()
