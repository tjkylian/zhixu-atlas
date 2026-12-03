import { useEffect, useMemo, useRef, useState } from 'react'
import type { EnItem, EnPrefs, TypingMode } from '../types/english'
import {
  addActiveTime,
  buildCells,
  charsMatch,
  computeMetrics,
  formatPercent,
  isComplete,
  type CharCell,
} from '../lib/english/typing'
import { recordTyping } from '../lib/english/repo'
import {
  cancelSpeak,
  listEnglishVoices,
  onVoicesChanged,
  speak,
  type EnglishVoice,
} from '../lib/english/speech'
import { playCorrect } from '../lib/english/sfx'
import { cn } from '../lib/utils'
import { IconArrowLeft, IconCheck, IconKeyboard, IconStar, IconStarFilled, IconVolume } from './icons'

interface TypeSessionProps {
  items: EnItem[]
  prefs: EnPrefs
  onPrefsChange: (patch: Partial<EnPrefs>) => void
  onExit: () => void
  onToast: (message: string) => void
  /** 从真实会话恢复：起始条目、已完成内容与本次会话统计 */
  startIndex?: number
  initialCompletedIds?: string[]
  initialSessionStats?: { keystrokes: number; errors: number }
  initialSessionDone?: boolean
  /** 每个条目开始或完成时上报，用于下次继续学习 */
  onProgress?: (state: {
    index: number
    itemId: string
    completedIds: string[]
    keystrokes: number
    errors: number
    done: boolean
  }) => void
  favoriteIds?: Set<string>
  onToggleFavorite?: (item: EnItem) => void
}

const MODE_LABEL: Record<TypingMode, string> = {
  follow: '跟打',
  hint: '提示默写',
  dictation: '完全默写',
}

