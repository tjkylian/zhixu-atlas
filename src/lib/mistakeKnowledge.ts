import type {
  Concept,
  MistakeKnowledgeRef,
  MistakeKnowledgeSource,
} from '../types/models'
import {
  findGlossaryEntry,
  findGlossaryEntryByName,
  glossaryNeedles,
} from './glossary'
import { PUBLIC_CONCEPT_INDEX } from '../data/knowledge/public'
import { matchPlate, type PlateId } from './knowledgePlates'

/**
 * 错题知识识别
 * -------------
 * 只依据真实出现的术语与可复现的公式特征建立关联：
 * 1) 术语：复用 glossary 的标准名、别名与用户已有概念；
 * 2) 公式：独立规则库，匹配前先规范化 LaTeX / 文本表达式，并检查适用条件；
 * 3) 解析：解析中出现的知识标记为 analysis，与题目直接涉及的内容区分；
 * 4) 推荐：仅来自词库条目已有的 related 关系，明确标注为推荐，不伪装成结论。
 *
 * 识别不到时返回空数组，由界面如实说明，绝不编造关联。
 */

export interface RecognizeMistakeInput {
  title?: string
  question: string
  wrongAnswer?: string
  answer?: string
  analysis?: string
  reason?: string
  courseTitle?: string | null
  concepts?: Concept[]
}

/** 去掉 LaTeX 命令与空白，保留可判断的数学结构 */
export function compactMath(value: string): string {
  return value
    .replace(/\\left|\\right/gi, '')
    .replace(
      /\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,
      (_all, numerator: string, denominator: string) =>
        `(${numerator})/(${denominator})`,
    )
    .replace(/\\[a-zA-Z]+/g, (command) => command.slice(1).toLowerCase())
    .replace(/[{}\s]/g, '')
    .replace(/->|—>/g, '→')
    .toLowerCase()
}

function hasZeroLimit(compact: string): boolean {
  return (
    /(?:x|n|t|h|θ|δx)(?:→|->)0(?![\d.])/.test(compact) ||
    /(?:x|n|t|h|θ|δx)(?:趋于|趋近于|趋向于|逼近)0/.test(compact)
  )
}

interface FormulaRule {
  key: string
  name: string
  plateId?: PlateId
  reason: string
  test: (compact: string) => boolean
}

export const MISTAKE_FORMULA_RULES: FormulaRule[] = [
  {
    key: 'important-limit',
    name: '重要极限',
    reason: '公式特征：x→0 时的 sin(kx)/x 或 (1−cos x)/x 型极限',
    test: (text) =>
      hasZeroLimit(text) &&
      (/sin\(?[^/)]{0,12}x\)?\/\(?[^/)]{0,12}x/.test(text) ||
        /1-cos[^/]{0,16}\/[^/]{0,16}/.test(text) ||
        /sin[^/]{0,10}\/x/.test(text)),
  },
  {
    key: 'important-limit',
    name: '重要极限',
    reason: '公式特征：x→0 时的 (1+x)^(1/x) 型极限',
    test: (text) =>
      hasZeroLimit(text) &&
      (/1\+[^/]{0,16}\^\(?1\//.test(text) || /1\+[^/]{0,16}\^1\//.test(text)),
  },
  {
    key: 'equivalent-infinitesimal',
    name: '等价无穷小',
    reason: '公式特征：x→0 时 sin x ~ x / ln(1+x) ~ x 等等价替换',
    test: (text) =>
      (text.includes('等价无穷小') ||
        (text.includes('~') &&
          /(sin|tan|ln|1-cos|e\^|x)/.test(text))) &&
      hasZeroLimit(text),
  },
  {
    key: 'composite-derivative',
    name: '复合函数求导',
    plateId: 'derivative',
    reason: '公式特征：链式法则或复合函数求导',
    test: (text) =>
      /复合函数|链式法则|chainrule/.test(text) ||
      (/d\/dx/.test(text) && /(sin|cos|ln|e\^|\([^)]*\))\^?/.test(text)),
  },
  {
    key: 'derivative',
    name: '导数',
    plateId: 'derivative',
    reason: '公式特征：d/dx、f′(x) 或求导表达',
    test: (text) =>
      /d\/dx|dy\/dx|f′\(|f'\(/.test(text) ||
      /求导|可导|导数|微分/.test(text),
  },
  {
    key: 'partial-derivative',
    name: '偏导数',
    plateId: 'partial',
    reason: '公式特征：出现 ∂ 偏导记号',
    test: (text) => /偏导|∂/.test(text),
  },
  {
    key: 'integral',
    name: '积分',
    plateId: 'integral',
    reason: '公式特征：积分号 ∫ 或积分表达',
    test: (text) => /积分|∫/.test(text),
  },
  {
    key: 'eigenvector',
    name: '特征向量',
    plateId: 'eigen',
    reason: '公式特征：特征值 / 特征向量 / Av=λv',
    test: (text) =>
      /特征值|特征向量|特征空间|eigen/.test(text) ||
      (/λ/.test(text) && /矩阵|av=λv/.test(text)),
  },
  {
    key: 'conditional-probability',
    name: '条件概率',
    plateId: 'bayes',
    reason: '公式特征：P(A|B) 条件概率表达',
    test: (text) =>
      /条件概率|贝叶斯|p\([a-z]\|[a-z]\)|p\([^)]{1,12}\|[^)]{1,12}\)/.test(text),
  },
  {
    key: 'ohms-law',
    name: '欧姆定律',
    reason: '公式特征：U=IR / I=U/R / R=U/I',
    test: (text) =>
      /欧姆定律|u=ir|i=u\/r|r=u\/i|u\/r=i/.test(text),
  },
  {
    key: 'kirchhoff-laws',
    name: '基尔霍夫定律',
    plateId: 'kcl',
    reason: '公式特征：KCL/KVL 或 ΣI=0、ΣU=0',
    test: (text) =>
      /基尔霍夫|kcl|kvl|∑i=0|σi=0|∑u=0|σu=0|∑i|∑u/.test(text),
  },
  {
    key: 'thevenin-theorem',
    name: '戴维南定理',
    plateId: 'thevenin',
    reason: '公式特征：戴维南等效 / 开路电压与等效电阻',
    test: (text) =>
      /戴维南|戴维宁|thevenin/.test(text) ||
      (/开路电压/.test(text) && /等效电阻|rth/.test(text)),
  },
  {
    key: 'capacitance',
    name: '电容',
    reason: '公式特征：C=Q/U 或 i=C·du/dt',
    test: (text) => /电容|c=q\/u|q=cu|i=c.*du\/dt|w=.*cu/.test(text),
  },
  {
    key: 'inductance',
    name: '电感',
    reason: '公式特征：u=L·di/dt 或 W=½LI²',
    test: (text) =>
      /电感|u=l.*di\/dt|w=.*li|w=.*l.*i/.test(text),
  },
]

