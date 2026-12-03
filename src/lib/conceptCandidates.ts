import { isSameConceptName, normalizeConceptName } from './concepts'
import type { Concept } from '../types/models'

export interface ConceptCandidate {
  name: string
  count: number
  reason: '中文术语词尾' | '英文术语'
}

/** 高精度术语词尾：候选必须落在这些词尾上，宁可少推荐也不乱推荐 */
const CHINESE_SUFFIXES = [
  '矩阵',
  '向量',
  '函数',
  '极限',
  '导数',
  '微分',
  '积分',
  '梯度',
  '算法',
  '模型',
  '网络',
  '学习',
  '控制',
  '反馈',
  '传感器',
  '系统',
  '定理',
  '定律',
  '方程',
  '变量',
  '概率',
  '分布',
  '下降',
  '上升',
  '回归',
  '分类',
  '训练',
  '推理',
  '优化',
  '收敛',
  '迭代',
  '采样',
  '噪声',
  '权重',
  '偏置',
  '神经元',
  '参数',
  '类型',
  '列表',
  '字典',
  '循环',
  '条件',
  '代数',
  '数学',
  '数据',
  '理论',
  '方法',
  '技术',
  '框架',
  '语言',
  '值',
  '层',
]

/** 含这些虚词或代词的组合不是术语（中/上/下等字可出现在术语里，不列入） */
const STOP_CHARS = new Set(
  '的了是在和与或及等这那我们你他她它个一些每各很都就也还又而但并且被把从对为以于之其此该种样么着呢啊吧吗没不有更最太'.split(
    '',
  ),
)

/** 以这些字开头的组合多是量词或动词短语（如「次矩阵」「维向量」「算梯度」），不作为术语 */
const BAD_START_CHARS = new Set(
  '一二三四五六七八九十百千万第每次个种条组套张维算者其本该此那些多几两半'.split(
    '',
  ),
)

const ENGLISH_STOPWORDS = new Set(
  (
    'the and for with this that from into your you are was were will can not but have has had its our their they them there here what when where which who how why all any each more most some such than then too very just only also over under about after before between during through above below off on in of to is it as at by be or if so we he she his her him us do does did been being both few many much other own same no nor once out up down yes use used using one two new get set let run see say said make made like know take come go want need may might must shall should would could also data code file files type types value values name names line lines true false print def class return import while else elif try except'
  ).split(' '),
)

const LATIN_NAME = /^[A-Za-z][A-Za-z0-9+#._-]*$/

function countOccurrences(text: string, needle: string): number {
  let count = 0
  let index = text.indexOf(needle)
  while (index !== -1) {
    count += 1
    index = text.indexOf(needle, index + 1)
  }
  return count
}

function isConfirmed(name: string, concepts: Concept[]): boolean {
  return concepts.some(
    (concept) =>
      isSameConceptName(concept.name, name) ||
      concept.name.toLocaleLowerCase().includes(name.toLocaleLowerCase()),
  )
}

function collectChineseCandidates(
  text: string,
  concepts: Concept[],
): ConceptCandidate[] {
  const found = new Map<string, ConceptCandidate>()

  for (const suffix of CHINESE_SUFFIXES) {
    let index = text.indexOf(suffix)
    while (index !== -1) {
      let best: string | null = null
      // 从词尾向左扩展，最多 6 个字，遇到虚词立即停止
      for (let extra = 0; extra <= 6; extra += 1) {
        const start = index - extra
        if (start < 0) break
        const character = text[start]
        if (!/[\u4e00-\u9fa5]/.test(character)) break
        if (extra > 0 && STOP_CHARS.has(character)) break
        const candidate = text.slice(start, index + suffix.length)
        if (candidate.length < 3 || candidate.length > 10) continue
        if (BAD_START_CHARS.has([...candidate][0])) continue
        if (countOccurrences(text, candidate) < 2) continue
        if ([...candidate].some((char) => STOP_CHARS.has(char))) continue
        if (isConfirmed(candidate, concepts)) continue
        best = candidate
      }
      if (best) {
        const existing = found.get(best)
        if (existing) {
          existing.count = countOccurrences(text, best)
        } else {
          found.set(best, {
            name: best,
            count: countOccurrences(text, best),
            reason: '中文术语词尾',
          })
        }
      }
      index = text.indexOf(suffix, index + 1)
    }
  }

  return Array.from(found.values())
}

function collectEnglishCandidates(
  text: string,
  concepts: Concept[],
): ConceptCandidate[] {
  const tokens = text.match(/[A-Za-z][A-Za-z0-9+#._-]{1,19}/g) ?? []
  const counts = new Map<string, { display: string; count: number }>()

  tokens.forEach((token) => {
    // 只有出现大写形态的词才视为术语线索，普通英文小写词不作为候选
    if (!/[A-Z]/.test(token)) return
    const lower = token.toLocaleLowerCase()
    if (ENGLISH_STOPWORDS.has(lower)) return
    if (LATIN_NAME.test(token) === false) return
    const entry = counts.get(lower)
    if (entry) {
      entry.count += 1
    } else {
      counts.set(lower, { display: token, count: 1 })
    }
  })

  const candidates: ConceptCandidate[] = []
  counts.forEach(({ display, count }) => {
    if (count < 2) return
    if (isConfirmed(display, concepts)) return
    candidates.push({ name: display, count, reason: '英文术语' })
  })
  return candidates
}

/**
 * 本地规则候选推荐：高精度、可解释，只返回出现至少两次的术语，
 * 不会写入数据库，是否创建由用户点击决定。
 */
export function findConceptCandidates(
  text: string,
  concepts: Concept[],
): ConceptCandidate[] {
  const plain = normalizeConceptName(text.replace(/\s+/g, ' '))
  if (plain.length < 40) return []

  const merged = [
    ...collectChineseCandidates(text, concepts),
    ...collectEnglishCandidates(text, concepts),
  ]

  // 长候选优先，去掉被更长候选完全包含且出现次数不占优的短词
  const sorted = merged.sort(
    (a, b) => b.name.length - a.name.length || b.count - a.count,
  )
  const kept: ConceptCandidate[] = []
  sorted.forEach((candidate) => {
    const covered = kept.some(
      (item) =>
        item.name.includes(candidate.name) && item.count >= candidate.count,
    )
    if (!covered) kept.push(candidate)
  })

  return kept
    .sort((a, b) => b.count - a.count || b.name.length - a.name.length)
    .slice(0, 5)
}
