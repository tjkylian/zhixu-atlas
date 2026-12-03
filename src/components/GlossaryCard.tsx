import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  findGlossaryEntryByName,
  type GlossaryEntry,
} from '../lib/glossary'
import { formulasForConcept } from '../lib/formulaLibrary'
import { matchPlate } from '../lib/knowledgePlates'
import {
  fetchWikiDefinition,
  readGlossaryCache,
  writeGlossaryCache,
  WikiLookupError,
  type WikiDefinition,
} from '../lib/wiki'
import { IconClose, IconConcept, IconFormula, IconLink } from './icons'
import { PlateFigure } from './PlateFigure'
import { MathFormula, MathText } from './MathText'
import { loadPublicConcept } from '../data/knowledge/public'
import type { KnowledgeConcept } from '../data/knowledge/types'
import { ModelHost } from '../models/ModelHost'
import { resolveConceptModel } from '../models/conceptModelMap'
import { cn } from '../lib/utils'

export interface GlossaryCardData {
  name: string
  definition: string
  formula?: string
  sourceName?: string
  sourceUrl?: string
}

interface GlossaryCardProps {
  entry: GlossaryEntry
  onClose: () => void
  onSelectRelated: (entry: GlossaryEntry) => void
  onInsert: (data: GlossaryCardData) => void
  /** 打开公式库并优先展示该概念相关公式 */
  onOpenFormulas?: (concept: { key: string; name: string }) => void
  /** 点击术语时的屏幕位置，用于把卡片放在当前内容附近 */
  anchor?: { left: number; bottom: number } | null
  /** 其他笔记中出现的同一术语 */
  relatedNotes?: Array<{ id: string; title: string }>
  onJumpToNote?: (noteId: string, term: string) => void
}

type CardStatus = 'local' | 'loading' | 'ready' | 'error'

/**
 * 点击正文术语后的知识卡片。
 * 定义优先取本地词库，其次读 IndexedDB 缓存，最后才查询公开百科。
 * 只有用户点击「插入笔记」才会写入正文。
 */
