import { useEffect, useRef, useState } from 'react'
import type { EnItem, EnPrefs, EnRecord, Familiarity } from '../types/english'
import { getRecord, recordRating, restoreRecord } from '../lib/english/repo'
import {
  listEnglishVoices,
  onVoicesChanged,
  speak,
  type EnglishVoice,
} from '../lib/english/speech'
import { FAMILIARITY_LABEL, formatDue } from '../lib/english/review'
import { playComplete, playRating, playReveal, playUndo } from '../lib/english/sfx'
import { cn } from '../lib/utils'
import { IconArrowLeft, IconCheck, IconStar, IconStarFilled, IconUndo, IconVolume, IconVolumeOff } from './icons'

interface FlowSessionProps {
  items: EnItem[]
  records: EnRecord[]
  prefs: EnPrefs
  onPrefsChange: (patch: Partial<EnPrefs>) => void
  onExit: () => void
  onStartTyping: (items: EnItem[]) => void
  onToast: (message: string) => void
  startIndex?: number
  initialCounts?: { unknown: number; fuzzy: number; known: number }
  initialWeakIds?: string[]
  initialDone?: boolean
  onProgress?: (state: {
    index: number
    itemId: string
    counts: { unknown: number; fuzzy: number; known: number }
    weakIds: string[]
    done: boolean
  }) => void
  favoriteIds?: Set<string>
  onToggleFavorite?: (item: EnItem) => void
}

interface RatingEntry {
  itemId: string
  previous: EnRecord | undefined
  rating: Familiarity
  index: number
}

const RATING_ORDER: Familiarity[] = ['unknown', 'fuzzy', 'known']

