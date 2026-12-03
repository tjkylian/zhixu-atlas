import type { Concept, Note } from '../types/models'
import {
  HIGHLIGHT_MAX_LENGTH,
  HIGHLIGHT_MIN_LENGTH,
  normalizeConceptName,
} from './concepts'

/**
 * 跨笔记知识发现
 * -----------------
 * 只使用已确认概念 + 笔记纯文本，在本地做可解释的匹配：
 * 当前正文出现过哪些概念，哪些旧笔记也出现过同样的概念。
 * 不推断「前置知识」「因果关系」等无法证明的语义。
 */

export interface ConnectionExcerpt {
  before: string
  hit: string
  after: string
}

export interface NoteConnection {
  note: Note
  /** 当前笔记与此旧笔记共同出现过的概念 */
  concepts: Array<{ id: string; name: string }>
  excerpt: ConnectionExcerpt
  /** 可核对的匹配依据，例如「你在《函数的极限》中也记录过「极限」」 */
  reason: string
  strongestConcept: { id: string; name: string }
  score: number
}

export interface ConceptOccurrence {
  note: Note
  count: number
  excerpt: ConnectionExcerpt
}

export interface TextConceptMatch {
  concept: Concept
  count: number
  firstIndex: number
}

interface PreparedConcept {
  concept: Concept
  needle: string
  latin: boolean
}

