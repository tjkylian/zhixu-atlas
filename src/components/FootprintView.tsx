import { useEffect, useMemo, useRef, useState } from 'react'
import type { Concept, LearningEvent, Mistake, Note } from '../types/models'
import type { EnRecord } from '../types/english'
import {
  buildFootprint,
  localDateKey,
  type FootprintDay,
  type FootprintModule,
} from '../lib/activity'
import { cn } from '../lib/utils'
import { IconClose } from './icons'

interface FootprintViewProps {
  notes: Note[]
  concepts: Concept[]
  mistakes: Mistake[]
  englishRecords: EnRecord[]
  events: LearningEvent[]
  /** 只解析真实存在的内容；删除后如实标记为失效 */
  resolveEntry: (
    module: FootprintModule,
    entityId: string,
  ) => { title: string; sub?: string; valid: boolean }
  onOpenEntry: (module: FootprintModule, entityId: string) => void
  onClose: () => void
}

const MODULE_ORDER: FootprintModule[] = ['note', 'concept', 'mistake', 'english']

const MODULE_LABEL: Record<FootprintModule, string> = {
  note: '笔记',
  concept: '概念',
  mistake: '错题',
  english: '英语',
}

const MODULE_COLOR: Record<FootprintModule, string> = {
  note: '#2448D8',
  concept: '#191919',
  mistake: '#E64B35',
  english: '#B08A00',
}

const SELECTED_KEY = 'zhixu-atlas:footprint:selected'

function dayLabel(key: string): string {
  const [, month, day] = key.split('-')
  return `${Number(month)}.${Number(day)}`
}

