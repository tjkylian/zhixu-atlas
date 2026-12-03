import { useEffect, useMemo, useRef, useState } from 'react'
import type { EnItem } from '../types/english'
import { recordTyping } from '../lib/english/repo'
import {
  cancelSpeak,
  listEnglishVoices,
  onVoicesChanged,
  speak,
} from '../lib/english/speech'
import { cn } from '../lib/utils'
import { IconArrowLeft, IconClose, IconVolume } from './icons'

type Mode = 'cloze' | 'listen'

interface EnglishContextPracticeProps {
  items: EnItem[]
  packId: string
  mode: Mode
  onExit: () => void
}

const MODE_META: Record<Mode, { index: string; en: string; zh: string }> = {
  cloze: { index: '03 / 语境补全', en: 'CLOZE', zh: '语境填空' },
  listen: { index: '04 / 听音拼写', en: 'LISTEN', zh: '听音默写' },
}

/** 把例句中的目标词替换为下划线，返回前后两段 */
function splitExample(example: string, term: string) {
  const index = example.toLowerCase().indexOf(term.toLowerCase())
  if (index < 0) return null
  return {
    before: example.slice(0, index),
    after: example.slice(index + term.length),
  }
}

function normalize(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLowerCase()
}

export function EnglishContextPractice({
  items,
  packId,
  mode,
  onExit,
}: EnglishContextPracticeProps) {
  const queue = useMemo(() => {
    const usable = items.filter((item) => {
      if (!item.term.trim()) return false
      if (mode === 'listen') return true
      return Boolean(item.example && splitExample(item.example, item.term))
    })
    return usable.slice(0, 30)
  }, [items, mode])

  const meta = MODE_META[mode]
  const [index, setIndex] = useState(0)
  const [value, setValue] = useState('')
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [voices, setVoices] = useState(() => listEnglishVoices())
  const inputRef = useRef<HTMLInputElement>(null)
  const nextTimerRef = useRef<number | null>(null)

  const item = queue[index] ?? null
  const canSpeak = voices.length > 0
  const prompt = mode === 'cloze' && item?.example
    ? splitExample(item.example, item.term)
    : null

  useEffect(() => {
    const sync = () => setVoices(listEnglishVoices())
    sync()
    const off = onVoicesChanged(sync)
    return off
  }, [])

  useEffect(() => {
    inputRef.current?.focus()
    setValue('')
    setResult('idle')
    if (mode === 'listen' && item && listEnglishVoices().length > 0) {
      speak(item.term)
    }
    return () => {
      if (nextTimerRef.current !== null) {
        window.clearTimeout(nextTimerRef.current)
        nextTimerRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, item?.id, mode])

  useEffect(() => () => cancelSpeak(), [])

  function advance() {
    if (index + 1 >= queue.length) {
      setFinished(true)
      return
    }
    setIndex((current) => current + 1)
  }

  function submit() {
    if (!item) return
    if (result === 'wrong') {
      advance()
      return
    }
    if (result === 'correct') return
    const correct = normalize(value) === normalize(item.term)
    void recordTyping(item.id, { correct, spellingErrors: correct ? 0 : 1 }, packId)
    if (correct) {
      setCorrectCount((count) => count + 1)
      setResult('correct')
      nextTimerRef.current = window.setTimeout(() => {
        nextTimerRef.current = null
        advance()
      }, 700)
    } else {
      setResult('wrong')
      inputRef.current?.focus()
    }
  }

  function restart() {
    setIndex(0)
    setCorrectCount(0)
    setFinished(false)
    setResult('idle')
    setValue('')
  }

  if (queue.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <Header meta={meta} onExit={onExit} />
        <div className="mx-auto w-full max-w-[620px] px-4 py-10">
          <div className="border-2 border-ink bg-surface p-6 shadow-card">
            <p className="text-[14px] text-ink-soft">
              {mode === 'cloze'
                ? '当前范围没有带例句的词条，换一个词库或内容类型再试。'
                : '当前范围没有可听写的词条。'}
            </p>
            <button
              type="button"
              onClick={onExit}
              className="mt-4 border-2 border-ink px-4 py-2 text-[13px] hover:bg-yellow/30"
            >
              返回语境
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (finished) {
    return (
      <div className="flex h-full flex-col overflow-y-auto">
        <Header meta={meta} onExit={onExit} />
        <div className="mx-auto flex w-full max-w-[620px] flex-1 flex-col justify-center px-4 py-10">
          <div className="border-2 border-ink bg-surface p-6 shadow-card">
            <span className="label-index">本组完成</span>
            <h2 className="editorial-title mt-2 text-[30px] leading-tight text-ink">
              {correctCount} / {queue.length} 条
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
              结果已写入本机数据库，会根据真实正确率安排下一次复习。
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={restart}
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

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <Header
        meta={meta}
        onExit={onExit}
        progress={`${index + 1} / ${queue.length}`}
      />
      <div className="mx-auto w-full max-w-[820px] px-4 pb-16 pt-4 md:px-6">
        <div className="border-2 border-ink bg-paper shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
            <span className="label-index">
              {mode === 'cloze' ? '补全例句' : '听音拼写'}
            </span>
            {mode === 'listen' && (
              <button
                type="button"
                onClick={() => speak(item?.term ?? '')}
                disabled={!canSpeak}
                aria-label="播放发音"
                className={cn(
                  'flex items-center gap-1 border px-2 py-1 text-[12px] transition-colors',
                  canSpeak
                    ? 'border-ink/30 text-ink-soft hover:border-ink'
                    : 'cursor-not-allowed border-ink/15 text-ink-muted/50',
                )}
              >
                <IconVolume size={13} />
                播放
              </button>
            )}
          </div>

          <div className="px-4 py-6 md:px-6">
            {mode === 'cloze' && prompt ? (
              <p className="serif-reading text-[19px] leading-[1.9] text-ink">
                {prompt.before}
                <span className="mx-1 inline-block min-w-[64px] border-b-2 border-dashed border-klein px-1 text-center font-semibold text-klein">
                  {result === 'idle' ? '\u00a0\u00a0\u00a0\u00a0' : item?.term}
                </span>
                {prompt.after}
              </p>
            ) : (
              <div>
                <p className="serif-reading text-[19px] leading-[1.9] text-ink">
                  {canSpeak
                    ? '听发音，写出你听到的词。'
                    : '当前设备未提供英语语音，已用中文释义提示。'}
                </p>
                {!canSpeak && (
                  <p className="mt-2 text-[14px] text-ink-soft">
                    释义：{item?.meaning || '（暂无释义）'}
                  </p>
                )}
              </div>
            )}

            {mode === 'cloze' && item?.exampleZh && (
              <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">
                {item.exampleZh}
              </p>
            )}

            <div className="mt-6">
              <label className="label-index" htmlFor="context-answer">
                你的答案
              </label>
              <input
                id="context-answer"
                ref={inputRef}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value)
                  if (result === 'wrong') setResult('idle')
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    submit()
                  }
                }}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label="填写答案"
                className={cn(
                  'mt-2 w-full border-2 bg-surface px-3 py-2.5 font-mono text-[16px] outline-none transition-colors',
                  result === 'correct'
                    ? 'border-emerald-600'
                    : result === 'wrong'
                      ? 'border-vermilion'
                      : 'border-ink focus:border-klein',
                )}
              />
            </div>

            {result === 'wrong' && (
              <p className="mt-3 text-[13.5px] text-vermilion">
                正确答案：<span className="font-mono">{item?.term}</span>
                {item?.example ? `　${item.example}` : ''}
              </p>
            )}
            {result === 'correct' && (
              <p className="mt-3 text-[13.5px] text-emerald-700">正确，正在进入下一条…</p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={submit}
                className="border-2 border-ink bg-klein px-4 py-2 text-[13px] font-semibold text-paper hover:bg-klein-dark"
              >
                {result === 'wrong' ? '继续' : '核对（Enter）'}
              </button>
              <span className="text-[12px] text-ink-muted">
                {mode === 'cloze'
                  ? '按例句语境补全目标词，大小写不敏感。'
                  : canSpeak
                    ? '可重复播放，输入后按 Enter 核对。'
                    : '无可用语音时以释义作为提示。'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Header({
  meta,
  onExit,
  progress,
}: {
  meta: { index: string; en: string; zh: string }
  onExit: () => void
  progress?: string
}) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-paper px-4 py-2.5 md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          aria-label="返回语境"
          className="flex items-center gap-1 border border-ink/30 px-2 py-1 text-[12px] text-ink-soft hover:border-ink"
        >
          <IconArrowLeft size={13} />
          返回
        </button>
        <div>
          <p className="font-mono text-[11px] tracking-[0.16em] text-ink-muted">
            {meta.index}
          </p>
          <p className="text-[14px] font-semibold text-ink">
            {meta.en} · {meta.zh}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {progress && (
          <span className="font-mono text-[12px] text-ink-muted">{progress}</span>
        )}
        <button
          type="button"
          onClick={onExit}
          aria-label="关闭练习"
          className="border border-ink/30 p-1 text-ink-soft hover:border-ink"
        >
          <IconClose size={14} />
        </button>
      </div>
    </div>
  )
}
