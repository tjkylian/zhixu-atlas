import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Favorite, FavoriteType } from '../types/models'
import { cn } from '../lib/utils'
import { IconClose, IconConcept, IconGraph, IconKeyboard, IconNotebook, IconStarFilled, IconTrash } from './icons'

interface FavoritesPanelProps {
  favorites: Favorite[]
  /** 目标内容已不存在时，条目如实标为失效 */
  invalidKeys?: ReadonlySet<string>
  onClose: () => void
  onOpenFavorite: (favorite: Favorite, englishMode?: 'type' | 'flow') => void
  onRemoveFavorite: (key: string) => void
  onExplore: () => void
}

const GROUP_ORDER: FavoriteType[] = ['concept', 'model', 'note', 'english']

const GROUP_META: Record<
  FavoriteType,
  { title: string; hint: string; icon: (size: number) => ReactNode }
> = {
  concept: {
    title: '知识概念',
    hint: '来自图鉴的内置知识与我的概念',
    icon: (size) => <IconConcept size={size} />,
  },
  model: {
    title: '动态模型',
    hint: '已验证、可交互的科学模型',
    icon: (size) => <IconGraph size={size} />,
  },
  note: {
    title: '笔记',
    hint: '只会打开仍存在的笔记',
    icon: (size) => <IconNotebook size={size} />,
  },
  english: {
    title: '语境英语',
    hint: '单词、短语与句子，可选择 TYPE 或 FLOW',
    icon: (size) => <IconKeyboard size={size} />,
  },
}

/**
 * 统一收藏面板：覆盖层而非新页面，避免增加导航层级。
 * 只展示短标签；内容被删除时仍可看到条目并移除。
 */
