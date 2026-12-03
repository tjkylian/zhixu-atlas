import type {
  EnCategory,
  EnDifficulty,
  EnItem,
  EnKind,
} from '../../types/english'

/** 内容包分组：考试 / 专业 / 实用 */
export type EnPackGroup = 'exam' | 'major' | 'practical'

export interface EnPackMeta {
  id: string
  group: EnPackGroup
  category: EnCategory
  title: string
  subtitle: string
  description: string
  /** 该内容包的整体难度 */
  difficulty: EnDifficulty
  /** 收录词条数（含跨包共享词条，由内容校验脚本生成） */
  words: number
  /** 收录句子数（由内容校验脚本生成） */
  sentences: number
  /** 来源说明 */
  origin: string
  /** 许可说明 */
  license: string
  /** 按需加载该内容包源码 */
  load: () => Promise<PackSource>
}

export interface PackSource {
  WORDS_RAW?: string
  SENTENCES_RAW?: string
  /** 句库格式：legacy 为 3 列（句子 / 翻译 / 场景） */
  SENTENCE_FORMAT?: 'legacy' | 'v2'
}

export interface EnPack extends EnPackMeta {
  /** 兼容旧代码：category 与 pack id 相同的访问方式 */
  category: EnCategory
}

export const PACK_ISSUES: string[] = []

export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

/** FNV-1a 短哈希：为句子提供与内容绑定的稳定身份后缀 */
function shortHash(text: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(36)
}

/** 旧版句子 id：只取前 6 个单词，前缀相同的不同句子会冲突 */
export function legacySentenceId(text: string): string {
  return `en:s:${slugify(text.split(/\s+/).slice(0, 6).join(' '))}`
}

/** 新句子 id：完整文本的 slug + 全句哈希，稳定且唯一 */
export function sentenceId(text: string): string {
  return `en:s:${slugify(text)}-${shortHash(text.trim())}`
}

/** 记录旧 id → 新 id 的候选集合，供旧数据迁移判定是否唯一 */
export const LEGACY_SENTENCE_IDS = new Map<string, Set<string>>()

/** 只有旧 id 恰好对应一条内容时才允许自动迁移，歧义记录保持原样 */
export function buildLegacyIdMap(): Map<string, string> {
  const map = new Map<string, string>()
  LEGACY_SENTENCE_IDS.forEach((candidates, legacy) => {
    if (candidates.size === 1) {
      const [only] = candidates
      map.set(legacy, only)
    }
  })
  return map
}

function splitCells(line: string): string[] {
  if (line.includes('\t')) return line.split('\t')
  // 新增内容使用「 | 」分隔，避免制表符在编辑与生成过程中被吞掉
  if (line.includes(' | ')) return line.split(' | ')
  return line.split(/\s{2,}/)
}

function parseDifficulty(value: string, fallback: EnDifficulty): EnDifficulty {
  const text = value.trim().toLowerCase()
  if (text === '1' || text === 'basic' || text === '入门') return 1
  if (text === '2' || text === 'intermediate' || text === '进阶') return 2
  if (text === '3' || text === 'advanced' || text === '高阶') return 3
  return fallback
}

function parseTags(value: string): string[] {
  return value
    .split(/[;,/]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
}

export function parseWordRows(
  raw: string,
  meta: {
    id: string
    category: EnCategory
    difficulty: EnDifficulty
    origin: string
    license: string
    label: string
  },
): EnItem[] {
  const items: EnItem[] = []
  raw.split(/\r?\n/).forEach((line, index) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const cells = splitCells(trimmed).map((cell) => cell.trim())
    if (cells.length < 4) {
      PACK_ISSUES.push(`${meta.label} 第 ${index + 1} 行字段不足 4 列`)
      return
    }
    const [
      term,
      phonetic,
      pos,
      meaning,
      collocations,
      example,
      exampleZh,
      difficulty,
      tags,
    ] = cells
    // 兼容分片文件保留的表头行；真正的单词 "word" 有音标与释义，不能误删
    const headerCells = [term, phonetic, pos, meaning]
      .map((cell) => cell.toLowerCase())
    const isHeader =
      ['term', 'word', '单词'].includes(headerCells[0]) &&
      (['phonetic', '音标', 'pronunciation'].includes(headerCells[1]) ||
        ['pos', '词性'].includes(headerCells[2]) ||
        ['meaning', '释义'].includes(headerCells[3]))
    if (isHeader) return
    if (!term || !meaning) {
      PACK_ISSUES.push(`${meta.label} 第 ${index + 1} 行缺少词条或释义`)
      return
    }
    const slug = slugify(term)
    if (!slug) {
      PACK_ISSUES.push(`${meta.label} 第 ${index + 1} 行无法生成稳定 ID`)
      return
    }
    items.push({
      id: `en:w:${slug}`,
      term,
      kind: 'word',
      category: meta.category,
      source: 'builtin',
      packId: meta.id,
      packs: [meta.id],
      phonetic: phonetic || undefined,
      pos: pos || undefined,
      meaning,
      collocations: collocations
        ? collocations.split(/;\s*/).map((value) => value.trim()).filter(Boolean)
        : undefined,
      example: example || undefined,
      exampleZh: exampleZh || undefined,
      difficulty: parseDifficulty(difficulty ?? '', meta.difficulty),
      tags: tags ? parseTags(tags) : undefined,
      origin: meta.origin,
      license: meta.license,
    })
  })
  return items
}

