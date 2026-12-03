import { useEffect, useMemo, useState } from 'react'
import type {
  EnDifficulty,
  EnItem,
  EnKindFilter,
  EnPrefs,
  EnRecord,
} from '../types/english'
import type { EnPack } from '../data/english'
import { FAMILIARITY_LABEL, formatDue, isDue, isWeak } from '../lib/english/review'
import { filterByScope, SESSION_SIZES } from '../lib/english/session'
import { speak } from '../lib/english/speech'
import { cn } from '../lib/utils'
import { EnglishContextPractice } from './EnglishContextPractice'
import {
  IconArrowLeft,
  IconClose,
  IconImport,
  IconKeyboard,
  IconMenu,
  IconVolume,
} from './icons'

interface EnglishHomeProps {
  /** 当前词库 + 用户内容（已合并） */
  items: EnItem[]
  userItems: EnItem[]
  records: EnRecord[]
  prefs: EnPrefs
  pack: EnPack
  loading: boolean
  dueCount: number
  weakCount: number
  onStart: (mode: 'type' | 'flow', scope: string) => void
  onStartItems: (mode: 'type' | 'flow', items: EnItem[]) => void
  onKindChange: (kind: EnKindFilter) => void
  onSizeChange: (size: number) => void
  onOpenLibrary: () => void
  onOpenImport: () => void
  onOpenSidebar: () => void
}

const MATRIX_PAGE_SIZE = 200

const KIND_LABEL: Record<EnKindFilter, string> = {
  all: '全部',
  word: '只练单词',
  phrase: '只练短语',
  sentence: '只练句子',
}

const DIFFICULTY_LABEL: Record<EnDifficulty, string> = {
  1: '入门',
  2: '进阶',
  3: '高阶',
}