function fullDayLabel(key: string): string {
  const [year, month, day] = key.split('-')
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`
}

/** 活动数量的颜色档位：固定阈值，图例与实际颜色一一对应 */
function cellBackground(total: number): string {
  if (total <= 0) return 'transparent'
  if (total === 1) return 'rgba(242,198,46,0.35)'
  if (total === 2) return '#F2C62E'
  if (total <= 4) return 'rgba(36,72,216,0.65)'
  return '#2448D8'
}

function cellTextClass(total: number): string {
  return total >= 3 ? 'text-paper' : 'text-ink'
}

function readSavedDay(): string | null {
  try {
    return window.sessionStorage.getItem(SELECTED_KEY)
  } catch {
    return null
  }
}

/**
 * 知识足迹：只用真实记录做有限的历史参考。
 * 不计算连续天数、不显示掌握率、不补造任何历史。
 */
export function FootprintView({
  notes,
  concepts,
  mistakes,
  englishRecords,
  events,
  resolveEntry,
  onOpenEntry,
  onClose,
}: FootprintViewProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const [selectedKey, setSelectedKey] = useState<string | null>(readSavedDay)
  const [hoverKey, setHoverKey] = useState<string | null>(null)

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

  const footprint = useMemo(
    () =>
      buildFootprint({
        events,
        notes,
        concepts,
        mistakes,
        englishRecords,
      }),
    [events, notes, concepts, mistakes, englishRecords],
  )

  const todayKey = localDateKey()
  const totals = Object.values(footprint.totals).reduce((sum, value) => sum + value, 0)
  const dayByKey = useMemo(
    () => new Map(footprint.days.map((day) => [day.key, day])),
    [footprint.days],
  )
  const fallbackKey =
    [...footprint.days].reverse().find((day) => day.total > 0)?.key ?? null
  const activeKey =
    selectedKey && dayByKey.has(selectedKey) ? selectedKey : fallbackKey
  const activeDay: FootprintDay | null = activeKey
    ? dayByKey.get(activeKey) ?? null
    : null
  const hoverDay: FootprintDay | null = hoverKey
    ? dayByKey.get(hoverKey) ?? null
    : null

  function selectDay(key: string) {
    setSelectedKey(key)
    try {
      window.sessionStorage.setItem(SELECTED_KEY, key)
    } catch {
      // 会话存储不可用时只在本次面板内保留
    }
  }

  function kindSummary(day: FootprintDay): string {
    return MODULE_ORDER.filter((module) => day.by[module] > 0)
      .map((module) => `${MODULE_LABEL[module]} ${day.by[module]}`)
      .join(' · ')
  }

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
        aria-label="知识足迹"
        className="atlas-pop flex max-h-[84vh] w-full max-w-[760px] flex-col overflow-hidden border-2 border-ink bg-surface shadow-sheet"
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-ink px-4 py-3">
          <div>
            <span className="label-index">足迹 · TRACE</span>
            <h2 className="editorial-title mt-1 text-[24px] leading-tight text-ink">
              知识足迹
            </h2>
            <p className="mt-1 max-w-[520px] text-[12.5px] leading-relaxed text-ink-muted">
              按真实记录统计最近 28 天。选中日期可以回到当天的学习内容。
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="关闭知识足迹"
            className="shrink-0 border-2 border-ink/25 p-1.5 text-ink-muted transition-colors hover:border-ink hover:bg-yellow hover:text-ink"
          >
            <IconClose size={15} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {footprint.hasHistory ? (
            <>
              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-b-2 border-ink pb-3">
                <span className="flex items-baseline gap-1.5">
                  <span className="font-display text-[30px] font-black leading-none tabular-nums text-ink">
                    {totals}
                  </span>
                  <span className="text-[12.5px] text-ink-muted">项活跃记录</span>
                </span>
                {MODULE_ORDER.map((module) => (
                  <span key={module} className="flex items-center gap-1.5 text-[12.5px] text-ink-soft">
                    <span
                      className="h-2 w-2"
                      style={{ background: MODULE_COLOR[module] }}
                    />
                    {MODULE_LABEL[module]}
                    <span className="font-mono tabular-nums text-ink-muted">
                      {footprint.totals[module]}
                    </span>
                  </span>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-ink-muted">
                <span className="flex items-center gap-1">
                  当日条目
                  {[0, 1, 2, 3, 5].map((value) => (
                    <span key={value} className="flex items-center gap-1">
                      <span
                        className="h-2.5 w-2.5 border border-ink/25"
                        style={{ background: cellBackground(value) }}
                        aria-hidden="true"
                      />
                      <span className="font-mono tabular-nums">
                        {value === 0 ? '0' : value === 1 ? '1' : value === 2 ? '2' : value === 3 ? '3–4' : '5+'}
                      </span>
                    </span>
                  ))}
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 bg-vermillion" aria-hidden="true" />
                  今日
                </span>
                <span>点选日期查看详情</span>
              </div>

              <div
                className="mt-3 grid grid-cols-7 gap-1.5"
                role="group"
                aria-label="最近 28 天活动分布"
              >
                {footprint.days.map((day) => {
                  const selected = day.key === activeKey
                  const summary = kindSummary(day)
                  return (
                    <button
                      key={day.key}
                      type="button"
                      aria-pressed={selected}
                      aria-label={
                        day.total > 0
                          ? `${fullDayLabel(day.key)}，${day.total} 项活动：${summary}`
                          : `${fullDayLabel(day.key)}，没有记录`
                      }
                      onClick={() => selectDay(day.key)}
                      onMouseEnter={() => setHoverKey(day.key)}
                      onMouseLeave={() => setHoverKey((current) => (current === day.key ? null : current))}
                      onFocus={() => setHoverKey(day.key)}
                      onBlur={() => setHoverKey((current) => (current === day.key ? null : current))}
                      className={cn(
                        'relative flex aspect-square flex-col justify-between border p-1 text-left transition-colors',
                        selected
                          ? 'border-ink outline outline-2 outline-offset-1 outline-ink'
                          : 'border-ink/25 hover:border-ink/60',
                      )}
                      style={{ background: cellBackground(day.total) }}
                    >
                      <span
                        className={cn(
                          'font-mono text-[10px]',
                          day.total >= 3 ? 'text-paper/80' : 'text-ink-muted',
                        )}
                      >
                        {dayLabel(day.key)}
                      </span>
                      {day.total > 0 ? (
                        <span
                          className={cn(
                            'text-right font-display text-[15px] font-black leading-none tabular-nums',
                            cellTextClass(day.total),
                          )}
                        >
                          {day.total}
                        </span>
                      ) : (
                        <span className="text-right font-mono text-[12px] leading-none text-ink/20">
                          ·
                        </span>
                      )}
                      {day.key === todayKey && (
                        <span className="absolute right-1 top-1 h-1.5 w-1.5 bg-vermillion" />
                      )}
                    </button>
                  )
                })}
              </div>

              <p className="mt-2 min-h-[18px] text-[12px] text-ink-soft">
                {hoverDay
                  ? `${fullDayLabel(hoverDay.key)} · ${
                      hoverDay.total > 0
                        ? `${hoverDay.total} 项：${kindSummary(hoverDay)}`
                        : '没有记录'
                    }`
                  : '悬停或用键盘聚焦日期可查看当日摘要。'}
              </p>

              <section
                aria-label="当天学习内容"
                className="mt-3 border-t-2 border-ink pt-3"
              >
                {activeDay && activeDay.total > 0 ? (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="flex items-baseline gap-2">
                        <span className="font-display text-[17px] font-bold text-ink">
                          {dayLabel(activeDay.key)}
                        </span>
                        <span className="text-[12.5px] text-ink-muted">
                          {fullDayLabel(activeDay.key)} · {activeDay.total} 项
                        </span>
                      </h3>
                      <span className="font-mono text-[11.5px] tracking-[0.08em] text-ink-muted">
                        SELECTED
                      </span>
                    </div>

                    <div className="mt-2 space-y-3">
                      {MODULE_ORDER.filter((module) => activeDay.by[module] > 0).map(
                        (module) => (
                          <div key={module}>
                            <div className="flex items-center gap-1.5 border-b border-ink/15 pb-1">
                              <span
                                className="h-1.5 w-1.5"
                                style={{ background: MODULE_COLOR[module] }}
                              />
                              <span className="text-[12px] font-medium text-ink">
                                {MODULE_LABEL[module]}
                              </span>
                              <span className="font-mono text-[11.5px] tabular-nums text-ink-muted">
                                {String(activeDay.by[module]).padStart(2, '0')}
                              </span>
                            </div>
                            <ul>
                              {activeDay.entries
                                .filter((entry) => entry.module === module)
                                .map((entry) => {
                                  const info = resolveEntry(module, entry.entityId)
                                  return (
                                    <li key={`${module}:${entry.entityId}`}>
                                      <div className="flex min-h-[44px] items-center gap-2 border-b border-ink/10 py-1 last:border-b-0">
                                        <button
                                          type="button"
                                          disabled={!info.valid}
                                          onClick={() => onOpenEntry(module, entry.entityId)}
                                          title={
                                            info.valid
                                              ? `打开「${info.title}」`
                                              : '这条内容已删除，足迹记录仍按真实时间保留'
                                          }
                                          className="group min-w-0 flex-1 text-left disabled:cursor-default"
                                        >
                                          <span
                                            className={cn(
                                              'block truncate text-[13.5px]',
                                              info.valid
                                                ? 'text-ink group-hover:text-klein'
                                                : 'text-ink-muted line-through',
                                            )}
                                          >
                                            {info.title}
                                          </span>
                                          <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-ink-muted">
                                            {info.sub && <span className="truncate">{info.sub}</span>}
                                            {entry.origin === 'record' && (
                                              <span
                                                className="shrink-0 border border-ink/20 px-1 text-[10.5px] text-ink-muted"
                                                title="来自内容本身的最后活动时间，不是本轮记录的学习事件"
                                              >
                                                记录
                                              </span>
                                            )}
                                            {!info.valid && (
                                              <span className="shrink-0 text-clay-dark">
                                                内容已删除
                                              </span>
                                            )}
                                          </span>
                                        </button>
                                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink/35">
                                          {String(new Date(entry.at).getHours()).padStart(2, '0')}
                                          :
                                          {String(new Date(entry.at).getMinutes()).padStart(2, '0')}
                                        </span>
                                        {info.valid && (
                                          <span
                                            aria-hidden="true"
                                            className="shrink-0 text-[12px] text-ink-muted"
                                          >
                                            →
                                          </span>
                                        )}
                                      </div>
                                    </li>
                                  )
                                })}
                            </ul>
                          </div>
                        ),
                      )}
                    </div>
                  </>
                ) : (
                  <div className="border-2 border-dashed border-ink/20 px-4 py-6 text-center">
                    <p className="text-[13px] text-ink-soft">
                      {activeDay
                        ? `${dayLabel(activeDay.key)} 没有留下记录`
                        : '点选上面的日期，查看当天的学习内容'}
                    </p>
                    <p className="mt-1 text-[11.5px] text-ink-muted">
                      空白日期如实留白，不补造任何历史。
                    </p>
                  </div>
                )}
              </section>

              <div className="mt-4 border-t border-ink/15 pt-3">
                <p className="text-[11.5px] leading-relaxed text-ink-muted">
                  每格按「日期 + 内容」去重：同一天重复打开同一篇笔记只计一次。
                  标「记录」的条目来自内容本身的最后活动时间，其余是本轮起记录的真实学习事件；
                  内置示例不计入足迹，因此这张图是有限的历史参考，不是完整学习日志。
                </p>
                {footprint.eventsSince && (
                  <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                    学习事件自 {dayLabel(localDateKey(new Date(footprint.eventsSince)))} 起记录；
                    更早的活动只来自现有记录的最后时间。
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="border-2 border-dashed border-ink/25 px-5 py-10 text-center">
              <p className="font-display text-[38px] font-black leading-none tracking-[-0.05em] text-ink/20">
                00
              </p>
              <p className="mt-3 font-display text-[18px] font-bold text-ink">
                还没有可统计的足迹
              </p>
              <p className="mx-auto mt-1 max-w-[380px] text-[13px] leading-relaxed text-ink-muted">
                打开笔记、在图鉴里查看概念，或完成一次英语练习后，这里会出现真实的日期分布。
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t-2 border-ink px-4 py-2.5">
          <p className="text-[11.5px] text-ink-muted">
            不设目标、不排名、不计算连续天数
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
