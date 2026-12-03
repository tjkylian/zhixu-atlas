import type { EnItem, EnKind } from '../../types/english'

/**
 * 自定义内容导入
 * -----------------
 * 支持粘贴纯文本、CSV、JSON 或结构化 Markdown。
 * 解析只做「尽量识别」，不会丢弃原文：无法识别的内容保留为可编辑行，
 * 由用户补齐后再导入。重复词条默认不勾选，避免污染已有学习进度。
 */

export type ImportFormat = 'json' | 'csv' | 'markdown' | 'text'
export type ImportStatus = 'ok' | 'duplicate' | 'invalid'

export interface ImportCandidate {
  term: string
  meaning: string
  phonetic?: string
  pos?: string
  example?: string
  exampleZh?: string
  collocations?: string[]
  kind: EnKind
  raw: string
  status: ImportStatus
  note?: string
  include: boolean
}

export interface ImportResult {
  format: ImportFormat
  candidates: ImportCandidate[]
  total: number
  valid: number
  duplicate: number
  invalid: number
}

const MAX_LINES = 2000

function normalizeKey(term: string): string {
  return term.trim().replace(/\s+/g, ' ').toLocaleLowerCase()
}

function guessKind(term: string): EnKind {
  const words = term.trim().split(/\s+/).filter(Boolean)
  if (words.length <= 1) return 'word'
  if (words.length <= 3) return 'phrase'
  return 'sentence'
}

function splitCollocations(value: string | undefined): string[] | undefined {
  if (!value) return undefined
  const list = value
    .split(/[;；]/)
    .map((item) => item.trim())
    .filter(Boolean)
  return list.length > 0 ? list : undefined
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = []
  let current = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    if (char === '"') {
      if (quoted && line[index + 1] === '"') {
        current += '"'
        index += 1
      } else {
        quoted = !quoted
      }
      continue
    }
    if (char === ',' && !quoted) {
      cells.push(current.trim())
      current = ''
      continue
    }
    current += char
  }
  cells.push(current.trim())
  return cells
}

export function detectImportFormat(text: string): ImportFormat {
  const trimmed = text.trim()
  if (!trimmed) return 'text'
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) return 'json'
  const firstLine = trimmed.split(/\r?\n/).find((line) => line.trim()) ?? ''
  if (firstLine.trim().startsWith('|')) return 'markdown'
  if (/\t/.test(firstLine)) return 'text'
  const header = firstLine.toLocaleLowerCase()
  if (
    /(^|,)\s*(term|word|english|单词|英文)/.test(header) &&
    /(meaning|translation|中文|释义)/.test(header)
  ) {
    return 'csv'
  }
  if (/,/.test(firstLine) && trimmed.split(/\r?\n/).slice(0, 3).every((line) => /,/.test(line))) {
    return 'csv'
  }
  return 'text'
}

interface Draft {
  term: string
  meaning: string
  phonetic?: string
  pos?: string
  example?: string
  exampleZh?: string
  collocations?: string[]
  raw: string
}

function draftFromCells(cells: string[], raw: string): Draft {
  const clean = cells.map((cell) => cell.trim())
  if (clean.length >= 4) {
    return {
      term: clean[0],
      phonetic: clean[1] || undefined,
      pos: clean[2] || undefined,
      meaning: clean[3],
      collocations: splitCollocations(clean[4]),
      example: clean[5] || undefined,
      exampleZh: clean[6] || undefined,
      raw,
    }
  }
  if (clean.length === 3) {
    return { term: clean[0], meaning: clean[1], phonetic: clean[2] || undefined, raw }
  }
  return { term: clean[0] ?? '', meaning: clean[1] ?? '', raw }
}

function pick(record: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return undefined
}