const LATIN_NAME = /^[A-Za-z][A-Za-z0-9 +#._-]*$/
const WORD_CHAR = /[A-Za-z0-9_]/

/** 单篇笔记最多展示 3 条联系，避免变成又一个知识管理列表 */
const MAX_CONNECTIONS = 3
/** 出现在一半以上笔记里的概念区分度太低，不作为推荐依据 */
const COMMON_SHARE = 0.5
const COMMON_MIN_NOTES = 4
/** 摘录在命中概念前后各保留的字数 */
const EXCERPT_RADIUS = 46

function isWordChar(char: string | undefined): boolean {
  return Boolean(char) && WORD_CHAR.test(char as string)
}

function prepareConcepts(concepts: Concept[]): PreparedConcept[] {
  const seen = new Set<string>()
  const prepared: PreparedConcept[] = []

  concepts.forEach((concept) => {
    const name = normalizeConceptName(concept.name)
    if (name.length < HIGHLIGHT_MIN_LENGTH || name.length > HIGHLIGHT_MAX_LENGTH) {
      return
    }
    const needle = name.toLocaleLowerCase()
    if (seen.has(needle)) return
    seen.add(needle)
    prepared.push({
      concept,
      needle,
      latin: LATIN_NAME.test(name),
    })
  })

  // 长概念优先，避免「极限」抢在「函数极限」之前
  return prepared.sort((a, b) => b.needle.length - a.needle.length)
}

/** 英文术语要求单词边界，和正文标记规则保持一致 */
function findBoundedIndex(
  text: string,
  lower: string,
  prepared: PreparedConcept,
  from = 0,
): number {
  let index = lower.indexOf(prepared.needle, from)
  while (index !== -1) {
    const end = index + prepared.needle.length
    const bounded =
      !prepared.latin ||
      (!isWordChar(text[index - 1]) && !isWordChar(text[end]))
    if (bounded) return index
    index = lower.indexOf(prepared.needle, index + 1)
  }
  return -1
}

/**
 * 在文本中找出所有已确认概念，返回每个概念的出现次数与首次位置。
 * 重叠的匹配保留更长的概念名称，与正文中的高亮行为一致。
 */
export function matchConceptsInText(
  text: string,
  concepts: Concept[],
): TextConceptMatch[] {
  if (!text) return []
  const prepared = prepareConcepts(concepts)
  if (prepared.length === 0) return []

  const matches: Array<{
    from: number
    to: number
    item: PreparedConcept
  }> = []

  const lower = text.toLocaleLowerCase()
  prepared.forEach((item) => {
    let index = findBoundedIndex(text, lower, item)
    while (index !== -1) {
      matches.push({ from: index, to: index + item.needle.length, item })
      index = findBoundedIndex(text, lower, item, index + 1)
    }
  })

  matches.sort((a, b) => a.from - b.from || b.to - a.to)

  const found = new Map<string, TextConceptMatch>()
  let coveredTo = -1
  matches.forEach((match) => {
    if (match.from < coveredTo) return
    coveredTo = match.to
    const existing = found.get(match.item.concept.id)
    if (existing) {
      existing.count += 1
      return
    }
    found.set(match.item.concept.id, {
      concept: match.item.concept,
      count: 1,
      firstIndex: match.from,
    })
  })

  return Array.from(found.values())
}

/** 同一个概念出现多次时，优先选信息量更高的一行做摘录 */
function findExcerptAnchor(text: string, conceptName: string, fallback: number): number {
  const name = normalizeConceptName(conceptName)
  const needle = name.toLocaleLowerCase()
  const lower = text.toLocaleLowerCase()
  const latin = LATIN_NAME.test(name)
  let index = lower.indexOf(needle)
  let bestIndex = -1
  let bestScore = -1

  while (index !== -1) {
    const end = index + needle.length
    const bounded =
      !latin || (!isWordChar(text[index - 1]) && !isWordChar(text[end]))
    if (bounded) {
      const lineStart = text.lastIndexOf('\n', index) + 1
      const lineEndRaw = text.indexOf('\n', index)
      const lineEnd = lineEndRaw === -1 ? text.length : lineEndRaw
      const line = text.slice(lineStart, lineEnd).trim()
      let score = Math.min(line.length, 120)
      // 代码片段通常很短，作为摘录的可读性较低
      if (line.length < 36 && /[=;{}()[\]]/.test(line)) score -= 45
      if (score > bestScore) {
        bestScore = score
        bestIndex = index
      }
    }
    index = lower.indexOf(needle, index + 1)
  }

  return bestIndex === -1 ? fallback : bestIndex
}

/** 截取概念所在的一行文本，前后各保留少量上下文 */
export function buildExcerpt(
  text: string,
  conceptName: string,
  index: number,
): ConnectionExcerpt {
  const name = normalizeConceptName(conceptName)
  const safeIndex = Math.max(0, Math.min(index, Math.max(0, text.length - 1)))
  const lineStart = text.lastIndexOf('\n', safeIndex) + 1
  const lineEndRaw = text.indexOf('\n', safeIndex)
  const lineEnd = lineEndRaw === -1 ? text.length : lineEndRaw
  const line = text.slice(lineStart, lineEnd).replace(/\s+/g, ' ').trim()

  if (!line) return { before: '', hit: '', after: '' }

  const latin = LATIN_NAME.test(name)
  const lower = line.toLocaleLowerCase()
  const needle = name.toLocaleLowerCase()
  let hitIndex = lower.indexOf(needle)
  while (hitIndex !== -1) {
    const end = hitIndex + needle.length
    if (!latin || (!isWordChar(line[hitIndex - 1]) && !isWordChar(line[end]))) {
      break
    }
    hitIndex = lower.indexOf(needle, hitIndex + 1)
  }
  if (hitIndex === -1) {
    return { before: line.slice(0, 90), hit: '', after: line.length > 90 ? '…' : '' }
  }

  const start = Math.max(0, hitIndex - EXCERPT_RADIUS)
  const end = Math.min(line.length, hitIndex + needle.length + EXCERPT_RADIUS + 24)
  const prefix = start > 0 ? '…' : ''
  const suffix = end < line.length ? '…' : ''

  return {
    before: `${prefix}${line.slice(start, hitIndex)}`,
    hit: line.slice(hitIndex, hitIndex + needle.length),
    after: `${line.slice(hitIndex + needle.length, end)}${suffix}`,
  }
}

interface FindConnectionsInput {
  currentNoteId: string
  currentText: string
  concepts: Concept[]
  notes: Note[]
  limit?: number
}

/**
 * 找出与当前笔记最相关的 1～3 篇旧笔记。
 * 评分依据：共同概念的数量、概念区分度（越少笔记出现越独特）、概念在旧笔记中的出现次数。
 * 只有「数据」这类高频概念时不推荐。
 */
export function findNoteConnections({
  currentNoteId,
  currentText,
  concepts,
  notes,
  limit = MAX_CONNECTIONS,
}: FindConnectionsInput): NoteConnection[] {
  const currentMatches = matchConceptsInText(currentText, concepts)
  if (currentMatches.length === 0) return []

  const others = notes.filter(
    (note) => note.id !== currentNoteId && note.text.trim().length >= 12,
  )
  if (others.length === 0) return []

  const total = others.length + 1
  const matchesByNote = new Map<string, Map<string, TextConceptMatch>>()
  const documentFrequency = new Map<string, number>()
  currentMatches.forEach((match) => documentFrequency.set(match.concept.id, 1))

  others.forEach((note) => {
    const map = new Map<string, TextConceptMatch>()
    matchConceptsInText(note.text, concepts).forEach((match) => {
      map.set(match.concept.id, match)
      documentFrequency.set(
        match.concept.id,
        (documentFrequency.get(match.concept.id) ?? 1) + 1,
      )
    })
    matchesByNote.set(note.id, map)
  })

  // 高频通用概念不参与推荐，避免「都出现过数据」这类无价值联系
  const useful = currentMatches.filter((match) => {
    const df = documentFrequency.get(match.concept.id) ?? 1
    return !(df >= COMMON_MIN_NOTES && df / total >= COMMON_SHARE)
  })
  if (useful.length === 0) return []

  const scored: NoteConnection[] = []

  others.forEach((note) => {
    const map = matchesByNote.get(note.id)
    if (!map) return

    const matched = useful
      .filter((match) => map.has(match.concept.id))
      .map((match) => {
        const df = documentFrequency.get(match.concept.id) ?? 1
        const idf = Math.log((total + 1) / (df + 0.5)) + 0.5
        const count = map.get(match.concept.id)?.count ?? 1
        return { match, idf, hitCount: Math.min(count, 3) }
      })
      .sort((a, b) => b.idf * b.hitCount - a.idf * a.hitCount)

    if (matched.length === 0) return

    const strongest = matched[0]
    // 只有一个概念、且该概念在多数笔记中都出现时不推荐；笔记很少时放宽
    if (matched.length === 1 && total > 3 && strongest.idf < 0.9) return

    const score =
      matched.reduce(
        (sum, item) => sum + item.idf * (1 + item.hitCount * 0.12),
        0,
      ) +
      0.55 * (matched.length - 1)

    const firstIndex = map.get(strongest.match.concept.id)?.firstIndex ?? -1
    const excerpt =
      firstIndex >= 0
        ? buildExcerpt(
            note.text,
            strongest.match.concept.name,
            findExcerptAnchor(
              note.text,
              strongest.match.concept.name,
              firstIndex,
            ),
          )
        : { before: '', hit: '', after: '' }

    const title = note.title.trim() || '未命名笔记'
    scored.push({
      note,
      concepts: matched.map((item) => ({
        id: item.match.concept.id,
        name: item.match.concept.name,
      })),
      excerpt,
      reason: `你在《${title}》中也记录过「${strongest.match.concept.name}」`,
      strongestConcept: {
        id: strongest.match.concept.id,
        name: strongest.match.concept.name,
      },
      score,
    })
  })

  return scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.note.updatedAt - a.note.updatedAt ||
        a.note.title.localeCompare(b.note.title),
    )
    .slice(0, limit)
}

/** 某个概念出现过的其他笔记，附带可核对的摘录 */
export function findConceptOccurrences(
  concept: Concept,
  notes: Note[],
  excludeNoteId?: string,
): ConceptOccurrence[] {
  return notes
    .filter((note) => note.id !== excludeNoteId && note.text.trim().length > 0)
    .map((note) => {
      const match = matchConceptsInText(note.text, [concept])[0]
      if (!match) return null
      return {
        note,
        count: match.count,
        excerpt: buildExcerpt(
          note.text,
          concept.name,
          findExcerptAnchor(note.text, concept.name, match.firstIndex),
        ),
      }
    })
    .filter((item): item is ConceptOccurrence => Boolean(item))
    .sort((a, b) => b.count - a.count || b.note.updatedAt - a.note.updatedAt)
}
