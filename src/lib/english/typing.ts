import type { TypingMode } from '../../types/english'

/**
 * 打字判定的明确规则
 * -----------------
 * 1. 大小写默认严格匹配，可在练习页切换为忽略大小写。
 * 2. 弯引号 / 直引号、各种破折号与不换行空格视为等价的输入形式，
 *    避免用户无法用标准键盘输入排版字符。
 * 3. 空格与标点必须逐个输入，不做自动补全。
 */

export type CharState = 'pending' | 'current' | 'correct' | 'wrong'

export interface CharCell {
  char: string
  state: CharState
  /** 默写模式下该字符是否可见 */
  visible: boolean
}

export function normalizeChar(char: string): string {
  switch (char) {
    case '\u2018':
    case '\u2019':
      return "'"
    case '\u201c':
    case '\u201d':
      return '"'
    case '\u2013':
    case '\u2014':
    case '\u2212':
      return '-'
    case '\u00a0':
      return ' '
    default:
      return char
  }
}

export function charsMatch(typed: string, target: string, caseSensitive: boolean): boolean {
  const a = normalizeChar(typed)
  const b = normalizeChar(target)
  return caseSensitive ? a === b : a.toLowerCase() === b.toLowerCase()
}

function isLetter(char: string): boolean {
  return /^[A-Za-z]$/.test(char)
}

/** 默写时保留词首字母与标点，其余字母隐藏；跟打模式全部可见 */
export function buildMask(target: string, mode: TypingMode): boolean[] {
  if (mode === 'follow') return Array.from(target, () => true)
  const chars = Array.from(target)
  return chars.map((char, index) => {
    if (!isLetter(char)) return true
    if (mode === 'dictation') return false
    const previous = index > 0 ? chars[index - 1] : ' '
    return !isLetter(previous)
  })
}

/** 根据当前输入生成每个字符的状态，供 TYPE 模式渲染 */
export function buildCells(
  target: string,
  typed: string,
  caseSensitive: boolean,
  mode: TypingMode,
): CharCell[] {
  const chars = Array.from(target)
  const typedChars = Array.from(typed)
  const mask = buildMask(target, mode)
  return chars.map((char, index) => {
    let state: CharState
    if (index < typedChars.length) {
      state = charsMatch(typedChars[index], char, caseSensitive) ? 'correct' : 'wrong'
    } else if (index === typedChars.length) {
      state = 'current'
    } else {
      state = 'pending'
    }
    return { char, state, visible: mask[index] }
  })
}

export function isComplete(target: string, typed: string, caseSensitive: boolean): boolean {
  if (typed.length !== target.length) return false
  const targetChars = Array.from(target)
  const typedChars = Array.from(typed)
  return targetChars.every((char, index) => charsMatch(typedChars[index], char, caseSensitive))
}

export interface TypingMetricsInput {
  targetLength: number
  typedLength: number
  correctChars: number
  totalKeystrokes: number
  totalErrors: number
  activeMs: number
}

export interface TypingMetrics {
  progress: number
  currentAccuracy: number | null
  cumulativeAccuracy: number | null
  wpm: number | null
}

/** 所有指标都来自真实输入，不做估算美化 */
export function computeMetrics(input: TypingMetricsInput): TypingMetrics {
  const typed = Math.max(0, input.typedLength)
  return {
    progress:
      input.targetLength > 0
        ? Math.min(1, Math.max(0, input.correctChars / input.targetLength))
        : 0,
    currentAccuracy:
      typed > 0 ? Math.max(0, Math.min(1, input.correctChars / typed)) : null,
    cumulativeAccuracy:
      input.totalKeystrokes > 0
        ? Math.max(
            0,
            Math.min(1, (input.totalKeystrokes - input.totalErrors) / input.totalKeystrokes),
          )
        : null,
    wpm:
      input.activeMs >= 3000
        ? Math.max(
            0,
            (input.correctChars / 5) / (input.activeMs / 60_000),
          )
        : null,
  }
}

/**
 * 累计有效练习时间：只累加按键间隔，并把超过 4 秒的空档截断，
 * 暂停、切到后台或长时间停留不会拉低速度。
 */
export function addActiveTime(activeMs: number, lastInputAt: number | null, now: number): number {
  if (lastInputAt === null) return activeMs
  const gap = now - lastInputAt
  if (gap <= 0) return activeMs
  return activeMs + Math.min(gap, 4000)
}

export function formatPercent(value: number | null): string {
  if (value === null) return '—'
  return `${Math.round(value * 100)}%`
}