function draftFromRecord(value: unknown): Draft | null {
  if (typeof value === 'string') {
    return { term: value, meaning: '', raw: value }
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const record = value as Record<string, unknown>
  const term = pick(record, ['term', 'word', 'en', 'english', 'text', '单词', '英文'])
  const meaning = pick(record, ['meaning', 'zh', 'chinese', 'translation', 'definition', '释义', '中文'])
  if (!term && !meaning) return null
  const collocationsRaw = record.collocations ?? record.phrases
  const collocations = Array.isArray(collocationsRaw)
    ? collocationsRaw.filter((item): item is string => typeof item === 'string')
    : typeof collocationsRaw === 'string'
      ? splitCollocations(collocationsRaw)
      : undefined
  return {
    term: term ?? '',
    meaning: meaning ?? '',
    phonetic: pick(record, ['phonetic', 'ipa', '音标']),
    pos: pick(record, ['pos', 'partOfSpeech', '词性']),
    example: pick(record, ['example', 'sentence', '例句']),
    exampleZh: pick(record, ['exampleZh', 'example_zh', 'exampleTranslation', '例句翻译']),
    collocations,
    raw: JSON.stringify(value),
  }
}

function parseJson(text: string): Draft[] | null {
  try {
    const parsed: unknown = JSON.parse(text)
    const rows = Array.isArray(parsed)
      ? parsed
      : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as { items?: unknown }).items)
        ? (parsed as { items: unknown[] }).items
        : [parsed]
    return rows
      .map(draftFromRecord)
      .filter((draft): draft is Draft => Boolean(draft))
  } catch {
    return null
  }
}

const HEADER_WORDS = /^(term|word|english|单词|词汇|英文|meaning|translation|释义|中文)$/i

function isHeader(cells: string[]): boolean {
  return cells.some((cell) => HEADER_WORDS.test(cell.trim()))
}

function parseCsv(text: string): Draft[] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim())
  if (lines.length === 0) return []
  const header = splitCsvLine(lines[0])
  const hasHeader = isHeader(header)
  const indexOf = (keys: RegExp) =>
    header.findIndex((cell) => keys.test(cell.trim()))
  const termIndex = hasHeader ? indexOf(/^(term|word|english|单词|英文|词汇)$/i) : 0
  const meaningIndex = hasHeader ? indexOf(/^(meaning|translation|释义|中文)$/i) : 1
  const phoneticIndex = hasHeader ? indexOf(/^(phonetic|ipa|音标)$/i) : -1
  const posIndex = hasHeader ? indexOf(/^(pos|partofspeech|词性)$/i) : -1
  const exampleIndex = hasHeader ? indexOf(/^(example|例句|sentence)$/i) : -1
  const body = hasHeader ? lines.slice(1) : lines
  return body.slice(0, MAX_LINES).map((line) => {
    const cells = splitCsvLine(line)
    return {
      term: (termIndex >= 0 ? cells[termIndex] : cells[0]) ?? '',
      meaning: (meaningIndex >= 0 ? cells[meaningIndex] : cells[1]) ?? '',
      phonetic: phoneticIndex >= 0 ? cells[phoneticIndex] : undefined,
      pos: posIndex >= 0 ? cells[posIndex] : undefined,
      example: exampleIndex >= 0 ? cells[exampleIndex] : undefined,
      raw: line,
    }
  })
}

function parseMarkdown(text: string): Draft[] {
  const drafts: Draft[] = []
  const lines = text.split(/\r?\n/)
  let tableMode = false
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue
    if (trimmed.startsWith('|')) {
      const cells = trimmed
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((cell) => cell.trim())
      if (cells.every((cell) => /^:?-{2,}:?$/.test(cell))) {
        tableMode = true
        continue
      }
      if (isHeader(cells)) {
        tableMode = true
        continue
      }
      if (cells.length >= 2) {
        drafts.push({
          term: cells[0],
          meaning: cells[1],
          phonetic: cells[2] || undefined,
          raw: line,
        })
        continue
      }
    }
    if (tableMode && trimmed.startsWith('|')) continue
    const bullet = trimmed.replace(/^(?:[-*+]|\d+\.)\s+/, '')
    if (bullet !== trimmed) {
      drafts.push(draftFromText(bullet, line))
      continue
    }
    drafts.push(draftFromText(trimmed, line))
  }
  return drafts
}