export function TypeSession({
  items,
  prefs,
  onPrefsChange,
  onExit,
  onToast,
  startIndex = 0,
  initialCompletedIds,
  initialSessionStats,
  initialSessionDone = false,
  onProgress,
  favoriteIds,
  onToggleFavorite,
}: TypeSessionProps) {
  const initialIndex = Math.min(
    Math.max(0, startIndex),
    Math.max(0, items.length - 1),
  )
  const [index, setIndex] = useState(initialIndex)
  const [typed, setTyped] = useState('')
  const [itemErrors, setItemErrors] = useState(0)
  const [keystrokes, setKeystrokes] = useState(0)
  const [activeMs, setActiveMs] = useState(0)
  const [lastInputAt, setLastInputAt] = useState<number | null>(null)
  const [sessionKeystrokes, setSessionKeystrokes] = useState(
    initialSessionStats?.keystrokes ?? 0,
  )
  const [sessionErrors, setSessionErrors] = useState(
    initialSessionStats?.errors ?? 0,
  )
  const [completedIds, setCompletedIds] = useState<string[]>(
    initialCompletedIds ?? [],
  )
  const [phase, setPhase] = useState<'typing' | 'done'>('typing')
  const [sessionDone, setSessionDone] = useState(initialSessionDone)
  const [autoPaused, setAutoPaused] = useState(false)
  const [hintVisible, setHintVisible] = useState(false)
  const [showMeaning, setShowMeaning] = useState(false)
  const [composing, setComposing] = useState(false)
  const [focused, setFocused] = useState(true)
  const [note, setNote] = useState<string | null>(null)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [voices, setVoices] = useState<EnglishVoice[]>(() => listEnglishVoices())
  const [summary, setSummary] = useState<{ wpm: number | null; errors: number } | null>(
    null,
  )

  const inputRef = useRef<HTMLTextAreaElement>(null)
  const typedRef = useRef('')
  const composingRef = useRef(false)
  const recordedRef = useRef<string | null>(null)

  const item = items[index]
  const target = item?.term ?? ''
  const targetChars = useMemo(() => Array.from(target), [target])

  // 上报真实会话位置：条目切换、完成状态与会话统计都来自本组练习
  const progressRef = useRef(onProgress)
  progressRef.current = onProgress
  useEffect(() => {
    const current = items[index]
    if (!current) return
    progressRef.current?.({
      index,
      itemId: current.id,
      completedIds,
      keystrokes: sessionKeystrokes,
      errors: sessionErrors,
      done: sessionDone,
    })
  }, [items, index, completedIds, sessionKeystrokes, sessionErrors, sessionDone])

  useEffect(() => {
    const update = () => setVoices(listEnglishVoices())
    update()
    return onVoicesChanged(update)
  }, [])

  const prefsRef = useRef(prefs)
  prefsRef.current = prefs
  const autoSpokenRef = useRef<string | null>(null)
  const autoSpeakKey = item ? `${index}:${item.id}` : null

  // 遇到新词自动朗读一次；音色异步加载完成后可补读，失败不打断输入
  useEffect(() => {
    if (!item || !autoSpeakKey || voices.length === 0) return
    if (autoSpokenRef.current === autoSpeakKey) return
    const result = speak(item.term, {
      voiceURI: prefsRef.current.ttsVoiceURI,
      rate: prefsRef.current.ttsRate,
    })
    if (result.ok) autoSpokenRef.current = autoSpeakKey
  }, [item, autoSpeakKey, voices.length])

  // 离开练习时停止自动朗读，避免声音残留
  useEffect(() => () => cancelSpeak(), [])

  useEffect(() => {
    if (!note) return
    const timer = window.setTimeout(() => setNote(null), 2600)
    return () => window.clearTimeout(timer)
  }, [note])

  // 切换条目时重置当前条目输入，并保持自动聚焦
  useEffect(() => {
    setTyped('')
    typedRef.current = ''
    if (inputRef.current) inputRef.current.value = ''
    setItemErrors(0)
    setKeystrokes(0)
    setActiveMs(0)
    setLastInputAt(null)
    setPhase('typing')
    setHintVisible(false)
    setShowMeaning(false)
    setSummary(null)
    setNote(null)
    recordedRef.current = null
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    return () => window.clearTimeout(timer)
  }, [index])

  const maskMode: TypingMode = hintVisible ? 'follow' : prefs.typingMode
  const cells = useMemo(
    () => buildCells(target, typed, prefs.caseSensitive, maskMode),
    [target, typed, prefs.caseSensitive, maskMode],
  )
  const correctChars = cells.filter((cell) => cell.state === 'correct').length
  const metrics = computeMetrics({
    targetLength: targetChars.length,
    typedLength: Array.from(typed).length,
    correctChars,
    totalKeystrokes: keystrokes,
    totalErrors: itemErrors,
    activeMs,
  })

  const liveSessionKeystrokes = sessionKeystrokes + (phase === 'typing' ? keystrokes : 0)
  const liveSessionErrors = sessionErrors + (phase === 'typing' ? itemErrors : 0)
  const cumulativeAccuracy =
    liveSessionKeystrokes > 0
      ? Math.max(
          0,
          Math.min(1, (liveSessionKeystrokes - liveSessionErrors) / liveSessionKeystrokes),
        )
      : null

  const complete =
    item !== undefined && isComplete(target, typed, prefs.caseSensitive)

  // 完成时写入真实学习记录，并累计会话数据（每个条目只写一次）
  useEffect(() => {
    if (!item || !complete || phase !== 'typing') return
    if (recordedRef.current === item.id) return
    recordedRef.current = item.id
    playCorrect()
    setPhase('done')
    setSummary({ wpm: metrics.wpm, errors: itemErrors })
    setSessionKeystrokes((value) => value + keystrokes)
    setSessionErrors((value) => value + itemErrors)
    setCompletedIds((ids) => (ids.includes(item.id) ? ids : [...ids, item.id]))
    void recordTyping(
      item.id,
      { correct: true, spellingErrors: itemErrors },
      item.packId,
    ).catch(
      (reason: unknown) => {
        console.warn('保存打字记录失败，技术详情：', reason)
        setNote('学习记录未能保存，请稍后重试')
      },
    )
  }, [item, complete, phase, metrics.wpm, itemErrors, keystrokes])

  // 自动进入下一条；暂停或关闭自动切换时等待用户操作
  useEffect(() => {
    if (phase !== 'done' || sessionDone) return
    if (!prefs.autoAdvance || autoPaused) return
    const timer = window.setTimeout(() => {
      if (index >= items.length - 1) setSessionDone(true)
      else setIndex((value) => value + 1)
    }, 950)
    return () => window.clearTimeout(timer)
  }, [phase, sessionDone, prefs.autoAdvance, autoPaused, index, items.length])

  if (!item) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <p className="text-[14px] text-ink-muted">这一组没有可练习的内容。</p>
      </div>
    )
  }

  function syncInput() {
    if (inputRef.current && inputRef.current.value !== typedRef.current) {
      inputRef.current.value = typedRef.current
    }
  }

  /** 工具栏按钮点击后会抢走焦点，操作完立即把焦点还给输入区 */
  function refocusInput() {
    inputRef.current?.focus()
  }

  function applyValue(rawNext: string) {
    if (!item || phase === 'done') {
      syncInput()
      return
    }
    const previous = typedRef.current
    if (rawNext === previous) return
    if (!rawNext.startsWith(previous) && !previous.startsWith(rawNext)) {
      setNote('请把光标保持在末尾继续输入')
      syncInput()
      return
    }

    const now = Date.now()
    const nextActive = addActiveTime(activeMs, lastInputAt, now)
    setActiveMs(nextActive)
    setLastInputAt(now)

    let next = rawNext
    let addedKeystrokes = 0
    let addedErrors = 0

    if (next.length > target.length) {
      const overflow = next.length - target.length
      addedKeystrokes += overflow
      addedErrors += overflow
      next = next.slice(0, target.length)
      setNote('已到内容末尾，请退格检查错误')
    }

    if (next.length > previous.length) {
      const start = previous.length
      Array.from(next.slice(start)).forEach((char, offset) => {
        addedKeystrokes += 1
        if (!charsMatch(char, targetChars[start + offset] ?? '', prefs.caseSensitive)) {
          addedErrors += 1
        }
      })
    }

    if (addedKeystrokes > 0) {
      setKeystrokes((value) => value + addedKeystrokes)
    }
    if (addedErrors > 0) {
      setItemErrors((value) => value + addedErrors)
    }

    typedRef.current = next
    setTyped(next)
    syncInput()
  }

  function changeMode(mode: TypingMode) {
    if (prefs.typingMode === mode) return
    onPrefsChange({ typingMode: mode })
    resetItem()
  }

  function resetItem() {
    setTyped('')
    typedRef.current = ''
    if (inputRef.current) inputRef.current.value = ''
    setItemErrors(0)
    setKeystrokes(0)
    setActiveMs(0)
    setLastInputAt(null)
    setPhase('typing')
    setSummary(null)
    setHintVisible(false)
    recordedRef.current = null
    inputRef.current?.focus()
  }

  function goNext() {
    if (index >= items.length - 1) setSessionDone(true)
    else setIndex((value) => value + 1)
  }

  function goPrev() {
    if (index > 0) setIndex((value) => value - 1)
  }

  function skip() {
    if (index >= items.length - 1) setSessionDone(true)
    else setIndex((value) => value + 1)
  }

  function handleSpeak() {
    const result = speak(item.term, {
      voiceURI: prefs.ttsVoiceURI,
      rate: prefs.ttsRate,
    })
    if (!result.ok) {
      setNote(result.reason ?? '朗读不可用')
      onToast(result.reason ?? '朗读不可用')
    }
    refocusInput()
  }

  function restartSession() {
    setIndex(0)
    setSessionKeystrokes(0)
    setSessionErrors(0)
    setCompletedIds([])
    setSessionDone(false)
    setPhase('typing')
    setTyped('')
    typedRef.current = ''
    if (inputRef.current) inputRef.current.value = ''
    setItemErrors(0)
    setKeystrokes(0)
    setActiveMs(0)
    setLastInputAt(null)
    setSummary(null)
    setHintVisible(false)
    setShowMeaning(false)
    recordedRef.current = null
    inputRef.current?.focus()
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (composingRef.current) return
    if (event.key === 'Escape') {
      event.preventDefault()
      onExit()
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      skip()
      return
    }
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      goNext()
      return
    }
    if (event.key === 'Enter' && phase === 'done') {
      event.preventDefault()
      goNext()
      return
    }
    if (event.altKey) {
      const key = event.key.toLowerCase()
      if (key === 'r') {
        event.preventDefault()
        resetItem()
      } else if (key === 'm') {
        event.preventDefault()
        setShowMeaning((value) => !value)
      } else if (key === 'h') {
        event.preventDefault()
        setHintVisible((value) => !value)
      } else if (key === 'v') {
        event.preventDefault()
        handleSpeak()
      } else if (key === 'p') {
        event.preventDefault()
        setAutoPaused((value) => !value)
      } else if (key === 'j') {
        event.preventDefault()
        goPrev()
      } else if (key === 'l') {
        event.preventDefault()
        goNext()
      }
      return
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      const input = inputRef.current
      if (input) {
        const end = input.value.length
        input.setSelectionRange(end, end)
      }
    }
  }

  if (sessionDone) {
    const accuracy =
      sessionKeystrokes > 0
        ? Math.max(0, (sessionKeystrokes - sessionErrors) / sessionKeystrokes)
        : null
    return (
      <div className="flex h-full flex-col overflow-y-auto">
        <SessionHeader onExit={onExit} title="TYPE 打字背诵" />
        <div className="mx-auto flex w-full max-w-[620px] flex-1 flex-col justify-center px-4 py-10">
          <div className="border-2 border-ink bg-surface p-6 shadow-card">
            <span className="label-index">本组完成</span>
            <h2 className="editorial-title mt-2 text-[30px] leading-tight text-ink">
              {completedIds.length} / {items.length} 条
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t-2 border-ink pt-4">
              <Stat label="本组累计准确率" value={formatPercent(accuracy)} />
              <Stat label="累计拼写错误" value={String(sessionErrors)} />
              <Stat label="累计有效按键" value={String(sessionKeystrokes)} />
              <Stat label="完成条目" value={`${completedIds.length} 条`} />
            </div>
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-muted">
              记录已写入本机数据库。完成条目会根据真实结果安排下一次复习。
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={restartSession}
                className="border-2 border-ink bg-klein px-4 py-2 text-[13px] font-semibold text-paper hover:bg-klein-dark"
              >
                再来一组
              </button>
              <button
                type="button"
                onClick={onExit}
                className="border-2 border-ink px-4 py-2 text-[13px] text-ink hover:bg-yellow/30"
              >
                返回语境
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const groups = groupCells(cells)

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <SessionHeader
        onExit={onExit}
        title="TYPE 打字背诵"
        right={
          <>
            <span className="hidden font-mono text-[12px] text-ink-muted sm:inline">
              {index + 1} / {items.length}
            </span>
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => {
                  onToggleFavorite(item)
                  refocusInput()
                }}
                aria-pressed={Boolean(favoriteIds?.has(item.id))}
                aria-label={
                  favoriteIds?.has(item.id) ? '取消收藏当前内容' : '收藏当前内容'
                }
                title={
                  favoriteIds?.has(item.id) ? '已收藏，点击取消' : '收藏这条内容'
                }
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
            <button
              type="button"
              onClick={() => {
                setAutoPaused((value) => !value)
                refocusInput()
              }}
              aria-pressed={autoPaused}
              className={cn(
                'border px-2 py-1 text-[12px] transition-colors',
                autoPaused
                  ? 'border-vermilion bg-vermilion/10 text-vermilion'
                  : 'border-ink/30 text-ink-soft hover:border-ink',
              )}
            >
              自动切换 {autoPaused ? '已暂停' : '开启'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowShortcuts((value) => !value)
                refocusInput()
              }}
              className="border border-ink/30 px-2 py-1 text-[12px] text-ink-soft hover:border-ink"
            >
              快捷键
            </button>
          </>
        }
      />

      <div className="mx-auto w-full max-w-[880px] px-4 pb-16 pt-4 md:px-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
          {(['follow', 'hint', 'dictation'] as TypingMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => changeMode(mode)}
              aria-pressed={prefs.typingMode === mode}
              className={cn(
                'border-2 px-2.5 py-1 text-[12.5px] transition-colors',
                prefs.typingMode === mode
                  ? 'border-ink bg-ink text-paper'
                  : 'border-ink/25 text-ink-soft hover:border-ink/60',
              )}
            >
              {MODE_LABEL[mode]}
            </button>
          ))}
          <span className="h-4 w-px bg-line" />
          <button
            type="button"
            onClick={() => {
              onPrefsChange({ caseSensitive: !prefs.caseSensitive })
              resetItem()
            }}
            className="border border-ink/30 px-2 py-1 text-[12px] text-ink-soft hover:border-ink"
            title="切换大小写判定"
          >
            {prefs.caseSensitive ? 'Aa 区分大小写' : 'Aa 忽略大小写'}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowMeaning((value) => !value)
              refocusInput()
            }}
            aria-pressed={showMeaning}
            className={cn(
              'border px-2 py-1 text-[12px]',
              showMeaning
                ? 'border-klein bg-klein-soft text-klein-dark'
                : 'border-ink/30 text-ink-soft hover:border-ink',
            )}
          >
            释义 Alt+M
          </button>
          <button
            type="button"
            onClick={() => {
              setHintVisible((value) => !value)
              refocusInput()
            }}
            className="border border-ink/30 px-2 py-1 text-[12px] text-ink-soft hover:border-ink"
          >
            {hintVisible ? '隐藏提示' : '显示提示'} Alt+H
          </button>
          <button
            type="button"
            onClick={handleSpeak}
            disabled={voices.length === 0}
            title={voices.length === 0 ? '当前设备没有可用的英语语音' : '朗读当前内容'}
            className="flex items-center gap-1 border border-ink/30 px-2 py-1 text-[12px] text-ink-soft hover:border-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconVolume size={13} /> 朗读
          </button>
          <select
            value={prefs.ttsVoiceURI ?? ''}
            onChange={(event) => {
              onPrefsChange({ ttsVoiceURI: event.target.value || null })
              refocusInput()
            }}
            aria-label="英语音色"
            className="max-w-[132px] border border-ink/30 bg-surface px-1.5 py-1 text-[11.5px] text-ink-soft"
          >
            <option value="">自动英语音色</option>
            {voices.map((voice) => (
              <option key={voice.uri} value={voice.uri}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
          <label className="ml-auto flex items-center gap-1.5 text-[11.5px] text-ink-muted">
            语速
            <input
              type="range"
              min={0.7}
              max={1.3}
              step={0.05}
              value={prefs.ttsRate}
              onChange={(event) => onPrefsChange({ ttsRate: Number(event.target.value) })}
              className="w-20 accent-klein"
              aria-label="朗读语速"
            />
            <span className="w-8 font-mono tabular-nums">{prefs.ttsRate.toFixed(2)}</span>
          </label>
        </div>

        {voices.length === 0 && (
          <p className="mt-2 border-l-4 border-yellow bg-yellow/20 px-2.5 py-1.5 text-[12px] text-ink-soft">
            当前设备未提供英语语音，朗读不可用。语音来自系统，部分音色可能需要网络。
          </p>
        )}

        {showShortcuts && (
          <div className="mt-2 border border-ink/25 bg-surface p-3 text-[12px] leading-relaxed text-ink-soft">
            <p className="font-semibold text-ink">键盘操作</p>
            <p className="mt-1">
              Tab 跳过 · Ctrl/⌘+Enter 下一条 · Alt+J / Alt+L 上一条 / 下一条 · Alt+R 重新练习 ·
              Alt+M 释义 · Alt+H 提示 · Alt+V 朗读 · Alt+P 暂停自动切换 · Esc 返回
            </p>
            <p className="mt-1 text-ink-muted">
              输入框始终聚焦；粘贴被禁用，避免跳过逐字输入。中文输入法的组合内容不会计入成绩。
            </p>
          </div>
        )}

        <div
          className="relative mt-4 cursor-text border-2 border-ink bg-surface p-4 shadow-card md:p-6"
          onClick={() => inputRef.current?.focus()}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="label-index">
              {item.kind === 'sentence'
                ? '句子'
                : item.kind === 'phrase'
                  ? '短语'
                  : '单词'}{' '}
              · {MODE_LABEL[prefs.typingMode]}
            </span>
            <span className="font-mono text-[12px] tabular-nums text-ink-muted">
              完成 {completedIds.length} / {items.length}
              {initialIndex > 0 && ` · 从第 ${initialIndex + 1} 条继续`}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {item.phonetic && (
              <span className="font-mono text-[13px] text-ink-muted">/{item.phonetic}/</span>
            )}
            {item.pos && (
              <span className="bg-yellow/50 px-1 font-mono text-[12px] text-ink">{item.pos}</span>
            )}
            {phase === 'done' && (
              <span className="flex items-center gap-1 text-[12px] font-semibold text-klein">
                <IconCheck size={13} /> 已完成
              </span>
            )}
          </div>

          <div
            className="mt-3 whitespace-pre-wrap break-words font-display text-[clamp(25px,4.2vw,46px)] font-semibold leading-[1.5] tracking-[-0.01em]"
            aria-label={`待输入内容：${target}`}
            aria-live="polite"
          >
            {groups.map((group, groupIndex) =>
              group.space ? (
                <span
                  key={`space-${groupIndex}`}
                  className={cn(
                    'inline-block w-[0.34em] border-b-2 align-baseline',
                    spaceClass(group.cell),
                  )}
                >
                  {'\u00A0'}
                </span>
              ) : (
                <span key={`word-${groupIndex}`} className="inline-block whitespace-nowrap">
                  {group.cells.map((cell, cellIndex) => (
                    <span
                      key={cellIndex}
                      className={cn(
                        'inline-block',
                        charClass(cell),
                        !cell.visible && 'select-none',
                      )}
                    >
                      {cell.visible ? cell.char : cell.char}
                    </span>
                  ))}
                </span>
              ),
            )}
          </div>

          {!focused && phase === 'typing' && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                inputRef.current?.focus()
              }}
              className="mt-3 border-2 border-klein bg-klein-soft px-3 py-1.5 text-[12.5px] font-semibold text-klein-dark"
            >
              输入已暂停 · 点击继续
            </button>
          )}

          {showMeaning && (
            <div className="mt-4 border-t border-line pt-3">
              <p className="text-[15px] leading-relaxed text-ink">{item.meaning}</p>
              {item.collocations && item.collocations.length > 0 && (
                <p className="mt-1 text-[13px] text-ink-soft">
                  搭配：{item.collocations.join(' · ')}
                </p>
              )}
              {item.example && (
                <p className="mt-1.5 text-[13px] text-ink-muted">
                  {item.example}
                  {item.exampleZh ? ` — ${item.exampleZh}` : ''}
                </p>
              )}
            </div>
          )}

          {composing && (
            <p className="mt-3 text-[12px] text-vermilion">
              正在使用组合输入。中文组合内容不会计入成绩，请切换到英文输入法。
            </p>
          )}

          {phase === 'done' && (
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t-2 border-klein pt-3">
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-klein">
                <IconCheck size={15} /> 完成
              </span>
              <span className="text-[12.5px] text-ink-soft">
                本词拼写错误 {summary?.errors ?? 0} · 有效速度{' '}
                {summary?.wpm === null || summary?.wpm === undefined
                  ? '—'
                  : `${Math.round(summary.wpm)} WPM`}
              </span>
              {prefs.autoAdvance && !autoPaused ? (
                <span className="ml-auto text-[12px] text-ink-muted">即将进入下一条…</span>
              ) : (
                <button
                  type="button"
                  onClick={goNext}
                  className="ml-auto border-2 border-ink bg-ink px-3 py-1.5 text-[12.5px] font-semibold text-paper hover:bg-klein"
                >
                  下一条 →
                </button>
              )}
            </div>
          )}

          <textarea
            ref={inputRef}
            aria-label="英文输入区"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            inputMode="text"
            className="absolute left-3 top-3 h-8 w-[60%] resize-none border-0 bg-transparent p-0 text-transparent caret-transparent outline-none"
            style={{ opacity: 0.01 }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={handleKeyDown}
            onCompositionStart={() => {
              composingRef.current = true
              setComposing(true)
            }}
            onCompositionEnd={(event) => {
              composingRef.current = false
              setComposing(false)
              const data = event.data ?? ''
              if (/^[\x20-\x7e]+$/.test(data)) {
                applyValue(typedRef.current + data)
              } else if (data) {
                setNote('检测到中文输入法，已忽略组合内容')
              }
              syncInput()
            }}
            onChange={(event) => {
              if (composingRef.current) return
              applyValue(event.target.value)
            }}
            onPaste={(event) => {
              event.preventDefault()
              setNote('练习中不支持粘贴，请逐字输入')
            }}
            onDrop={(event) => {
              event.preventDefault()
              setNote('练习中不支持拖放文本，请逐字输入')
            }}
          />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric label="进度" value={formatPercent(metrics.progress)}>
            <div className="mt-1 h-1 w-full bg-line">
              <div
                className="h-1 bg-klein transition-[width] duration-150"
                style={{ width: `${Math.round(metrics.progress * 100)}%` }}
              />
            </div>
          </Metric>
          <Metric label="当前正确率" value={formatPercent(metrics.currentAccuracy)} />
          <Metric label="本组累计准确率" value={formatPercent(cumulativeAccuracy)} />
          <Metric
            label="拼写错误"
            value={String(itemErrors)}
            hint={sessionErrors > 0 ? `累计 ${sessionErrors}` : undefined}
          />
          <Metric
            label="有效速度"
            value={metrics.wpm === null ? '—' : `${Math.round(metrics.wpm)} WPM`}
            hint={metrics.wpm === null ? '输入 3 秒后开始统计' : `${(activeMs / 1000).toFixed(1)} 秒`}
          />
          <Metric label="本词按键" value={String(keystrokes)} />
          <Metric label="本组完成" value={`${completedIds.length} / ${items.length}`} />
          <Metric label="输入模式" value={MODE_LABEL[prefs.typingMode]} />
        </div>

        {note && (
          <p role="status" className="mt-3 border-l-4 border-vermilion bg-vermilion/10 px-2.5 py-1.5 text-[12.5px] text-ink-soft">
            {note}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
          <button
            type="button"
            onClick={resetItem}
            className="border-2 border-ink px-3 py-1.5 text-[12.5px] text-ink hover:bg-yellow/30"
          >
            重新练习
          </button>
          <button
            type="button"
            onClick={skip}
            className="border-2 border-ink/30 px-3 py-1.5 text-[12.5px] text-ink-soft hover:border-ink"
          >
            跳过
          </button>
          <button
            type="button"
            onClick={goPrev}
            disabled={index === 0}
            className="border-2 border-ink/30 px-3 py-1.5 text-[12.5px] text-ink-soft hover:border-ink disabled:cursor-not-allowed disabled:opacity-35"
          >
            ← 上一条
          </button>
          <button
            type="button"
            onClick={goNext}
            className="border-2 border-ink/30 px-3 py-1.5 text-[12.5px] text-ink-soft hover:border-ink"
          >
            下一条 →
          </button>
          <span className="ml-auto flex items-center gap-1.5 text-[12px] text-ink-muted">
            <IconKeyboard size={14} /> Tab 跳过 · Esc 返回
          </span>
        </div>
      </div>
    </div>
  )
}

function SessionHeader({
  onExit,
  title,
  right,
}: {
  onExit: () => void
  title: string
  right?: React.ReactNode
}) {
  return (
    <div className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b-2 border-ink bg-paper px-3 md:px-5">
      <button
        type="button"
        onClick={onExit}
        aria-label="返回语境首页"
        className="-ml-1 flex items-center gap-1 border border-ink/20 px-2 py-1 text-[12px] text-ink-soft hover:bg-yellow"
      >
        <IconArrowLeft size={14} /> 语境
      </button>
      <span className="font-mono text-[12px] tracking-[0.12em] text-ink">TYPE · {title}</span>
      <div className="ml-auto flex items-center gap-2">{right}</div>
    </div>
  )
}

function Metric({
  label,
  value,
  hint,
  children,
}: {
  label: string
  value: string
  hint?: string
  children?: React.ReactNode
}) {
  return (
    <div className="border border-line bg-surface px-2.5 py-2">
      <span className="block text-[11.5px] text-ink-muted">{label}</span>
      <span className="mt-0.5 block font-display text-[17px] font-bold tabular-nums leading-tight text-ink">
        {value}
      </span>
      {hint && <span className="text-[10.5px] text-ink-muted">{hint}</span>}
      {children}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="block text-[11.5px] text-ink-muted">{label}</span>
      <span className="mt-0.5 block font-display text-[20px] font-bold text-ink">{value}</span>
    </div>
  )
}

interface CellGroup {
  space: boolean
  cell: CharCell
  cells: CharCell[]
}

function groupCells(cells: CharCell[]): CellGroup[] {
  const groups: CellGroup[] = []
  let word: CharCell[] = []
  cells.forEach((cell) => {
    if (cell.char === ' ') {
      if (word.length > 0) {
        groups.push({ space: false, cell, cells: word })
        word = []
      }
      groups.push({ space: true, cell, cells: [] })
    } else {
      word.push(cell)
    }
  })
  if (word.length > 0) {
    groups.push({ space: false, cell: cells[cells.length - 1], cells: word })
  }
  return groups
}

function charClass(cell: CharCell): string {
  if (!cell.visible) {
    if (cell.state === 'current') return 'text-transparent bg-yellow/40 border-b-[3px] border-ink'
    if (cell.state === 'wrong') return 'text-transparent bg-vermilion/15 border-b-2 border-vermilion'
    if (cell.state === 'correct') return 'text-transparent border-b-2 border-klein/50'
    return 'text-transparent border-b-2 border-line'
  }
  if (cell.state === 'correct') return 'text-klein'
  if (cell.state === 'wrong') return 'text-vermilion bg-vermilion/10 border-b-2 border-vermilion'
  if (cell.state === 'current') return 'text-ink bg-yellow/35 border-b-[3px] border-ink'
  return 'text-ink-muted/45'
}

function spaceClass(cell: CharCell): string {
  if (cell.state === 'correct') return 'border-klein'
  if (cell.state === 'wrong') return 'border-vermilion bg-vermilion/20'
  if (cell.state === 'current') return 'border-ink bg-yellow/40'
  return 'border-line'
}
