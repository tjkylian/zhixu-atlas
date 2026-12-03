import type { EnItem } from '../../types/english'
import { EN_PACKS, PACK_BY_ID } from './registry'
import {
  PACK_ISSUES,
  getLoadedPack,
  parseSentenceRows,
  parseWordRows,
  register,
} from './packCore'

export interface SearchHit {
  term: string
  packIds: string[]
}

const inflight = new Map<string, Promise<EnItem[]>>()

/** 按需加载一个内容包；同一包并发请求只解析一次 */
export function loadPack(packId: string): Promise<EnItem[]> {
  const cached = getLoadedPack(packId)
  if (cached) return Promise.resolve(cached)
  const pending = inflight.get(packId)
  if (pending) return pending
  const meta = PACK_BY_ID.get(packId)
  if (!meta) return Promise.resolve([])

  const task = (async () => {
    const mod = await meta.load()
    const base = {
      id: meta.id,
      category: meta.category,
      difficulty: meta.difficulty,
      origin: meta.origin,
      license: meta.license,
      label: meta.title,
    }
    const parsed: EnItem[] = []
    if (mod.WORDS_RAW) parsed.push(...parseWordRows(mod.WORDS_RAW, base))
    if (mod.SENTENCES_RAW) {
      parsed.push(
        ...parseSentenceRows(mod.SENTENCES_RAW, {
          ...base,
          format: mod.SENTENCE_FORMAT ?? 'v2',
        }),
      )
    }
    return register(packId, parsed)
  })().finally(() => {
    inflight.delete(packId)
  })

  inflight.set(packId, task)
  return task
}

/** 顺序加载多个内容包，保持注册顺序稳定 */
export async function loadPacks(packIds: string[]): Promise<EnItem[]> {
  const output: EnItem[] = []
  const seen = new Set<string>()
  for (const id of packIds) {
    const items = await loadPack(id)
    items.forEach((item) => {
      if (seen.has(item.id)) return
      seen.add(item.id)
      output.push(item)
    })
  }
  return output
}

/** 全部内置内容：仅在测试或显式「全部内容」场景调用，不用于首页 */
export function loadAllPacks(): Promise<EnItem[]> {
  return loadPacks(EN_PACKS.map((pack) => pack.id))
}

export function getIssues(): string[] {
  return PACK_ISSUES
}

interface IndexEntry {
  term: string
  packId: string
  lower: string
}

let indexPromise: Promise<IndexEntry[]> | null = null

async function loadSearchIndex(): Promise<IndexEntry[]> {
  if (!indexPromise) {
    indexPromise = import('./generated/searchIndex').then(({ SEARCH_INDEX }) => {
      const entries: IndexEntry[] = []
      Object.entries(SEARCH_INDEX).forEach(([packId, terms]) => {
        terms.split('|').forEach((term) => {
          const text = term.trim()
          if (!text) return
          entries.push({ term: text, packId, lower: text.toLocaleLowerCase() })
        })
      })
      return entries
    })
  }
  return indexPromise
}

/** 关键词搜索：使用构建期生成的轻量索引，命中后再按需加载对应内容包 */
export async function searchBuiltin(query: string, limit = 60): Promise<SearchHit[]> {
  const needle = query.trim().toLocaleLowerCase()
  if (!needle) return []
  const entries = await loadSearchIndex()
  const matches = entries.filter((entry) => entry.lower.includes(needle))
  matches.sort((a, b) => {
    const aStart = a.lower.startsWith(needle) ? 0 : 1
    const bStart = b.lower.startsWith(needle) ? 0 : 1
    if (aStart !== bStart) return aStart - bStart
    return a.lower.localeCompare(b.lower)
  })
  const hits = new Map<string, SearchHit>()
  for (const match of matches) {
    const hit = hits.get(match.term) ?? { term: match.term, packIds: [] }
    if (!hit.packIds.includes(match.packId)) hit.packIds.push(match.packId)
    hits.set(match.term, hit)
    if (hits.size >= limit) break
  }
  return Array.from(hits.values())
}