function draftFromText(line: string, raw: string): Draft {
  const tabCells = line.split('\t')
  if (tabCells.length >= 2) {
    const draft = draftFromCells(tabCells, raw)
    return { ...draft, raw }
  }
  // 空格分隔：以「空白 + 中文」为界，兼容 isobar 等压线 / take off 起飞 这类英文多词术语
  const cjkGap = line.match(/\s+(?=[\u3400-\u9fff])/)
  if (cjkGap && cjkGap.index !== undefined && cjkGap.index > 0) {
    const term = line.slice(0, cjkGap.index).trim()
    const meaning = line.slice(cjkGap.index).trim()
    if (term && meaning) return { term, meaning, raw }
  }
  const separators = [/\s+[-–—]\s+/, /[：:]/, /,/, /，/]
  for (const separator of separators) {
    const match = line.match(separator)
    if (match && match.index !== undefined && match.index > 0) {
      const term = line.slice(0, match.index).trim()
      const meaning = line.slice(match.index + match[0].length).trim()
      if (term && meaning) return { term, meaning, raw }
    }
  }
  return { term: line.trim(), meaning: '', raw }
}

export function parseEnglishImport(
  text: string,
  existingTerms: Set<string>,
): ImportResult {
  const format = detectImportFormat(text)
  let drafts: Draft[] = []
  if (format === 'json') {
    drafts = parseJson(text) ?? []
  } else if (format === 'csv') {
    drafts = parseCsv(text)
  } else if (format === 'markdown') {
    drafts = parseMarkdown(text)
  } else {
    drafts = text
      .split(/\r?\n/)
      .slice(0, MAX_LINES)
      .filter((line) => line.trim() && !line.trim().startsWith('#'))
      .map((line) => draftFromText(line.trim(), line))
  }

  const seen = new Set(existingTerms)
  const candidates = drafts.map<ImportCandidate>((draft) => {
    const term = draft.term.trim()
    const meaning = draft.meaning.trim()
    const key = normalizeKey(term)
    let status: ImportStatus = 'ok'
    let note: string | undefined
    if (!term) {
      status = 'invalid'
      note = '没有识别到英文内容，可补充后再导入'
    } else if (!meaning) {
      status = 'invalid'
      note = '缺少中文释义，可在这里补充'
    } else if (seen.has(key)) {
      status = 'duplicate'
      note = '已存在相同词条，默认不导入'
    }
    if (status === 'ok') seen.add(key)
    return {
      term,
      meaning,
      phonetic: draft.phonetic,
      pos: draft.pos,
      example: draft.example,
      exampleZh: draft.exampleZh,
      collocations: draft.collocations,
      kind: guessKind(term),
      raw: draft.raw,
      status,
      note,
      include: status === 'ok',
    }
  })

  return {
    format,
    candidates,
    total: candidates.length,
    valid: candidates.filter((item) => item.status === 'ok').length,
    duplicate: candidates.filter((item) => item.status === 'duplicate').length,
    invalid: candidates.filter((item) => item.status === 'invalid').length,
  }
}

/** 把预览中勾选的条目转成待写入的用户词条 */
export function candidatesToItems(
  candidates: ImportCandidate[],
  makeId: () => string,
  now = Date.now(),
): EnItem[] {
  return candidates
    .filter((candidate) => candidate.include && candidate.term.trim() && candidate.meaning.trim())
    .map((candidate) => ({
      id: `en:u:${makeId()}`,
      term: candidate.term.trim(),
      kind: guessKind(candidate.term),
      category: 'custom',
      source: 'user',
      phonetic: candidate.phonetic?.trim() || undefined,
      pos: candidate.pos?.trim() || undefined,
      meaning: candidate.meaning.trim(),
      collocations: candidate.collocations,
      example: candidate.example?.trim() || undefined,
      exampleZh: candidate.exampleZh?.trim() || undefined,
      createdAt: now,
    }))
}