export function EnglishHome({
  items,
  userItems,
  records,
  prefs,
  pack,
  loading,
  dueCount,
  weakCount,
  onStart,
  onStartItems,
  onKindChange,
  onSizeChange,
  onOpenLibrary,
  onOpenImport,
  onOpenSidebar,
}: EnglishHomeProps) {
  const now = Date.now()
  const [detailId, setDetailId] = useState<string | null>(null)
  const [matrixPage, setMatrixPage] = useState(0)
  const [contextMode, setContextMode] = useState<'cloze' | 'listen' | null>(null)

  const recordById = useMemo(
    () => new Map(records.map((record) => [record.itemId, record])),
    [records],
  )

  const scope = `pack:${pack.id}`
  const kind = prefs.lastKind

  const inScope = useMemo(
    () => filterByScope(items, recordById, scope, now, kind),
    [items, recordById, scope, now, kind],
  )

  // 换词库或换内容类型后，矩阵回到第一页
  useEffect(() => {
    setMatrixPage(0)
  }, [pack.id, kind])

  const pageCount = Math.max(1, Math.ceil(inScope.length / MATRIX_PAGE_SIZE))
  const safePage = Math.min(matrixPage, pageCount - 1)
  const matrixItems = inScope.slice(
    safePage * MATRIX_PAGE_SIZE,
    (safePage + 1) * MATRIX_PAGE_SIZE,
  )

  const wordCount = items.filter((item) => item.kind === 'word').length
  const phraseCount = items.filter((item) => item.kind === 'phrase').length
  const sentenceOnlyCount = items.filter(
    (item) => item.kind === 'sentence',
  ).length
  const sentenceCount = items.length - wordCount
  // 没有对应内容时不再展示无法开始练习的类型
  const availableKinds = (Object.keys(KIND_LABEL) as EnKindFilter[]).filter(
    (value) =>
      value === 'all' ||
      (value === 'word' && wordCount > 0) ||
      (value === 'phrase' && phraseCount > 0) ||
      (value === 'sentence' && sentenceOnlyCount > 0),
  )
  const learnedCount = items.filter((item) => {
    const record = recordById.get(item.id)
    return Boolean(record && record.lastStudiedAt !== null)
  }).length
  const weakItems = useMemo(
    () => items.filter((item) => isWeak(recordById.get(item.id))).slice(0, 12),
    [items, recordById],
  )

  const scopeCounts = useMemo(() => {
    const counts = { unknown: 0, fuzzy: 0, known: 0, practiced: 0, none: 0, due: 0 }
    inScope.forEach((item) => {
      const record = recordById.get(item.id)
      if (!record || record.lastStudiedAt === null) counts.none += 1
      else if (record.familiarity) counts[record.familiarity] += 1
      else counts.practiced += 1
      if (isDue(record, now)) counts.due += 1
    })
    return counts
  }, [inScope, recordById, now])

  const detailItem = detailId
    ? items.find((item) => item.id === detailId) ?? null
    : null
  const detailRecord = detailItem ? recordById.get(detailItem.id) : undefined
  const exampleCount = items.filter((item) => item.example?.trim()).length
  const clozeCount = items.filter(
    (item) =>
      Boolean(item.example) &&
      item.example!.toLowerCase().includes(item.term.toLowerCase()),
  ).length

  if (contextMode) {
    return (
      <EnglishContextPractice
        items={items}
        packId={pack.id}
        mode={contextMode}
        onExit={() => setContextMode(null)}
      />
    )
  }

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
        <span className="text-[12.5px] font-semibold text-ink-soft">语境 CONTEXT</span>
      </div>

      <div className="mx-auto w-full max-w-[1120px] px-4 pb-16 pt-6 md:px-8 md:pt-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-5">
          <div>
            <span className="label-index">04 / 语境 CONTEXT</span>
            <h1 className="editorial-title mt-1.5 text-[clamp(34px,4.6vw,52px)] leading-none text-ink">
              语境
            </h1>
            <p className="mt-2 max-w-[460px] text-[13.5px] leading-relaxed text-ink-soft">
              打字背诵、快速过词、语境填空与听音默写。每次练习都记录真实结果，不生成虚构成绩。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="border-2 border-ink bg-surface px-3 py-2">
              <span className="label-index block">今日待复习</span>
              <span className="mt-0.5 flex items-baseline gap-1.5">
                <span
                  className={cn(
                    'font-display text-[26px] font-black tabular-nums leading-none',
                    dueCount > 0 ? 'text-vermilion' : 'text-ink',
                  )}
                >
                  {dueCount}
                </span>
                <span className="text-[12px] text-ink-muted">条</span>
              </span>
            </div>
            <div className="border-2 border-ink bg-surface px-3 py-2">
              <span className="label-index block">当前词库已学</span>
              <span className="mt-0.5 flex items-baseline gap-1.5">
                <span className="font-display text-[26px] font-black tabular-nums leading-none text-klein">
                  {learnedCount}
                </span>
                <span className="text-[12px] text-ink-muted">/ {items.length}</span>
              </span>
            </div>
          </div>
        </header>

        <section
          className="mt-5 flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-surface px-4 py-3"
          aria-label="当前学习内容"
        >
          <div className="min-w-0">
            <span className="label-index">当前学习内容</span>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
              <h2 className="text-[19px] font-bold leading-tight text-ink">
                {pack.title}
              </h2>
              <span className="font-mono text-[11.5px] tracking-[0.14em] text-ink-muted">
                {pack.subtitle} · {DIFFICULTY_LABEL[pack.difficulty]}
              </span>
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
              {loading
                ? '正在载入词条…'
                : `收录 ${wordCount} 词 · ${exampleCount} 条例句${sentenceCount > 0 ? ` · ${sentenceCount} 句语料` : ''}，当前筛选 ${inScope.length} 条`}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLibrary}
            className="shrink-0 border-2 border-ink bg-paper px-3 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-yellow"
          >
            切换内容库 →
          </button>
        </section>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="练习内容类型">
            {availableKinds.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => onKindChange(value)}
                aria-pressed={kind === value}
                className={cn(
                  'border-2 px-2.5 py-1 text-[12.5px] transition-colors',
                  kind === value
                    ? 'border-ink bg-ink text-paper'
                    : 'border-ink/25 bg-surface text-ink-soft hover:border-ink/60',
                )}
              >
                {KIND_LABEL[value]}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5" role="group" aria-label="每组条数">
            <span className="text-[12px] text-ink-muted">每组</span>
            {SESSION_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => onSizeChange(size)}
                aria-pressed={prefs.sessionSize === size}
                className={cn(
                  'border px-2 py-0.5 font-mono text-[12px] tabular-nums transition-colors',
                  prefs.sessionSize === size
                    ? 'border-ink bg-yellow text-ink'
                    : 'border-ink/25 text-ink-soft hover:border-ink/60',
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <section className="mt-4 grid gap-4 md:grid-cols-2" aria-label="练习模式">
          <button
            type="button"
            onClick={() => onStart('type', scope)}
            disabled={inScope.length === 0 || loading}
            className="group relative flex min-h-[196px] flex-col justify-between border-2 border-ink bg-klein p-5 text-left text-paper shadow-card transition-transform duration-150 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 md:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[12px] tracking-[0.2em] text-paper/70">
                  01 / 逐字输入
                </span>
                <h2 className="editorial-title mt-1 text-[38px] leading-none">TYPE</h2>
                <p className="mt-1 text-[16px] font-semibold">打字背诵</p>
              </div>
              <span className="border border-paper/50 p-2 text-paper/90">
                <IconKeyboard size={22} />
              </span>
            </div>
            <p className="mt-4 max-w-[360px] text-[13px] leading-relaxed text-paper/80">
              字符级反馈。支持跟打、部分提示与完全默写，空格与标点逐个判定。
            </p>
            <span className="mt-5 flex items-center justify-between border-t border-paper/30 pt-3 text-[13px]">
              <span className="truncate">
                {KIND_LABEL[kind]} · 每组 {prefs.sessionSize} 条
              </span>
              <span className="shrink-0 font-semibold">开始 →</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => onStart('flow', scope)}
            disabled={inScope.length === 0 || loading}
            className="group relative flex min-h-[196px] flex-col justify-between border-2 border-ink bg-yellow p-5 text-left text-ink shadow-card transition-transform duration-150 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 md:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[12px] tracking-[0.2em] text-ink/60">
                  02 / 快速判断
                </span>
                <h2 className="editorial-title mt-1 text-[38px] leading-none">FLOW</h2>
                <p className="mt-1 text-[16px] font-semibold">快速过词</p>
              </div>
              <span className="border border-ink/35 p-2">
                <IconVolume size={22} />
              </span>
            </div>
            <p className="mt-4 max-w-[360px] text-[13px] leading-relaxed text-ink/70">
              先看英文，按空格展开释义与例句，再用 1 / 2 / 3 自评。不认识与模糊自动进入复习队列。
            </p>
            <span className="mt-5 flex items-center justify-between border-t border-ink/25 pt-3 text-[13px]">
              <span className="truncate">
                {KIND_LABEL[kind]} · 每组 {prefs.sessionSize} 条
              </span>
              <span className="shrink-0 font-semibold">开始 →</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setContextMode('cloze')}
            disabled={inScope.length === 0 || loading || clozeCount === 0}
            className="group relative flex min-h-[196px] flex-col justify-between border-2 border-ink bg-surface p-5 text-left text-ink shadow-card transition-transform duration-150 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 md:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[12px] tracking-[0.2em] text-ink/60">
                  03 / 语境补全
                </span>
                <h2 className="editorial-title mt-1 text-[38px] leading-none">CLOZE</h2>
                <p className="mt-1 text-[16px] font-semibold">语境填空</p>
              </div>
              <span className="border border-ink/35 px-2 py-1.5 font-mono text-[15px] text-ink/80">
                {'\u2026'}
              </span>
            </div>
            <p className="mt-4 max-w-[360px] text-[13px] leading-relaxed text-ink/70">
              从例句中挖掉目标词，按上下文补全；答错会显示原句与释义。
            </p>
            <span className="mt-5 flex items-center justify-between border-t border-ink/25 pt-3 text-[13px]">
              <span className="truncate">可用例句 {exampleCount} 条</span>
              <span className="shrink-0 font-semibold">开始 →</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setContextMode('listen')}
            disabled={inScope.length === 0 || loading}
            className="group relative flex min-h-[196px] flex-col justify-between border-2 border-ink bg-paper p-5 text-left text-ink shadow-card transition-transform duration-150 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 md:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono text-[12px] tracking-[0.2em] text-ink/60">
                  04 / 听音拼写
                </span>
                <h2 className="editorial-title mt-1 text-[38px] leading-none">LISTEN</h2>
                <p className="mt-1 text-[16px] font-semibold">听音默写</p>
              </div>
              <span className="border border-ink/35 p-2">
                <IconVolume size={22} />
              </span>
            </div>
            <p className="mt-4 max-w-[360px] text-[13px] leading-relaxed text-ink/70">
              听发音写出词条；设备没有英语语音时，自动改用中文释义作为提示。
            </p>
            <span className="mt-5 flex items-center justify-between border-t border-ink/25 pt-3 text-[13px]">
              <span className="truncate">
                {KIND_LABEL[kind]} · 每组 {prefs.sessionSize} 条
              </span>
              <span className="shrink-0 font-semibold">开始 →</span>
            </span>
          </button>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]" aria-label="复习与导入">
          <div className="border-2 border-ink bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="label-index">今日待复习</span>
                <p className="mt-1 text-[14px] text-ink-soft">
                  {dueCount > 0
                    ? `按真实学习记录，有 ${dueCount} 条内容已到复习时间。`
                    : '今天没有到期内容。继续练习会自动安排下一次复习。'}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onStart('flow', 'due')}
                  disabled={dueCount === 0}
                  className="border-2 border-ink bg-yellow px-3 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:bg-yellow-soft disabled:cursor-not-allowed disabled:opacity-40"
                >
                  FLOW 复习
                </button>
                <button
                  type="button"
                  onClick={() => onStart('type', 'due')}
                  disabled={dueCount === 0}
                  className="border-2 border-ink bg-ink px-3 py-1.5 text-[13px] font-semibold text-paper transition-colors hover:bg-klein disabled:cursor-not-allowed disabled:opacity-40"
                >
                  TYPE 强化
                </button>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-3 text-[12.5px] text-ink-muted">
              <span>
                薄弱（不认识/模糊）：<strong className="text-ink">{weakCount}</strong> 条
              </span>
              {weakItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => onStartItems('type', weakItems)}
                  className="font-semibold text-klein underline decoration-klein/40 underline-offset-2 hover:decoration-klein"
                >
                  薄弱词汇转 TYPE
                </button>
              )}
              <span>本设备语音：{prefs.ttsVoiceURI ? '已选择音色' : '自动选择英语音色'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenImport}
            className="group flex min-h-[132px] flex-col justify-between border-2 border-ink bg-paper p-4 text-left transition-colors hover:bg-yellow/25"
          >
            <div className="flex items-start justify-between gap-3">
              <span>
                <span className="label-index">我的内容</span>
                <span className="mt-1 block text-[15px] font-semibold text-ink">
                  导入词库与句库
                </span>
              </span>
              <IconImport size={20} />
            </div>
            <p className="text-[12.5px] leading-relaxed text-ink-muted">
              粘贴文本、CSV、JSON 或 Markdown。导入前可预览、检查重复并补齐释义。已导入{' '}
              {userItems.length} 条。
            </p>
            <span className="mt-2 text-[13px] font-semibold text-klein">打开导入 →</span>
          </button>
        </section>

        <section className="mt-8" aria-label="学习进度矩阵">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="editorial-title text-[19px] text-ink">学习进度矩阵</h2>
            <div className="flex flex-wrap items-center gap-3 text-[12px] text-ink-muted">
              <Legend className="bg-line" label={`未学 ${scopeCounts.none}`} />
              {scopeCounts.practiced > 0 && (
                <Legend className="bg-klein/35" label={`已练未自评 ${scopeCounts.practiced}`} />
              )}
              <Legend className="bg-vermilion" label={`不认识 ${scopeCounts.unknown}`} />
              <Legend className="bg-yellow" label={`模糊 ${scopeCounts.fuzzy}`} />
              <Legend className="bg-klein" label={`认识 ${scopeCounts.known}`} />
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-ink" />
                待复习 {scopeCounts.due}
              </span>
            </div>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-ink-muted">
            <p>
              {pack.title} · 每个色块对应一条真实内容，点击查看。共 {inScope.length} 条，每页{' '}
              {MATRIX_PAGE_SIZE} 条。
            </p>
            {pageCount > 1 && (
              <span className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMatrixPage((page) => Math.max(0, page - 1))}
                  disabled={safePage === 0}
                  className="border border-ink/30 px-2 py-0.5 hover:border-ink disabled:opacity-35"
                >
                  上一页
                </button>
                <span className="font-mono tabular-nums">
                  {safePage + 1} / {pageCount}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setMatrixPage((page) => Math.min(pageCount - 1, page + 1))
                  }
                  disabled={safePage >= pageCount - 1}
                  className="border border-ink/30 px-2 py-0.5 hover:border-ink disabled:opacity-35"
                >
                  下一页
                </button>
              </span>
            )}
          </div>
          <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-1 border-2 border-ink bg-surface p-2 md:grid-cols-[repeat(auto-fill,minmax(15px,1fr))] md:gap-[3px]">
            {matrixItems.map((item) => {
              const record = recordById.get(item.id)
              const state = record?.familiarity ?? null
              const hasStudied = Boolean(record && record.lastStudiedAt !== null)
              const visual = state ?? (hasStudied ? 'practiced' : 'none')
              const stateLabel = state
                ? FAMILIARITY_LABEL[state]
                : hasStudied
                  ? '已练习，未自评'
                  : '未学习'
              const due = isDue(record, now)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDetailId(item.id)}
                  data-state={visual}
                  title={`${item.term} · ${stateLabel}${due ? ' · 待复习' : ''}`}
                  aria-label={`${item.term}，${stateLabel}${due ? '，待复习' : ''}`}
                  className={cn(
                    'relative aspect-square w-full border border-ink/10 transition-transform hover:z-10 hover:scale-125',
                    state === 'unknown' && 'bg-vermilion',
                    state === 'fuzzy' && 'bg-yellow',
                    state === 'known' && 'bg-klein',
                    visual === 'practiced' && 'bg-klein/35',
                    visual === 'none' && 'bg-line',
                  )}
                >
                  {due && (
                    <span className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink ring-1 ring-paper" />
                  )}
                </button>
              )
            })}
            {matrixItems.length === 0 && (
              <p className="col-span-full py-6 text-center text-[13px] text-ink-muted">
                当前筛选没有内容，换一个内容类型或切换词库。
              </p>
            )}
          </div>
        </section>
      </div>

      {detailItem && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/35 p-0 md:items-center md:p-6">
          <div className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto border-2 border-ink bg-paper shadow-sheet">
            <div className="flex items-center justify-between border-b-2 border-ink px-4 py-2.5">
              <span className="label-index">条目详情</span>
              <button
                type="button"
                onClick={() => setDetailId(null)}
                aria-label="关闭详情"
                className="p-1 text-ink-soft hover:bg-yellow/40"
              >
                <IconClose size={16} />
              </button>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="editorial-title break-words text-[28px] leading-tight text-ink">
                    {detailItem.term}
                  </h3>
                  <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[13px] text-ink-muted">
                    {detailItem.phonetic && <span>/{detailItem.phonetic}/</span>}
                    {detailItem.pos && <span className="bg-yellow/50 px-1 text-ink">{detailItem.pos}</span>}
                    <span>{detailItem.kind === 'word' ? '单词' : detailItem.kind === 'phrase' ? '短语' : '句子'}</span>
                    {detailItem.difficulty && (
                      <span className="border border-line px-1">
                        {DIFFICULTY_LABEL[detailItem.difficulty]}
                      </span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const result = speak(detailItem.term, {
                      voiceURI: prefs.ttsVoiceURI,
                      rate: prefs.ttsRate,
                    })
                    if (!result.ok) window.alert(result.reason ?? '朗读不可用')
                  }}
                  aria-label="朗读"
                  className="flex shrink-0 items-center gap-1 border-2 border-ink px-2 py-1.5 text-[12px] text-ink hover:bg-yellow"
                >
                  <IconVolume size={14} /> 朗读
                </button>
              </div>

              <p className="mt-4 border-l-4 border-klein pl-3 text-[15px] leading-relaxed text-ink">
                {detailItem.meaning}
              </p>

              {detailItem.collocations && detailItem.collocations.length > 0 && (
                <div className="mt-3">
                  <span className="label-index">常见搭配</span>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">
                    {detailItem.collocations.join(' · ')}
                  </p>
                </div>
              )}

              {detailItem.example && (
                <div className="mt-3 border border-line bg-surface p-3">
                  <p className="text-[14px] leading-relaxed text-ink">{detailItem.example}</p>
                  {detailItem.exampleZh && (
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">{detailItem.exampleZh}</p>
                  )}
                </div>
              )}

              {detailItem.senses && detailItem.senses.length > 0 && (
                <div className="mt-3 border border-line bg-surface p-3">
                  <span className="label-index">其他语境义项</span>
                  {detailItem.senses.map((sense) => (
                    <div key={sense.packId} className="mt-1.5 border-t border-line pt-1.5 first:border-0 first:pt-0">
                      <span className="font-mono text-[11.5px] text-klein">
                        {sense.packId}
                      </span>
                      <p className="text-[13.5px] leading-relaxed text-ink">{sense.meaning}</p>
                      {sense.example && (
                        <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-muted">
                          {sense.example}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {detailItem.tags && detailItem.tags.length > 0 && (
                <p className="mt-3 flex flex-wrap gap-1 text-[11.5px] text-ink-muted">
                  {detailItem.tags.map((tag) => (
                    <span key={tag} className="border border-line px-1">
                      {tag}
                    </span>
                  ))}
                </p>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-3 text-[12.5px] text-ink-muted">
                <span>练习次数：<strong className="text-ink">{detailRecord?.exposures ?? 0}</strong></span>
                <span>拼写错误：<strong className="text-ink">{detailRecord?.spellingErrors ?? 0}</strong></span>
                <span>自评：<strong className="text-ink">{detailRecord?.familiarity ? FAMILIARITY_LABEL[detailRecord.familiarity] : '未自评'}</strong></span>
                <span>下次复习：<strong className="text-ink">{formatDue(detailRecord?.dueAt ?? null, now)}</strong></span>
              </div>

              <p className="mt-2 text-[11.5px] leading-relaxed text-ink-muted">
                来源：{detailItem.origin ?? '本项目原创编写'} · {detailItem.license ?? '原创内容，随项目使用'}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onStartItems('flow', [detailItem])
                    setDetailId(null)
                  }}
                  className="flex-1 border-2 border-ink bg-yellow px-3 py-2 text-[13px] font-semibold text-ink hover:bg-yellow-soft"
                >
                  FLOW 过这个词
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onStartItems('type', [detailItem])
                    setDetailId(null)
                  }}
                  className="flex-1 border-2 border-ink bg-ink px-3 py-2 text-[13px] font-semibold text-paper hover:bg-klein"
                >
                  TYPE 打这个词
                </button>
                <button
                  type="button"
                  onClick={() => setDetailId(null)}
                  className="border-2 border-ink px-3 py-2 text-[13px] text-ink-soft hover:bg-yellow/30"
                >
                  <IconArrowLeft size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={cn('h-2.5 w-2.5 border border-ink/20', className)} />
      {label}
    </span>
  )
}