export function FlowSession({
  items,
  records,
  prefs,
  onPrefsChange,
  onExit,
  onStartTyping,
  onToast,
  startIndex = 0,
  initialCounts,
  initialWeakIds,
  initialDone = false,
  onProgress,
  favoriteIds,
  onToggleFavorite,
}: FlowSessionProps) {
  const initialIndex = Math.min(
    Math.max(0, startIndex),
    Math.max(0, items.length - 1),
  )
  const [index, setIndex] = useState(initialIndex)
  const [revealed, setRevealed] = useState(false)
  const [counts, setCounts] = useState<Record<Familiarity, number>>(
    initialCounts ?? {
      unknown: 0,
      fuzzy: 0,
      known: 0,
    },
  )
  const [weakIds, setWeakIds] = useState<string[]>(initialWeakIds ?? [])
  const [history, setHistory] = useState<RatingEntry[]>([])
  const [locked, setLocked] = useState(false)
  const [sessionDone, setSessionDone] = useState(initialDone)
  const [note, setNote] = useState<string | null>(null)
  const [voices, setVoices] = useState<EnglishVoice[]>(() => listEnglishVoices())

  const item = items[index]
  const recordById = new Map(records.map((record) => [record.itemId, record]))
  const itemRecord = item ? recordById.get(item.id) : undefined
  const soundEnabled = prefs.sound !== false

  const progressRef = useRef(onProgress)
  progressRef.current = onProgress
  useEffect(() => {
    const current = items[index]
    if (!current) return
    progressRef.current?.({
      index,
      itemId: current.id,
      counts,
      weakIds,
      done: sessionDone,
    })
  }, [items, index, counts, weakIds, sessionDone])

  useEffect(() => {
    const update = () => setVoices(listEnglishVoices())
    update()
    return onVoicesChanged(update)
  }, [])

  useEffect(() => {
    if (!note) return
    const timer = window.setTimeout(() => setNote(null), 2400)
    return () => window.clearTimeout(timer)
  }, [note])

  function handleSpeak(text: string) {
    const result = speak(text, { voiceURI: prefs.ttsVoiceURI, rate: prefs.ttsRate })
    if (!result.ok) {
      setNote(result.reason ?? '朗读不可用')
      onToast(result.reason ?? '朗读不可用')
    }
  }

  function toggleReveal() {
    const next = !revealed
    if (next && soundEnabled) playReveal()
    setRevealed(next)
  }

  function toggleSound() {
    const next = !soundEnabled
    onPrefsChange({ sound: next })
    if (next) playReveal()
  }

  async function rate(familiarity: Familiarity) {
    if (!item || locked || sessionDone) return
    setLocked(true)
    try {
      const previous = await getRecord(item.id)
      await recordRating(item.id, familiarity, item.packId)
      const entry: RatingEntry = {
        itemId: item.id,
        previous,
        rating: familiarity,
        index,
      }
      setHistory((value) => [...value, entry])
      setCounts((value) => ({ ...value, [familiarity]: value[familiarity] + 1 }))
      if (familiarity !== 'known') {
        setWeakIds((ids) => (ids.includes(item.id) ? ids : [...ids, item.id]))
      }
      if (index >= items.length - 1) {
        setSessionDone(true)
        if (soundEnabled) playComplete()
      } else {
        setIndex(index + 1)
        setRevealed(false)
        if (soundEnabled) playRating(familiarity)
      }
    } catch (reason) {
      console.warn('保存熟悉程度失败，技术详情：', reason)
      setNote('判断未能保存，请重试')
    } finally {
      setLocked(false)
    }
  }

  async function undo() {
    const last = history[history.length - 1]
    if (!last || locked) return
    setLocked(true)
    try {
      await restoreRecord(last.itemId, last.previous)
      setHistory((value) => value.slice(0, -1))
      setCounts((value) => ({
        ...value,
        [last.rating]: Math.max(0, value[last.rating] - 1),
      }))
      setWeakIds((ids) => ids.filter((id) => id !== last.itemId))
      setSessionDone(false)
      setIndex(last.index)
      setRevealed(true)
      setNote('已撤销上一次判断，记录已恢复')
      if (soundEnabled) playUndo()
    } catch (reason) {
      console.warn('撤销判断失败，技术详情：', reason)
      setNote('撤销失败，记录没有变化')
    } finally {
      setLocked(false)
    }
  }

  function transferCurrent() {
    if (!item) return
    onStartTyping([item])
  }

  function transferWeak() {
    if (weakIds.length === 0) return
    const list = weakIds
      .map((id) => items.find((row) => row.id === id))
      .filter((row): row is EnItem => Boolean(row))
    onStartTyping(list.slice(0, 12))
  }

  function restartSession() {
    setIndex(0)
    setRevealed(false)
    setCounts({ unknown: 0, fuzzy: 0, known: 0 })
    setWeakIds([])
    setHistory([])
    setSessionDone(false)
    setNote(null)
  }

  const handlerRef = useRef<(event: KeyboardEvent) => void>(() => {})
  handlerRef.current = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
    if (event.ctrlKey || event.metaKey) return
    if (event.key === 'Escape') {
      event.preventDefault()
      onExit()
      return
    }
    if (event.altKey) {
      const key = event.key.toLowerCase()
      if (key === 'v' && item) {
        event.preventDefault()
        handleSpeak(item.term)
      } else if (key === 't') {
        event.preventDefault()
        transferCurrent()
      }
      return
    }
    if (event.key === 'Backspace') {
      event.preventDefault()
      void undo()
      return
    }
    if (sessionDone) return
    if (event.key === ' ') {
      event.preventDefault()
      toggleReveal()
      return
    }
    if (event.key === '1') {
      event.preventDefault()
      void rate('unknown')
    } else if (event.key === '2') {
      event.preventDefault()
      void rate('fuzzy')
    } else if (event.key === '3') {
      event.preventDefault()
      void rate('known')
    }
  }

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handlerRef.current(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  if (!item) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <p className="text-[14px] text-ink-muted">这一组没有可学习的内容。</p>
      </div>
    )
  }

  const termSize =
    item.term.length > 52
      ? 'text-[clamp(20px,2.8vw,32px)]'
      : item.term.length > 24
        ? 'text-[clamp(26px,4vw,44px)]'
        : 'text-[clamp(38px,6.4vw,68px)]'

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b-2 border-ink bg-paper px-3 md:px-5">
        <button
          type="button"
          onClick={onExit}
          aria-label="返回语境首页"
          className="-ml-1 flex items-center gap-1 border border-ink/20 px-2 py-1 text-[12px] text-ink-soft hover:bg-yellow"
        >
          <IconArrowLeft size={14} /> 语境
        </button>
        <span className="font-mono text-[12px] tracking-[0.12em] text-ink">FLOW · 快速过词</span>
        <span className="ml-auto hidden font-mono text-[12px] text-ink-muted sm:inline">
          {sessionDone ? '本组完成' : `${index + 1} / ${items.length}`}
          {initialIndex > 0 && !sessionDone ? ` · 继续` : ''}
        </span>
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(item)}
            aria-pressed={Boolean(favoriteIds?.has(item.id))}
            aria-label={favoriteIds?.has(item.id) ? '取消收藏当前内容' : '收藏当前内容'}
            title={favoriteIds?.has(item.id) ? '已收藏，点击取消' : '收藏这条内容'}
            className={cn(
              'flex items-center gap-1 border px-2 py-1 text-[12px] transition-colors',
              favoriteIds?.has(item.id)
                ? 'border-ink bg-yellow text-ink'
                : 'border-ink/30 text-ink-soft hover:border-ink',
            )}
          >
            {favoriteIds?.has(item.id) ? (
              <IconStarFilled size={12} />
            ) : (
              <IconStar size={12} />
            )}
            收藏
          </button>
        )}
        <select
          value={prefs.ttsVoiceURI ?? ''}
          onChange={(event) => onPrefsChange({ ttsVoiceURI: event.target.value || null })}
          aria-label="英语音色"
          className="max-w-[120px] border border-ink/30 bg-surface px-1 py-0.5 text-[11px] text-ink-soft"
        >
          <option value="">自动音色</option>
          {voices.map((voice) => (
            <option key={voice.uri} value={voice.uri}>
              {voice.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={undo}
          disabled={history.length === 0 || locked}
          className="border border-ink/30 px-2 py-1 text-[12px] text-ink-soft hover:border-ink disabled:cursor-not-allowed disabled:opacity-35"
        >
          撤销
        </button>
      </div>

      <div className="mx-auto w-full max-w-[760px] flex-1 px-4 pb-14 pt-4 md:px-6">
        {sessionDone ? (
          <div className="border-2 border-ink bg-surface p-6 shadow-card">
            <span className="label-index">本组完成</span>
            <h2 className="editorial-title mt-1.5 text-[30px] leading-tight text-ink">
              已判断 {counts.unknown + counts.fuzzy + counts.known} / {items.length} 条
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="border-2 border-vermilion bg-vermilion/10 p-3">
                <span className="text-[12px] text-ink-soft">不认识</span>
                <span className="mt-1 block font-display text-[24px] font-black text-vermilion">
                  {counts.unknown}
                </span>
              </div>
              <div className="border-2 border-yellow-dark bg-yellow/25 p-3">
                <span className="text-[12px] text-ink-soft">模糊</span>
                <span className="mt-1 block font-display text-[24px] font-black text-ink">
                  {counts.fuzzy}
                </span>
              </div>
              <div className="border-2 border-klein bg-klein/10 p-3">
                <span className="text-[12px] text-ink-soft">认识</span>
                <span className="mt-1 block font-display text-[24px] font-black text-klein">
                  {counts.known}
                </span>
              </div>
            </div>
            <p className="mt-4 border-t border-line pt-3 text-[12.5px] leading-relaxed text-ink-muted">
              「不认识」与「模糊」已按真实判定进入复习队列；「认识」只是自评，不等于已经掌握。
              学习记录已保存到本机数据库。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {weakIds.length > 0 && (
                <button
                  type="button"
                  onClick={transferWeak}
                  className="border-2 border-ink bg-klein px-4 py-2 text-[13px] font-semibold text-paper hover:bg-klein-dark"
                >
                  薄弱 {weakIds.length} 条转 TYPE
                </button>
              )}
              <button
                type="button"
                onClick={restartSession}
                className="border-2 border-ink px-4 py-2 text-[13px] text-ink hover:bg-yellow/30"
              >
                再来一组
              </button>
              <button
                type="button"
                onClick={undo}
                disabled={history.length === 0 || locked}
                className="border-2 border-ink/30 px-4 py-2 text-[13px] text-ink-soft hover:border-ink disabled:opacity-35"
              >
                撤销上一次
              </button>
              <button
                type="button"
                onClick={onExit}
                className="border-2 border-ink/30 px-4 py-2 text-[13px] text-ink-soft hover:border-ink"
              >
                返回语境
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="label-index">
                {item.kind === 'sentence' ? '句子' : item.kind === 'phrase' ? '短语' : '单词'} ·{' '}
                {index + 1} / {items.length}
                {initialIndex > 0 && ` · 从第 ${initialIndex + 1} 条继续`}
              </span>
              <div className="flex items-center gap-2 text-[11.5px] text-ink-muted">
                {RATING_ORDER.map((key) => (
                  <span key={key} className="flex items-center gap-1">
                    <span
                      className={cn(
                        'h-2 w-2',
                        key === 'unknown' && 'bg-vermilion',
                        key === 'fuzzy' && 'bg-yellow',
                        key === 'known' && 'bg-klein',
                      )}
                    />
                    {FAMILIARITY_LABEL[key]} {counts[key]}
                  </span>
                ))}
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={toggleReveal}
              aria-label={revealed ? '收起释义' : '展开释义'}
              className="mt-3 flex min-h-[340px] cursor-pointer flex-col border-2 border-ink bg-surface p-5 shadow-card transition-colors hover:border-klein/60 md:p-7"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className={cn('editorial-title break-words leading-[1.15] text-ink', termSize)}>
                    {item.term}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[13px] text-ink-muted">
                    {item.phonetic && <span>/{item.phonetic}/</span>}
                    {item.pos && <span className="bg-yellow/50 px-1 text-ink">{item.pos}</span>}
                    {item.source === 'user' && (
                      <span className="border border-line px-1 text-[11px]">导入</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    handleSpeak(item.term)
                  }}
                  disabled={voices.length === 0}
                  title={voices.length === 0 ? '当前设备没有可用的英语语音' : '朗读'}
                  className="flex shrink-0 items-center gap-1 border-2 border-ink px-2 py-1.5 text-[12px] text-ink hover:bg-yellow disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <IconVolume size={14} /> 朗读
                </button>
              </div>

              {itemRecord?.familiarity && (
                <p className="mt-3 text-[11.5px] text-ink-muted">
                  上次自评：{FAMILIARITY_LABEL[itemRecord.familiarity]} · 下次复习：{' '}
                  {formatDue(itemRecord.dueAt, Date.now())}
                </p>
              )}

              {revealed ? (
                <div className="mt-4 animate-rise border-t-2 border-klein pt-4">
                  <p className="text-[18px] leading-relaxed text-ink">{item.meaning}</p>
                  {item.collocations && item.collocations.length > 0 && (
                    <p className="mt-2 text-[13px] text-ink-soft">
                      常见搭配：{item.collocations.join(' · ')}
                    </p>
                  )}
                  {item.example && (
                    <div className="mt-3 border border-line bg-paper p-3">
                      <p className="text-[14px] leading-relaxed text-ink">{item.example}</p>
                      {item.exampleZh && (
                        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                          {item.exampleZh}
                        </p>
                      )}
                    </div>
                  )}
                  {!item.example && item.kind !== 'word' && (
                    <p className="mt-3 text-[12px] text-ink-muted">这条内容没有额外例句。</p>
                  )}
                  <p className="mt-3 text-[11.5px] text-ink-muted">
                    点击卡片或按空格收起。认识只是自评，系统仍会按记录安排复习。
                  </p>
                </div>
              ) : (
                <div className="mt-5 flex flex-1 flex-col justify-end">
                  <p className="border-t border-line pt-3 text-[12.5px] text-ink-muted">
                    释义默认隐藏 · 点击卡片或按 <kbd className="border border-line px-1 font-mono">空格</kbd>{' '}
                    展开释义、搭配与例句
                  </p>
                </div>
              )}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => void rate('unknown')}
                disabled={locked}
                className="flex min-h-[54px] flex-col items-start justify-center border-2 border-ink bg-vermilion px-3 py-2 text-left text-paper transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                <span className="font-mono text-[11px] text-paper/75">1</span>
                <span className="text-[14px] font-bold">不认识</span>
              </button>
              <button
                type="button"
                onClick={() => void rate('fuzzy')}
                disabled={locked}
                className="flex min-h-[54px] flex-col items-start justify-center border-2 border-ink bg-yellow px-3 py-2 text-left text-ink transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                <span className="font-mono text-[11px] text-ink/60">2</span>
                <span className="text-[14px] font-bold">模糊</span>
              </button>
              <button
                type="button"
                onClick={() => void rate('known')}
                disabled={locked}
                className="flex min-h-[54px] flex-col items-start justify-center border-2 border-ink bg-klein px-3 py-2 text-left text-paper transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                <span className="font-mono text-[11px] text-paper/75">3</span>
                <span className="text-[14px] font-bold">认识</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
              <button
                type="button"
                onClick={undo}
                disabled={history.length === 0 || locked}
                className="flex items-center gap-1 border-2 border-ink/30 px-2.5 py-1.5 text-[12px] text-ink-soft hover:border-ink disabled:cursor-not-allowed disabled:opacity-35"
              >
                <IconUndo size={13} /> 撤销上一次
              </button>
              <button
                type="button"
                onClick={transferCurrent}
                className="border-2 border-ink/30 px-2.5 py-1.5 text-[12px] text-ink-soft hover:border-ink"
              >
                当前词转 TYPE
              </button>
              {weakIds.length > 0 && (
                <button
                  type="button"
                  onClick={transferWeak}
                  className="border-2 border-klein bg-klein-soft px-2.5 py-1.5 text-[12px] font-semibold text-klein-dark hover:bg-klein hover:text-paper"
                >
                  薄弱 {weakIds.length} 条转 TYPE
                </button>
              )}
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? '关闭音效' : '开启音效'}
                title={soundEnabled ? '音效已开启，点击关闭' : '音效已关闭，点击开启'}
                className={cn(
                  'flex items-center gap-1 border-2 px-2.5 py-1.5 text-[12px]',
                  soundEnabled
                    ? 'border-ink/30 text-ink-soft hover:border-ink'
                    : 'border-ink/20 text-ink-muted/70',
                )}
              >
                {soundEnabled ? <IconVolume size={13} /> : <IconVolumeOff size={13} />}
                <span className={cn(!soundEnabled && 'line-through')}>音效</span>
              </button>
              <span className="ml-auto flex items-center gap-1 text-[11.5px] text-ink-muted">
                <IconCheck size={13} /> 空格展开 · 1 / 2 / 3 判断 · 退格撤销
              </span>
            </div>

            {voices.length === 0 && (
              <p className="mt-2 border-l-4 border-yellow bg-yellow/20 px-2.5 py-1.5 text-[12px] text-ink-soft">
                当前设备未提供英语语音，朗读不可用。系统语音可能依赖网络，不保证离线。
              </p>
            )}
            {note && (
              <p role="status" className="mt-2 border-l-4 border-klein bg-klein-soft px-2.5 py-1.5 text-[12px] text-ink-soft">
                {note}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