export function FavoritesPanel({
  favorites,
  invalidKeys,
  onClose,
  onOpenFavorite,
  onRemoveFavorite,
  onExplore,
}: FavoritesPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    closeRef.current?.focus()
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (event.defaultPrevented) return
      event.preventDefault()
      onClose()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose])

  const keyword = query.trim().toLowerCase()
  const groups = useMemo(
    () =>
      GROUP_ORDER.map((type) => ({
        type,
        items: favorites
          .filter((favorite) => favorite.type === type)
          .filter((favorite) => {
            if (!keyword) return true
            const haystack = `${favorite.label} ${favorite.sub ?? ''}`.toLowerCase()
            return haystack.includes(keyword)
          })
          .sort((a, b) => b.createdAt - a.createdAt),
      })).filter((group) => group.items.length > 0),
    [favorites, keyword],
  )
  const matched = groups.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/25 px-3 pt-[7vh] backdrop-blur-[1px] md:pt-[10vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="我的收藏"
        className="atlas-pop flex max-h-[78vh] w-full max-w-[720px] flex-col overflow-hidden border-2 border-ink bg-surface shadow-sheet"
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-ink px-4 py-3">
          <div>
            <span className="label-index">收藏 · COLLECTION</span>
            <h2 className="editorial-title mt-1 text-[24px] leading-tight text-ink">
              我的收藏
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
              把值得再次阅读的知识留在这里，随时回来继续探索。
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="关闭收藏"
            className="shrink-0 border-2 border-ink/25 p-1.5 text-ink-muted transition-colors hover:border-ink hover:bg-yellow hover:text-ink"
          >
            <IconClose size={15} />
          </button>
        </div>

        {favorites.length > 0 && (
          <div className="flex items-center gap-2 border-b border-ink/15 px-4 py-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="按标题或关键词查找收藏"
              aria-label="搜索收藏"
              className="min-h-[38px] min-w-0 flex-1 border-2 border-ink/20 bg-paper px-2.5 text-[13px] text-ink outline-none transition-colors placeholder:text-ink-muted/70 focus:border-ink"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="shrink-0 px-1.5 py-1 text-[12px] text-ink-muted transition-colors hover:text-ink"
              >
                清除
              </button>
            )}
            <span className="shrink-0 font-mono text-[11.5px] tabular-nums text-ink-muted">
              {String(matched).padStart(2, '0')} / {String(favorites.length).padStart(2, '0')}
            </span>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {favorites.length === 0 ? (
            <div className="border-2 border-dashed border-ink/25 px-5 py-10 text-center">
              <span className="mx-auto flex h-10 w-10 items-center justify-center border-2 border-ink/25 text-ink-muted">
                <IconStarFilled size={17} />
              </span>
              <p className="mt-3 font-display text-[18px] font-bold text-ink">
                还没有收藏
              </p>
              <p className="mx-auto mt-1 max-w-[380px] text-[13px] leading-relaxed text-ink-muted">
                在笔记、图鉴或英语练习里看到值得回看的条目，点一下星标就会出现在这里。
              </p>
              <button
                type="button"
                onClick={onExplore}
                className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 border-2 border-ink bg-ink px-3.5 py-1.5 text-[13px] font-medium text-paper transition-colors hover:bg-klein"
              >
                探索知识图鉴
                <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : groups.length === 0 ? (
            <div className="border-2 border-dashed border-ink/20 px-5 py-8 text-center">
              <p className="text-[13.5px] text-ink-soft">
                没有找到与「{query.trim()}」匹配的收藏
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-2 text-[12.5px] text-klein underline-offset-2 hover:underline"
              >
                清除关键词
              </button>
            </div>
          ) : (
            groups.map((group) => (
              <section key={group.type} className="mb-4 last:mb-0">
                <div className="flex items-baseline gap-2 border-b-2 border-ink pb-1.5">
                  <span className="text-ink">{GROUP_META[group.type].icon(13)}</span>
                  <h3 className="text-[13px] font-semibold text-ink">
                    {GROUP_META[group.type].title}
                  </h3>
                  <span className="font-mono text-[12px] tabular-nums text-ink-muted">
                    {String(group.items.length).padStart(2, '0')}
                  </span>
                  <span className="ml-auto hidden text-[11.5px] text-ink-muted sm:inline">
                    {GROUP_META[group.type].hint}
                  </span>
                </div>
                <div>
                  {group.items.map((favorite) => {
                    const invalid = invalidKeys?.has(favorite.key) ?? false
                    return (
                      <div
                        key={favorite.key}
                        className="group flex min-h-[46px] items-center gap-2 border-b border-ink/15 py-1.5 last:border-b-0"
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 shrink-0',
                            invalid ? 'bg-vermillion' : 'bg-yellow',
                          )}
                        />
                        <button
                          type="button"
                          disabled={invalid}
                          onClick={() => onOpenFavorite(favorite)}
                          className="min-w-0 flex-1 text-left disabled:cursor-default"
                          title={
                            invalid
                              ? '这条收藏对应的内容已被删除，可以移除收藏'
                              : `打开「${favorite.label}」`
                          }
                        >
                          <span
                            className={cn(
                              'block truncate text-[14px] font-medium transition-colors',
                              invalid
                                ? 'text-ink-muted line-through'
                                : 'text-ink group-hover:text-klein',
                            )}
                          >
                            {favorite.label}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
                            {favorite.sub && <span className="truncate">{favorite.sub}</span>}
                            {invalid && (
                              <span className="shrink-0 text-clay-dark">内容已删除</span>
                            )}
                          </span>
                        </button>
                        {invalid ? (
                          <button
                            type="button"
                            onClick={() => onRemoveFavorite(favorite.key)}
                            className="shrink-0 border border-clay/40 px-2 py-1 text-[11.5px] text-clay-dark transition-colors hover:border-vermillion hover:bg-vermillion-soft/40"
                          >
                            移除收藏
                          </button>
                        ) : group.type === 'english' ? (
                          <span className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onOpenFavorite(favorite, 'type')}
                              className="border border-ink/30 px-2 py-1 text-[11.5px] text-ink-soft transition-colors hover:border-klein hover:bg-klein-soft hover:text-klein-dark"
                            >
                              TYPE
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenFavorite(favorite, 'flow')}
                              className="border border-ink/30 px-2 py-1 text-[11.5px] text-ink-soft transition-colors hover:border-yellow-dark hover:bg-yellow/30 hover:text-ink"
                            >
                              FLOW
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOpenFavorite(favorite)}
                            className="shrink-0 border border-ink/25 px-2 py-1 text-[11.5px] text-ink-soft transition-colors hover:border-klein hover:bg-klein-soft hover:text-klein-dark"
                          >
                            打开 →
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveFavorite(favorite.key)}
                          aria-label={`取消收藏 ${favorite.label}`}
                          title="取消收藏"
                          className={cn(
                            'shrink-0 p-1.5 text-ink-muted transition-colors hover:text-vermillion',
                          )}
                        >
                          <IconTrash size={13} />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </section>
            ))
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t-2 border-ink px-4 py-2.5">
          <p className="text-[11.5px] text-ink-muted">
            Esc 关闭 · 收藏会随「数据备份」一起导出
          </p>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-ink/25 px-3 py-1.5 text-[12px] text-ink-soft transition-colors hover:bg-yellow/40"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
