import { useEffect, useMemo, useState } from 'react'
import type { EnItem, EnRecord } from '../types/english'
import type { EnPack } from '../data/english'
import { loadPack, searchBuiltin } from '../data/english'
import { packLabel } from '../data/english/registry'
import { cn } from '../lib/utils'
import {
  IconArrowLeft,
  IconImport,
  IconMenu,
  IconSearch,
  IconTrash,
} from './icons'

interface EnglishLibraryProps {
  packs: EnPack[]
  currentPack: string
  records: EnRecord[]
  userItems: EnItem[]
  onBack: () => void
  onSelectPack: (packId: string) => void
  onStart: (mode: 'type' | 'flow', packId: string) => void
  onOpenImport: () => void
  onDeleteItem: (id: string) => void
  onOpenSidebar: () => void
}

type GroupKey = 'all' | 'exam' | 'major' | 'practical' | 'custom'
type DifficultyKey = 'all' | '1' | '2' | '3'

const GROUPS: { id: GroupKey; title: string }[] = [
  { id: 'all', title: '全部' },
  { id: 'exam', title: '考试英语' },
  { id: 'major', title: '专业英语' },
  { id: 'practical', title: '实用英语' },
  { id: 'custom', title: '我的内容' },
]

const DIFFICULTY: { id: DifficultyKey; title: string }[] = [
  { id: 'all', title: '全部难度' },
  { id: '1', title: '入门' },
  { id: '2', title: '进阶' },
  { id: '3', title: '高阶' },
]

const DIFFICULTY_LABEL: Record<number, string> = { 1: '入门', 2: '进阶', 3: '高阶' }

interface SearchResult {
  term: string
  packId: string
  meaning?: string
  kind?: EnItem['kind']
}