function latinHit(text: string, needle: string): boolean {
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // 前面不能是反斜杠：\int 是 LaTeX 命令，不是 Python 的 int
  return new RegExp(`(^|[^a-z0-9\\\\])${escaped}($|[^a-z0-9])`, 'i').test(text)
}

interface PrimaryMatch {
  key: string
  name: string
  plateId?: PlateId
  reason: string
  source: MistakeKnowledgeSource
  order: number
}

/**
 * 明确、无歧义的跨学科术语白名单。
 * 只有全库唯一同名（或只是别名）时才自动识别；跨学科同名词不在此列。
 */
const CURATED_PUBLIC_TERMS = (() => {
  const names = [
    '供给与需求的均衡',
    '需求价格弹性',
    '生产可能性边界',
    '会计恒等式',
    '借贷记账法',
    '盈亏平衡分析',
    'PDCA循环',
    '三段论',
    '真值表',
    '充分条件',
    '必要条件',
    '历史分期',
    '叙事视角',
    '排比',
    '食物链',
    '碳循环',
    '逻辑斯谛增长',
    '遗忘曲线',
    '工作记忆',
    '经典条件反射',
    '布鲁姆教育目标分类',
    '原子结构',
    '离子键',
    '共价键',
    '有丝分裂',
    '碱基互补配对',
  ]
  const result = [] as typeof PUBLIC_CONCEPT_INDEX
  for (const name of names) {
    const hits = PUBLIC_CONCEPT_INDEX.filter(
      (entry) => entry.n === name || entry.a.includes(name),
    )
    if (hits.length === 1) result.push(hits[0])
  }
  return result
})()

function collectFromScope(
  scopeText: string,
  source: MistakeKnowledgeSource,
  courseTitle: string | null | undefined,
  orderStart: number,
  out: Map<string, PrimaryMatch>,
): number {
  const lower = scopeText.toLocaleLowerCase()
  if (!lower.trim()) return orderStart
  let order = orderStart

  for (const needle of glossaryNeedles()) {
    const hit = needle.latin
      ? latinHit(scopeText, needle.needle)
      : lower.includes(needle.needle)
    if (!hit) continue
    const entry = findGlossaryEntry(needle.key)
    if (!entry) continue
    const existing = out.get(entry.key)
    if (existing) {
      // 题目直接涉及优先于解析；同名不重复
      if (existing.source === 'analysis' && source === 'question') {
        existing.source = 'question'
        existing.reason = '术语命中'
      }
      continue
    }
    out.set(entry.key, {
      key: entry.key,
      name: entry.name,
      plateId: matchPlate(entry.name, courseTitle ?? undefined) ?? undefined,
      reason: '术语命中',
      source,
      order: order++,
    })
  }

  // 跨学科公共知识：只收录全库唯一、含义明确的术语，
  // 「资本」「结构」「细胞」等跨学科同名词不自动归属，留给用户主动选择。
  for (const entry of CURATED_PUBLIC_TERMS) {
    if (!lower.includes(entry.n.toLocaleLowerCase())) continue
    const key = `kb-${entry.k}`
    if (out.has(key)) continue
    out.set(key, {
      key,
      name: entry.n,
      reason: `公共知识：${entry.s}`,
      source,
      order: order++,
    })
  }

  const compact = compactMath(scopeText)
  for (const rule of MISTAKE_FORMULA_RULES) {
    if (!rule.test(compact)) continue
    const existing = out.get(rule.key)
    if (existing) {
      if (existing.source === 'analysis' && source === 'question') {
        existing.source = 'question'
      }
      if (rule.plateId && !existing.plateId) existing.plateId = rule.plateId
      continue
    }
    out.set(rule.key, {
      key: rule.key,
      name: rule.name,
      plateId: rule.plateId,
      reason: rule.reason,
      source,
      order: order++,
    })
  }

  return order
}

