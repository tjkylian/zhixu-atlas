import { db } from '../db/db'
import type { GlossaryCacheEntry } from '../types/models'

/**
 * 公开百科查询
 * ------------
 * 只把「概念名称」发送给中文维基百科，不携带笔记正文或任何用户数据。
 * 查询结果由调用方写入 IndexedDB 缓存；失败时抛出可直接展示的中文提示。
 */

export interface WikiDefinition {
  title: string
  definition: string
  sourceName: string
  sourceUrl: string
}

export class WikiLookupError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'WikiLookupError'
  }
}

const WIKI_ENDPOINT = 'https://zh.wikipedia.org/w/api.php'
const WIKI_SOURCE_NAME = '中文维基百科'
const REQUEST_TIMEOUT = 8000
const MAX_DEFINITION_LENGTH = 320

/** 压缩百科摘要里的换行与多余空白，超长时在句末截断 */
function tidyExtract(raw: string): string {
  const text = raw.replace(/\s+/g, ' ').trim()
  if (text.length <= MAX_DEFINITION_LENGTH) return text

  const window = text.slice(0, MAX_DEFINITION_LENGTH)
  const lastStop = Math.max(
    window.lastIndexOf('。'),
    window.lastIndexOf('；'),
    window.lastIndexOf('. '),
  )
  const cut = lastStop > 80 ? window.slice(0, lastStop + 1) : window
  return `${cut}…`
}

interface WikiPage {
  title?: string
  extract?: string
  missing?: string
}

export async function fetchWikiDefinition(
  term: string,
): Promise<WikiDefinition> {
  const name = term.trim()
  if (!name) throw new WikiLookupError('没有可查询的概念名称')

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT)

  try {
    const params = new URLSearchParams({
      action: 'query',
      prop: 'extracts',
      exintro: '1',
      explaintext: '1',
      redirects: '1',
      format: 'json',
      origin: '*',
      titles: name,
    })

    let response: Response
    try {
      response = await fetch(`${WIKI_ENDPOINT}?${params.toString()}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      })
    } catch (error) {
      if (controller.signal.aborted) {
        throw new WikiLookupError('公开百科查询超时，请稍后重试')
      }
      throw new WikiLookupError('无法连接公开百科，请检查网络后重试')
    }

    if (!response.ok) {
      throw new WikiLookupError(`公开百科暂时不可用（HTTP ${response.status}）`)
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      throw new WikiLookupError('公开百科返回的内容无法解析，请稍后重试')
    }

    const pages = (payload as { query?: { pages?: Record<string, WikiPage> } })
      .query?.pages
    const page = pages
      ? Object.values(pages).find((item) => !item.missing)
      : undefined
    const extract = typeof page?.extract === 'string' ? page.extract.trim() : ''
    if (!page || !extract) {
      throw new WikiLookupError('公开百科里没有找到这个词条的简明定义')
    }

    const title = page.title?.trim() || name
    return {
      title,
      definition: tidyExtract(extract),
      sourceName: WIKI_SOURCE_NAME,
      sourceUrl: `https://zh.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    }
  } finally {
    window.clearTimeout(timer)
  }
}

/** 读取缓存；缓存表不可用时返回 null，不影响卡片展示 */
export async function readGlossaryCache(
  key: string,
): Promise<GlossaryCacheEntry | null> {
  try {
    return (await db.glossaryCache.get(key)) ?? null
  } catch (error) {
    console.warn('读取概念缓存失败', error)
    return null
  }
}

/** 查询成功后写入缓存；写入失败只记录日志，不阻塞展示 */
export async function writeGlossaryCache(
  entry: GlossaryCacheEntry,
): Promise<boolean> {
  try {
    await db.glossaryCache.put(entry)
    return true
  } catch (error) {
    console.warn('写入概念缓存失败', error)
    return false
  }
}
