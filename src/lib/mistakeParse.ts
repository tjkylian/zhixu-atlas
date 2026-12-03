import type { MistakeKnowledgeSource } from '../types/models'

/**
 * 从粘贴文本中提取错题字段。
 * 只识别明确标注的小节；无法确定时保留完整原文作为题目，不擅自拆分。
 */

export interface ParsedMistakeText {
  title: string
  question: string
  wrongAnswer: string
  answer: string
  analysis: string
  reason: string
  /** 原文中明确标注的“涉及知识点”，用于识别提示 */
  hint: string
  rawText: string
  /** 是否识别出至少一个明确小节 */
  structured: boolean
}

type Field =
  | 'question'
  | 'wrongAnswer'
  | 'answer'
  | 'analysis'
  | 'reason'
  | 'hint'

const LABELS: Array<{ field: Field; pattern: RegExp }> = [
  {
    field: 'wrongAnswer',
    pattern:
      /^(?:错误答案|错误解答|错答|我的答案|我的解答|错解|错误选项|wrong\s*answer|my\s*answer)$/i,
  },
  {
    field: 'answer',
    pattern: /^(?:正确答案|参考答案|标准答案|答案|answer|correct\s*answer)$/i,
  },
  {
    field: 'analysis',
    pattern:
      /^(?:解题过程|解题思路|解答过程|解析|解答|过程|solution|explanation|reasoning)$/i,
  },
  {
    field: 'reason',
    pattern: /^(?:错误原因|错因|原因|误区|mistake\s*reason|why)$/i,
  },
  {
    field: 'hint',
    pattern: /^(?:涉及知识点|相关知识点|知识点|考点|考察点|knowledge\s*points?)$/i,
  },
  {
    field: 'question',
    pattern: /^(?:题目|问题|原题|题干|试题|question|problem)$/i,
  },
]

function normalizeLabel(raw: string): string {
  return raw
    .replace(/^[\s>#*_\-+•·]+/, '')
    .replace(/^\d+[.、)]\s*/, '')
    .replace(/[【】[\]]/g, '')
    .replace(/[\s*_]+$/, '')
    .trim()
}

function matchLabel(line: string): { field: Field; rest: string } | null {
  const trimmed = line.trim()
  if (!trimmed) return null
  // 允许「题目：xxx」「### 题目」「**题目**：xxx」
  const normalized = trimmed.replace(/^\s*(?:#{1,6}\s*)?/, '')
  const separator = normalized.match(/^(.{1,20}?)\s*[：:]\s*(.*)$/)
  const head = normalizeLabel(separator ? separator[1] : normalized)
  if (!head) return null
  for (const label of LABELS) {
    if (label.pattern.test(head)) {
      return { field: label.field, rest: separator ? separator[2].trim() : '' }
    }
  }
  return null
}

function deriveTitle(question: string): string {
  const line = question
    .split(/\r?\n/)
    .map((item) =>
      item
        .replace(/^[\s>#*_\-+•·]+/, '')
        .replace(/\$+/g, '')
        .trim(),
    )
    .find((item) => item.length > 0)
  if (!line) return '未命名错题'
  return line.length > 42 ? `${line.slice(0, 42)}…` : line
}

export function parseMistakeText(raw: string): ParsedMistakeText {
  const text = raw.replace(/\r\n?/g, '\n')
  const buckets: Record<Field, string[]> = {
    question: [],
    wrongAnswer: [],
    answer: [],
    analysis: [],
    reason: [],
    hint: [],
  }
  let current: Field | null = null
  let matched = 0
  let prelude: string[] = []

  for (const line of text.split('\n')) {
    const label = matchLabel(line)
    if (label) {
      if (!current && prelude.join('\n').trim()) {
        // 第一个小节前的说明归入题目
        buckets.question.push(prelude.join('\n'))
      }
      current = label.field
      matched += 1
      if (label.rest) buckets[current].push(label.rest)
      continue
    }
    if (current) {
      buckets[current].push(line)
    } else {
      prelude.push(line)
    }
  }

  const questionParts = [...prelude, ...buckets.question]
  let question = questionParts.join('\n').trim()
  const structured = matched > 0
  if (!question) {
    // 没有题目小节时保留完整原文，不丢弃任何内容
    question = text.trim()
  }

  const wrongAnswer = buckets.wrongAnswer.join('\n').trim()
  const answer = buckets.answer.join('\n').trim()
  const analysis = buckets.analysis.join('\n').trim()
  const reason = buckets.reason.join('\n').trim()
  const hint = buckets.hint.join('\n').trim()

  return {
    title: deriveTitle(question),
    question,
    wrongAnswer,
    answer,
    analysis,
    reason,
    hint,
    rawText: text,
    structured,
  }
}

/** 题目、答案、解析都可作为识别范围；hint 视为题目直接涉及 */
export function knowledgeSourceTexts(
  parsed: Pick<
    ParsedMistakeText,
    'question' | 'wrongAnswer' | 'answer' | 'analysis' | 'reason' | 'hint'
  >,
) {
  return {
    question: [parsed.question, parsed.wrongAnswer, parsed.answer, parsed.hint]
      .filter(Boolean)
      .join('\n'),
    analysis: [parsed.analysis, parsed.reason].filter(Boolean).join('\n'),
  }
}

export function sourceLabel(source: MistakeKnowledgeSource): string {
  if (source === 'question') return '题目涉及'
  if (source === 'analysis') return '解析使用'
  return '系统推荐'
}