export function EnglishLibrary({
  packs,
  currentPack,
  records,
  userItems,
  onBack,
  onSelectPack,
  onStart,
  onOpenImport,
  onDeleteItem,
  onOpenSidebar,
}: EnglishLibraryProps) {
  const [group, setGroup] = useState<GroupKey>('all')
  const [difficulty, setDifficulty] = useState<DifficultyKey>('all')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const lastStudiedByPack = useMemo(() => {
    const map = new Map<string, number>()
    records.forEach((record) => {
      if (!record.packId || record.lastStudiedAt === null) return
      const value = map.get(record.packId) ?? 0
      if (record.lastStudiedAt > value) map.set(record.packId, record.lastStudiedAt)
    })
    return map
  }, [records])

  const recentPacks = useMemo(
    () =>
      packs
        .filter((pack) => (lastStudiedByPack.get(pack.id) ?? 0) > 0)
        .sort(
          (a, b) =>
            (lastStudiedByPack.get(b.id) ?? 0) - (lastStudiedByPack.get(a.id) ?? 0),
        )
        .slice(0, 4),
    [packs, lastStudiedByPack],
  )

  useEffect(() => {
    const needle = query.trim()
    if (!needle) {
      setResults([])
      setSearching(false)
      return
    }
    let alive = true
    setSearching(true)
    const timer = window.setTimeout(() => {
      void searchBuiltin(needle, 60)
        .then(async (hits) => {
          // 只加载命中所在的少量内容包，用于展示释义
          const packIds = Array.from(
            new Set(hits.flatMap((hit) => hit.packIds)),
          ).slice(0, 3)
          const loaded = await Promise.all(
            packIds.map(async (id) => ({ id, items: await loadPack(id) })),
          )
          if (!alive) return
          const byPack = new Map(loaded.map((entry) => [entry.id, entry.items]))
          const rows: SearchResult[] = hits.map((hit) => {
            const packId = hit.packIds[0]
            const item = byPack
              .get(packId)
              ?.find(
                (row) =>
                  row.term.trim().toLocaleLowerCase() ===
                  hit.term.trim().toLocaleLowerCase(),
              )
            return {
              term: hit.term,
              packId,
              meaning: item?.meaning,
              kind: item?.kind,
            }
          })
          setResults(rows)
        })
        .catch((reason: unknown) => {
          console.warn('搜索词库失败，技术详情：', reason)
          if (alive) setResults([])
        })
        .finally(() => {
          if (alive) setSearching(false)
        })
    }, 180)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [query])

  const visiblePacks = useMemo(() => {
    return packs.filter((pack) => {
      if (group !== 'all' && group !== 'custom' && pack.group !== group) return false
      if (group === 'custom') return false
      if (difficulty !== 'all' && String(pack.difficulty) !== difficulty) return false
      return true
    })
  }, [packs, group, difficulty])

  const totalWords = packs.reduce((sum, pack) => sum + pack.words, 0)
  const totalSentences = packs.reduce((sum, pack) => sum + pack.sentences, 0)

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto">
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b-2 border-ink px-4 lg:hidden">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="打开课程与笔记列表"
          className="-ml-1 border border-ink/20 p-1.5 text-ink-soft transition-colors hover:bg-yellow"
        >
          <IconMenu size={18} />
        </button>
        <span className="text-[12.5px] font-semibold text-ink-soft">内容库</span>
      </div>

      <div className="mx-auto w-full max-w-[1120px] px-4 pb-16 pt-5 md:px-8 md:pt-7">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-4">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1 text-[12.5px] text-ink-soft hover:text-klein"
            >
              <IconArrowLeft size={14} /> 返回语境
            </button>
            <h1 className="editorial-title mt-1.5 text-[clamp(28px,3.6vw,40px)] leading-none text-ink">
              内容库
            </h1>
            <p className="mt-1.5 text-[12.5px] text-ink-muted">
              共 {packs.length} 个内容包 · {totalWords} 词 · {totalSentences} 句。选择后回到首页即可开始。
            </p>
          </div>
          <div className="relative w-full max-w-[320px]">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted">
              <IconSearch size={15} />
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索单词或短语"
              aria-label="搜索词库"
              className="w-full border-2 border-ink bg-surface py-2 pl-8 pr-3 text-[13px] text-ink outline-none placeholder:text-ink-muted/70 focus:bg-paper"
            />
          </div>
        </div>

        {query.trim() ? (
          <section className="mt-4" aria-label="搜索结果">
            <div className="flex items-baseline justify-between">
              <h2 className="editorial-title text-[18px] text-ink">搜索结果</h2>
              <span className="font-mono text-[12px] text-ink-muted">
                {searching ? '搜索中…' : `${results.length} 条`}
              </span>
            </div>
            <div className="mt-2 divide-y divide-line border-2 border-ink bg-surface">
              {results.map((row) => (
                <div key={`${row.packId}-${row.term}`} className="flex items-center gap-3 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-ink">
                      {row.term}
                      {row.kind && (
                        <span className="ml-2 font-mono text-[11px] font-normal text-ink-muted">
                          {row.kind === 'word' ? '单词' : row.kind === 'phrase' ? '短语' : '句子'}
                        </span>
                      )}
                    </p>
                    <p className="truncate text-[12.5px] text-ink-muted">
                      {row.meaning ?? '释义将在加载后显示'} · {packLabel(row.packId)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPack(row.packId)
                      onBack()
                    }}
                    className="shrink-0 border border-ink px-2 py-1 text-[12px] text-ink hover:bg-yellow"
                  >
                    设为当前
                  </button>
                </div>
              ))}
              {!searching && results.length === 0 && (
                <p className="px-3 py-6 text-center text-[13px] text-ink-muted">
                  没有找到匹配的词条。可以换个关键词，或导入自己的内容。
                </p>
              )}
            </div>
          </section>
        ) : (
          <>
            {recentPacks.length > 0 && (
              <section className="mt-4" aria-label="最近学习">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="editorial-title text-[18px] text-ink">最近学习</h2>
                  <span className="text-[12px] text-ink-muted">按真实学习记录排序</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recentPacks.map((pack) => (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => {
                        onSelectPack(pack.id)
                        onBack()
                      }}
                      className="flex items-center gap-2 border-2 border-ink bg-yellow/40 px-2.5 py-1.5 text-[12.5px] text-ink hover:bg-yellow"
                    >
                      {pack.title}
                      <span className="font-mono text-[11px] text-ink-muted">
                        {pack.words + pack.sentences} 条
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="内容分组">
                {GROUPS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={group === item.id}
                    onClick={() => setGroup(item.id)}
                    className={cn(
                      'border-2 px-3 py-1.5 text-[13px] transition-colors',
                      group === item.id
                        ? 'border-ink bg-ink text-paper'
                        : 'border-ink/25 bg-surface text-ink-soft hover:border-ink/60',
                    )}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
              {group !== 'custom' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {DIFFICULTY.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDifficulty(item.id)}
                      aria-pressed={difficulty === item.id}
                      className={cn(
                        'border px-2 py-0.5 text-[12px] transition-colors',
                        difficulty === item.id
                          ? 'border-ink bg-yellow text-ink'
                          : 'border-ink/25 text-ink-soft hover:border-ink/60',
                      )}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {group === 'custom' ? (
              <section className="mt-4" aria-label="我的内容">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="editorial-title text-[18px] text-ink">我的内容</h2>
                  <button
                    type="button"
                    onClick={onOpenImport}
                    className="flex items-center gap-1.5 border-2 border-ink bg-yellow px-3 py-1.5 text-[13px] font-semibold text-ink hover:bg-yellow-soft"
                  >
                    <IconImport size={15} /> 导入内容
                  </button>
                </div>
                <div className="mt-2 divide-y divide-line border-2 border-ink bg-surface">
                  {userItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium text-ink">
                          {item.term}
                        </p>
                        <p className="truncate text-[12.5px] text-ink-muted">
                          {item.meaning}
                        </p>
                      </div>
                      {confirmDeleteId === item.id ? (
                        <span className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteItem(item.id)
                              setConfirmDeleteId(null)
                            }}
                            className="border border-vermilion px-2 py-1 text-[12px] text-vermilion hover:bg-vermilion hover:text-paper"
                          >
                            确认删除
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="border border-line px-2 py-1 text-[12px] text-ink-soft"
                          >
                            取消
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`删除 ${item.term}`}
                          className="shrink-0 p-1.5 text-ink-muted hover:text-vermilion"
                        >
                          <IconTrash size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  {userItems.length === 0 && (
                    <p className="px-3 py-8 text-center text-[13px] text-ink-muted">
                      还没有导入内容。支持文本、CSV、JSON 与 Markdown。
                    </p>
                  )}
                </div>
              </section>
            ) : (
              <section className="mt-4" aria-label="内容包">
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {visiblePacks.map((pack) => {
                    const active = pack.id === currentPack
                    const lastAt = lastStudiedByPack.get(pack.id) ?? 0
                    return (
                      <article
                        key={pack.id}
                        className={cn(
                          'flex flex-col border-2 bg-surface p-3.5 transition-colors',
                          active ? 'border-klein shadow-card' : 'border-ink',
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="font-mono text-[10.5px] tracking-[0.16em] text-ink-muted">
                              {pack.subtitle}
                            </span>
                            <h3 className="mt-0.5 text-[16px] font-bold leading-tight text-ink">
                              {pack.title}
                            </h3>
                          </div>
                          <span
                            className={cn(
                              'shrink-0 border px-1.5 py-0.5 text-[10.5px]',
                              active
                                ? 'border-klein bg-klein text-paper'
                                : 'border-line text-ink-muted',
                            )}
                          >
                            {active ? '当前' : DIFFICULTY_LABEL[pack.difficulty]}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-ink-muted">
                          {pack.description}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11.5px] text-ink-soft">
                          <span>{pack.words} 词</span>
                          {pack.sentences > 0 && <span>{pack.sentences} 句</span>}
                          {lastAt > 0 && (
                            <span className="text-klein">
                              最近 {new Date(lastAt).toLocaleDateString('zh-CN')}
                            </span>
                          )}
                        </div>
                        <div className="mt-3 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectPack(pack.id)
                              onBack()
                            }}
                            className={cn(
                              'flex-1 border-2 px-2 py-1.5 text-[12.5px] font-semibold transition-colors',
                              active
                                ? 'border-klein bg-klein text-paper hover:bg-klein-dark'
                                : 'border-ink bg-paper text-ink hover:bg-yellow',
                            )}
                          >
                            {active ? '继续学习' : '设为当前'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onStart('flow', pack.id)}
                            className="border-2 border-ink/30 px-2 py-1.5 text-[12px] text-ink-soft hover:border-ink"
                          >
                            FLOW
                          </button>
                          <button
                            type="button"
                            onClick={() => onStart('type', pack.id)}
                            className="border-2 border-ink/30 px-2 py-1.5 text-[12px] text-ink-soft hover:border-ink"
                          >
                            TYPE
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
                {visiblePacks.length === 0 && (
                  <p className="mt-3 border-2 border-dashed border-line px-3 py-8 text-center text-[13px] text-ink-muted">
                    没有符合筛选的内容包。
                  </p>
                )}
              </section>
            )}
          </>
        )}

        <p className="mt-6 border-t border-line pt-3 text-[11.5px] leading-relaxed text-ink-muted">
          内置内容为学习用途的原创整理，考试词库为常见词汇归纳，不代表官方完整词表。
          语音由本机 Web Speech 提供，部分系统音色可能需要联网。
        </p>
      </div>
    </div>
  )
}