export function parseSentenceRows(
  raw: string,
  meta: {
    id: string
    category: EnCategory
    difficulty: EnDifficulty
    origin: string
    license: string
    label: string
    format: 'legacy' | 'v2'
  },
): EnItem[] {
  const items: EnItem[] = []
  raw.split(/\r?\n/).forEach((line, index) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const cells = splitCells(trimmed).map((cell) => cell.trim())
    if (cells.length < 2) {
      PACK_ISSUES.push(`${meta.label} 第 ${index + 1} 行字段不足 2 列`)
      return
    }
    const [text, meaning, scenario, difficulty, keywords, source] = cells
    if (
      ['sentence', '句子'].includes(text.toLowerCase()) &&
      ['translation', '翻译', 'meaning', '释义'].includes(
        meaning.toLowerCase(),
      )
    ) {
      return
    }
    if (!text || !meaning) {
      PACK_ISSUES.push(`${meta.label} 第 ${index + 1} 行缺少句子或翻译`)
      return
    }
    const id = sentenceId(text)
    if (!slugify(text)) {
      PACK_ISSUES.push(`${meta.label} 第 ${index + 1} 行无法生成稳定 ID`)
      return
    }
    const legacy = legacySentenceId(text)
    const candidates = LEGACY_SENTENCE_IDS.get(legacy) ?? new Set<string>()
    candidates.add(id)
    LEGACY_SENTENCE_IDS.set(legacy, candidates)
    const wordCount = text.split(/\s+/).length
    const kind: EnKind = wordCount <= 3 ? 'phrase' : 'sentence'
    const tags = scenario ? parseTags(scenario) : []
    if (keywords) tags.push(...parseTags(keywords))

    items.push({
      id,
      term: text,
      kind,
      category: meta.category,
      source: 'builtin',
      packId: meta.id,
      packs: [meta.id],
      meaning,
      difficulty: parseDifficulty(difficulty ?? '', meta.difficulty),
      tags: tags.length > 0 ? tags : undefined,
      origin: source || meta.origin,
      license: meta.license,
    })
  })
  return items
}

/** 全局共享索引：同一词条只保留一个基础条目，跨包标签合并 */
const globalByTerm = new Map<string, EnItem>()
const packItems = new Map<string, EnItem[]>()
const loaded = new Set<string>()

export function getLoadedPack(packId: string): EnItem[] | undefined {
  return packItems.get(packId)
}

function mergeDuplicate(existing: EnItem, incoming: EnItem): void {
  if (!existing.packs) existing.packs = existing.packId ? [existing.packId] : []
  if (incoming.packId && !existing.packs.includes(incoming.packId)) {
    existing.packs.push(incoming.packId)
  }
  // 专业语境下的独立义项单独保留，不覆盖基础释义
  if (incoming.meaning && incoming.meaning !== existing.meaning) {
    const senses = existing.senses ?? []
    if (
      incoming.packId &&
      !senses.some((sense) => sense.packId === incoming.packId)
    ) {
      senses.push({
        packId: incoming.packId,
        meaning: incoming.meaning,
        example: incoming.example,
        exampleZh: incoming.exampleZh,
      })
      existing.senses = senses
    }
  }
  if (!existing.example && incoming.example) {
    existing.example = incoming.example
    existing.exampleZh = incoming.exampleZh
  }
}

function register(packId: string, parsed: EnItem[]): EnItem[] {
  const list: EnItem[] = []
  const seenInPack = new Set<string>()
  parsed.forEach((item) => {
    const key = item.term.trim().toLocaleLowerCase()
    if (!key || seenInPack.has(key)) return
    seenInPack.add(key)
    const existing = globalByTerm.get(key)
    if (existing) {
      mergeDuplicate(existing, item)
      list.push(existing)
      return
    }
    globalByTerm.set(key, item)
    list.push(item)
  })
  packItems.set(packId, list)
  return list
}

export { register, loaded }