/** 主识别：术语 + 公式特征 + 用户概念 */
export function recognizeMistakeKnowledge(
  input: RecognizeMistakeInput,
): MistakeKnowledgeRef[] {
  const questionScope = [
    input.title ?? '',
    input.question,
    input.wrongAnswer ?? '',
    input.answer ?? '',
  ]
    .filter(Boolean)
    .join('\n')
  const analysisScope = [input.analysis ?? '', input.reason ?? '']
    .filter(Boolean)
    .join('\n')

  const primary = new Map<string, PrimaryMatch>()
  let order = collectFromScope(
    questionScope,
    'question',
    input.courseTitle,
    0,
    primary,
  )
  order = collectFromScope(
    analysisScope,
    'analysis',
    input.courseTitle,
    order,
    primary,
  )

  // 明确的 LaTeX 命令映射：\int 是积分，不是 Python 的 int
  const latexScope = `${questionScope}\n${analysisScope}`
  const latexRules: Array<{ pattern: RegExp; key: string; reason: string }> = [
    { pattern: /\\int(?![a-zA-Z])/, key: 'integral', reason: 'LaTeX 命令：积分' },
    {
      pattern: /\\partial(?![a-zA-Z])/,
      key: 'partial-derivative',
      reason: 'LaTeX 命令：偏导数',
    },
  ]
  for (const latex of latexRules) {
    if (!latex.pattern.test(latexScope)) continue
    const rule = MISTAKE_FORMULA_RULES.find((item) => item.key === latex.key)
    if (!rule || primary.has(rule.key)) continue
    primary.set(rule.key, {
      key: rule.key,
      name: rule.name,
      plateId: rule.plateId,
      reason: latex.reason,
      source: 'question',
      order: order++,
    })
  }

  const questionLower = questionScope.toLocaleLowerCase()
  const analysisLower = analysisScope.toLocaleLowerCase()
  for (const concept of input.concepts ?? []) {
    const name = concept.name.trim()
    if (name.length < 2) continue
    const needle = name.toLocaleLowerCase()
    const inQuestion = questionLower.includes(needle)
    const inAnalysis = analysisLower.includes(needle)
    if (!inQuestion && !inAnalysis) continue
    const key = `concept:${concept.id}`
    if (primary.has(key)) continue
    primary.set(key, {
      key,
      name,
      plateId: matchPlate(name, input.courseTitle ?? undefined) ?? undefined,
      reason: '已有概念',
      source: inQuestion ? 'question' : 'analysis',
      order: order++,
    })
  }

  const ordered = [...primary.values()].sort((a, b) => a.order - b.order)
  const results: MistakeKnowledgeRef[] = ordered.map((item) => ({
    key: item.key,
    name: item.name,
    source: item.source,
    plateId: item.plateId,
    reason: item.reason,
  }))

  // 推荐层：仅从词库条目已有的 related 关系派生，明确标注为推荐
  const names = new Set(results.map((item) => item.name))
  let recommended = 0
  for (const item of ordered) {
    if (recommended >= 3) break
    const entry = findGlossaryEntry(item.key)
    for (const relatedName of entry?.related ?? []) {
      if (recommended >= 3) break
      if (names.has(relatedName)) continue
      const related = findGlossaryEntryByName(relatedName)
      if (!related) continue
      names.add(related.name)
      results.push({
        key: related.key,
        name: related.name,
        source: 'recommended',
        plateId:
          matchPlate(related.name, input.courseTitle ?? undefined) ?? undefined,
        reason: `由「${item.name}」的相关知识推荐`,
      })
      recommended += 1
    }
  }

  return results
}

/** 供界面分组展示：题目直接涉及 / 解析使用 / 系统推荐 */
export function groupKnowledge(refs: MistakeKnowledgeRef[]) {
  return {
    question: refs.filter((item) => item.source === 'question'),
    analysis: refs.filter((item) => item.source === 'analysis'),
    recommended: refs.filter((item) => item.source === 'recommended'),
  }
}