export function GlossaryCard({
  entry,
  onClose,
  onSelectRelated,
  onInsert,
  onOpenFormulas,
  anchor = null,
  relatedNotes = [],
  onJumpToNote,
}: GlossaryCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window === 'undefined' ? false : window.innerWidth >= 768,
  )
  const [status, setStatus] = useState<CardStatus>(
    entry.definition ? 'local' : 'loading',
  )
  const [wiki, setWiki] = useState<WikiDefinition | null>(null)
  const [fromCache, setFromCache] = useState(false)
  const [error, setError] = useState('')
  const [retryNonce, setRetryNonce] = useState(0)
  /** 公共图鉴条目：按需加载完整定义，绝不回退到外部百科 */
  const [publicConcept, setPublicConcept] = useState<KnowledgeConcept | null>(null)
  /** 卡片实际高度：用于把卡片完整限制在视口内，避免「插入笔记」落到屏幕外 */
  const [cardHeight, setCardHeight] = useState(0)

  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)')
    const sync = () => setIsDesktop(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  // 卡片内容（定义、公式、来源、模型）高度不固定，定位前先量取真实高度
  useLayoutEffect(() => {
    const element = cardRef.current
    if (!element) return
    const measure = () => setCardHeight(element.getBoundingClientRect().height)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [entry.key, isDesktop])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const handlePointer = (event: MouseEvent) => {
      if (!cardRef.current?.contains(event.target as Node)) onClose()
    }
    window.addEventListener('keydown', handleKey)
    document.addEventListener('mousedown', handlePointer)
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.removeEventListener('mousedown', handlePointer)
    }
  }, [onClose])

  useEffect(() => {
    // 公共知识图鉴条目：按需加载本地分片，不发送任何外部请求
    if (!entry.key.startsWith('kb-') || entry.definition) {
      setPublicConcept(null)
      return
    }
    let cancelled = false
    setStatus('loading')
    setError('')
    loadPublicConcept(entry.key.slice(3))
      .then((concept) => {
        if (cancelled) return
        if (!concept) {
          setError('没有找到这条公共知识的完整内容')
          setStatus('error')
          return
        }
        setPublicConcept(concept)
        setStatus('ready')
      })
      .catch(() => {
        if (cancelled) return
        setError('公共知识内容加载失败，请稍后重试')
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [entry.key, entry.definition, retryNonce])

  useEffect(() => {
    // 公共图鉴条目由本地分片提供定义；已知本地词条不发起网络请求
    if (entry.key.startsWith('kb-')) return
    // 本地词库已有定义：不发起任何网络请求
    if (entry.definition) {
      setStatus('local')
      setWiki(null)
      setError('')
      setFromCache(false)
      return
    }

    let cancelled = false
    setStatus('loading')
    setError('')
    setWiki(null)
    setFromCache(false)

    void (async () => {
      const cached = await readGlossaryCache(entry.key)
      if (cancelled) return
      if (cached) {
        setWiki({
          title: cached.title,
          definition: cached.definition,
          sourceName: cached.sourceName,
          sourceUrl: cached.sourceUrl,
        })
        setFromCache(true)
        setStatus('ready')
        return
      }

      try {
        const result = await fetchWikiDefinition(entry.name)
        if (cancelled) return
        setWiki(result)
        setFromCache(false)
        setStatus('ready')
        void writeGlossaryCache({
          key: entry.key,
          name: entry.name,
          title: result.title,
          definition: result.definition,
          sourceName: result.sourceName,
          sourceUrl: result.sourceUrl,
          fetchedAt: Date.now(),
        })
      } catch (lookupError) {
        if (cancelled) return
        setError(
          lookupError instanceof WikiLookupError
            ? lookupError.message
            : '公开百科查询失败，请稍后重试',
        )
        setStatus('error')
      }
    })()

    return () => {
      cancelled = true
    }
  }, [entry.key, entry.name, entry.definition, retryNonce])

  const definition = entry.definition || publicConcept?.definition || wiki?.definition || ''
  const sourceUrl = entry.sourceUrl || publicConcept?.sourceUrl || wiki?.sourceUrl
  const sourceName = entry.sourceName || publicConcept?.sourceName || wiki?.sourceName
  const related = publicConcept?.related ?? entry.related ?? []
  const relatedFormulas = formulasForConcept(entry.key, entry.name)
  const formula = entry.formula || publicConcept?.formula
  const conditions = entry.conditions || publicConcept?.conditions
  const pitfalls = entry.pitfalls || publicConcept?.pitfalls
  // 只有图版注册表中明确匹配时才展示科学图解，不凭空生成
  const plateId = matchPlate(entry.name)
  // 内置知识显式映射优先；其他概念只接受同学科的精确名称/别名
  const modelId = resolveConceptModel({
    name: entry.name,
    subject: entry.subject,
    declaredModelId: entry.modelId,
  })
  const anchoredStyle =
    isDesktop && anchor
      ? {
          left: Math.max(12, Math.min(anchor.left, window.innerWidth - 392)),
          top: Math.max(
            12,
            Math.min(
              anchor.bottom + 10,
              window.innerHeight - (cardHeight || 160) - 12,
            ),
          ),
        }
      : undefined

  function handleInsert() {
    if (!definition) return
    onInsert({
      name: entry.name,
      definition,
      ...(formula ? { formula } : {}),
      ...(sourceName ? { sourceName } : {}),
      ...(sourceUrl ? { sourceUrl } : {}),
    })
  }

  return (
    <div
      ref={cardRef}
      className={cn(
        'fixed z-40',
        isDesktop
          ? anchor
            ? 'w-[376px] atlas-pop'
            : 'md:bottom-6 md:right-6 md:w-[376px]'
          : 'inset-x-4 bottom-4 animate-sheet-in',
      )}
      style={anchoredStyle}
      role="dialog"
      aria-label="知识卡片"
      data-testid="glossary-card"
    >
      <div className="max-h-[72vh] overflow-y-auto rounded-none border-2 border-ink bg-surface p-4 shadow-sheet">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center bg-klein text-paper">
            <IconConcept size={14} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5">
              <span className="label-index">知识卡片</span>
              <span className="rounded-none bg-paper px-1.5 py-px font-mono text-[12px] tracking-[0.08em] text-ink-muted ring-1 ring-inset ring-ink/20">
                {entry.subject}
              </span>
              {entry.builtIn && (
                <span className="border border-ink/25 px-1 font-mono text-[12px] tracking-[0.08em] text-ink-muted">
                  内置
                </span>
              )}
            </p>
            <h2
              className="editorial-title mt-1 break-words text-[21px] leading-snug text-ink"
              data-testid="glossary-title"
            >
              {entry.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭知识卡片"
            title="关闭"
            className="-mr-1 flex h-9 w-9 items-center justify-center text-ink-muted transition-colors hover:bg-ink/10 hover:text-ink"
          >
            <IconClose size={16} />
          </button>
        </div>

        <div className="mt-3 h-px bg-line/70" />

        {status === 'loading' ? (
          <div className="mt-3 rounded-none border border-ink/15 bg-paper/60 px-3 py-2.5">
            <p className="animate-pulse text-[13.5px] text-ink-soft">
              正在查询公开百科…
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
              只发送概念名称，不会上传笔记内容。
            </p>
          </div>
        ) : status === 'error' ? (
          <div className="mt-3 rounded-none border-2 border-vermillion/30 bg-vermillion/[0.06] px-3 py-2.5">
            <p className="text-[13.5px] leading-relaxed text-clay-dark">
              {error}
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
              本地词库暂未收录这个词条的定义，可以稍后重试。
            </p>
            <button
              type="button"
              onClick={() => setRetryNonce((value) => value + 1)}
              className="btn btn-secondary btn-sm mt-2 border-vermillion/50 text-vermillion-dark hover:bg-vermillion/10"
            >
              重试查询
            </button>
          </div>
        ) : (
          <>
            <p
              className="mt-3 text-[16px] leading-[1.75] text-ink-soft"
              data-testid="glossary-definition"
            >
              <MathText text={definition} />
            </p>

            {formula && (
              <div className="mt-3 border-2 border-ink/15 border-l-[3px] border-l-vermillion bg-paper/70 px-3 py-2">
                <p className="text-[12.5px] tracking-[0.04em] text-ink-soft">
                  核心公式
                </p>
                <MathFormula latex={formula} className="mt-1" />
                {conditions && (
                  <p className="mt-1.5 border-t border-ink/10 pt-1.5 text-[13px] leading-relaxed text-ink-muted">
                    适用条件：<MathText text={conditions} />
                  </p>
                )}
              </div>
            )}

            {pitfalls && (
              <div className="mt-3 border-l-[3px] border-l-vermillion bg-vermillion/[0.05] px-3 py-2">
                <p className="text-[12.5px] tracking-[0.04em] text-ink-soft">
                  常见误区
                </p>
                <p className="mt-1 text-[15px] leading-[1.7] text-ink-soft">
                  <MathText text={pitfalls} />
                </p>
              </div>
            )}

            {related.length > 0 && (
              <div className="mt-3">
                <p className="text-[12.5px] tracking-[0.04em] text-ink-soft">
                  相关概念
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {related.map((name) => {
                    const target = findGlossaryEntryByName(name)
                    return target ? (
                      <button
                        key={name}
                        type="button"
                        onClick={() => onSelectRelated(target)}
                        className="min-h-[34px] border border-ink/30 bg-paper/60 px-2.5 py-1 text-[13.5px] text-ink-soft transition-colors hover:border-klein hover:bg-klein-soft/50 hover:text-klein-dark"
                      >
                        {name}
                      </button>
                    ) : (
                      <span
                        key={name}
                        className="min-h-[34px] border border-ink/20 px-2.5 py-1 text-[13.5px] text-ink-muted"
                      >
                        {name}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}

            {sourceUrl && (
              <div className="mt-2.5 flex items-start gap-1.5 border-t-2 border-ink/15 pt-2">
                <span className="mt-px shrink-0 text-ink-muted">
                  <IconLink size={12} />
                </span>
                <div className="min-w-0 flex-1">
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex min-h-[34px] items-center break-all text-[13.5px] leading-relaxed text-klein-dark underline decoration-klein/40 underline-offset-2 hover:decoration-klein"
                  >
                    来源：{sourceName ?? '公开百科'}
                  </a>
                  <p className="mt-0.5 text-[12.5px] text-ink-muted">
                    {fromCache
                      ? '已缓存到本地，断网时仍可查看'
                      : entry.definition
                        ? '定义由本地词库整理，链接可核对'
                        : '来自公开百科摘要'}
                  </p>
                </div>
              </div>
            )}

            {onOpenFormulas && relatedFormulas.length > 0 && (
              <button
                type="button"
                data-testid="glossary-formulas"
                onClick={() =>
                  onOpenFormulas({ key: entry.key, name: entry.name })
                }
                className="btn btn-secondary mt-3 w-full border-klein bg-klein-soft/50 text-klein-dark hover:bg-klein-soft"
              >
                <IconFormula size={15} />
                查看相关公式（{relatedFormulas.length}）
              </button>
            )}
          </>
        )}

        {modelId ? (
          <div className="mt-3">
            <p className="mb-1.5 text-[12.5px] tracking-[0.04em] text-ink-soft">
              动态模型
            </p>
            <ModelHost key={modelId} modelId={modelId} compact />
          </div>
        ) : plateId ? (
          <div className="mt-3">
            <p className="mb-1.5 text-[12.5px] tracking-[0.04em] text-ink-soft">
              科学图解
            </p>
            <PlateFigure plateId={plateId} compact />
          </div>
        ) : null}

        {relatedNotes.length > 0 && onJumpToNote && (
          <div className="mt-3 border-t-2 border-ink/15 pt-2.5">
            <p className="text-[12.5px] tracking-[0.04em] text-ink-soft">
              其他笔记中出现
            </p>
            <div className="mt-1.5 space-y-1">
              {relatedNotes.map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => onJumpToNote(note.id, entry.name)}
                  className="group flex min-h-[40px] w-full items-center justify-between gap-2 border border-ink/20 bg-paper/50 px-2.5 py-1.5 text-left transition-colors hover:border-klein/40 hover:bg-klein-soft/40"
                >
                  <span className="truncate text-[14px] text-ink-soft group-hover:text-klein-dark">
                    {note.title}
                  </span>
                  <span aria-hidden className="shrink-0 text-[13px] text-ink-muted">
                    →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-3.5 flex items-center justify-between gap-2 border-t-2 border-ink/15 pt-2.5">
          <button
            type="button"
            data-testid="glossary-insert"
            onClick={handleInsert}
            disabled={!definition || status === 'loading' || status === 'error'}
            title={
              definition
                ? '把定义插入当前笔记，可撤销'
                : '还没有可插入的定义'
            }
            className="btn btn-primary btn-sm"
          >
            插入笔记
          </button>
          <p className="text-[12.5px] text-ink-muted">点击插入前不会改动正文</p>
        </div>
      </div>
    </div>
  )
}
