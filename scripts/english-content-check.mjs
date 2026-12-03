#!/usr/bin/env node
/**
 * 语境 CONTEXT 内容校验与索引生成
 * - 读取 src/data/english 下的分片词库与句库
 * - 校验字段、音标、释义、例句、难度与重复词条
 * - 生成 generated/counts.ts 与 generated/searchIndex.ts
 * - 输出 tests/english/content-report.json
 * 用法：node scripts/english-content-check.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DATA = join(ROOT, 'src', 'data', 'english')

/** 与 registry.ts 的 EN_PACKS 顺序保持一致：先收录的内容优先 */
const PACKS = [
  { id: 'basic', file: 'words.basic.ts', kind: 'words' },
  { id: 'college', file: 'words.college.ts', kind: 'words' },
  { id: 'cet', file: 'words.cet.ts', kind: 'words' },
  { id: 'cet-extra', file: 'words.extra.ts', kind: 'words', mergeInto: 'cet' },
  { id: 'cet6', file: 'exam/cet6.ts', kind: 'words' },
  { id: 'cet6-extra', file: 'exam/cet6b.ts', kind: 'words', mergeInto: 'cet6' },
  { id: 'postgrad', file: 'exam/postgrad.ts', kind: 'words' },
  { id: 'cs', file: 'words.cs.ts', sentenceFile: 'major/cs.ts', kind: 'both' },
  { id: 'ee', file: 'words.ee.ts', sentenceFile: 'major/ee.ts', kind: 'both' },
  { id: 'mech', file: 'major/mech.ts', kind: 'both' },
  { id: 'civil', file: 'major/civil.ts', kind: 'both' },
  { id: 'med', file: 'major/med.ts', kind: 'both' },
  { id: 'econ', file: 'major/econ.ts', kind: 'both' },
  { id: 'mgmt', file: 'major/mgmt.ts', kind: 'both' },
  { id: 'law', file: 'major/law.ts', kind: 'both' },
  { id: 'art', file: 'major/art.ts', kind: 'both' },
  { id: 'chem', file: 'major/chem.ts', kind: 'both' },
  { id: 'agri', file: 'major/agri.ts', kind: 'both' },
  { id: 'edu', file: 'major/edu.ts', kind: 'both' },
  { id: 'logistics', file: 'major/logistics.ts', kind: 'both' },
  { id: 'media', file: 'major/media.ts', kind: 'both' },
  { id: 'aviation', file: 'major/aviation.ts', kind: 'both' },
  { id: 'mathphys', file: 'major/mathphys.ts', kind: 'both' },
  { id: 'daily', file: 'practical/daily.ts', kind: 'words' },
  { id: 'business', file: 'practical/business.ts', kind: 'words' },
  { id: 'travel', file: 'practical/travel.ts', kind: 'words' },
  { id: 'academic', file: 'practical/academic.ts', kind: 'words' },
  { id: 'phrase', file: 'sentences.ts', kind: 'sentences' },
  { id: 'sent-daily', file: 'sentences/daily.ts', kind: 'sentences' },
  { id: 'sent-campus', file: 'sentences/campus.ts', kind: 'sentences' },
  { id: 'sent-academic', file: 'sentences/academic.ts', kind: 'sentences' },
  { id: 'sent-business', file: 'sentences/business.ts', kind: 'sentences' },
  { id: 'sent-travel', file: 'sentences/travel.ts', kind: 'sentences' },
]

const issues = []
const duplicates = []

function readRaw(file, exportName) {
  const path = join(DATA, file)
  let text
  try {
    text = readFileSync(path, 'utf8')
  } catch {
    issues.push({ file, message: '文件不存在' })
    return ''
  }
  const pattern = new RegExp(
    `export const ${exportName}\\s*=\\s*\`([\\s\\S]*?)\``,
  )
  const match = text.match(pattern)
  if (!match) {
    issues.push({ file, message: `未找到 ${exportName}` })
    return ''
  }
  return match[1]
}

function splitCells(line) {
  if (line.includes('\t')) return line.split('\t').map((cell) => cell.trim())
  if (line.includes(' | ')) return line.split(' | ').map((cell) => cell.trim())
  return line.split(/\s{2,}/).map((cell) => cell.trim())
}

function slugify(text) {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
}

function parseWordRows(raw, packId, file, strict) {
  const rows = []
  raw.split(/\r?\n/).forEach((line, index) => {
    const text = line.trim()
    if (!text || text.startsWith('#')) return
    const cells = splitCells(text)
    if (cells.length < 4) {
      issues.push({ file, line: index + 1, message: `字段不足 4 列（实际 ${cells.length}）` })
      return
    }
    const [term, phonetic, pos, meaning, collocations, example, exampleZh, difficulty, tags] = cells
    if (['term', 'word'].includes(term.toLowerCase())) return
    if (!term || !meaning) {
      issues.push({ file, line: index + 1, message: '缺少词条或释义' })
      return
    }
    if (!/^[\p{L}0-9][\p{L}0-9' .&/-]*$/u.test(term)) {
      issues.push({ file, line: index + 1, message: `词条含非英文字符：${term}` })
    }
    if (!phonetic || /[/[\]|]/.test(phonetic)) {
      issues.push({ file, line: index + 1, message: `音标缺失或格式异常：${term}` })
    }
    if (!pos) issues.push({ file, line: index + 1, message: `缺少词性：${term}` })
    if (strict) {
      if (!example) issues.push({ file, line: index + 1, message: `缺少英文例句：${term}` })
      if (!exampleZh) issues.push({ file, line: index + 1, message: `缺少例句翻译：${term}` })
      if (!['1', '2', '3'].includes(String(difficulty))) {
        issues.push({ file, line: index + 1, message: `难度标签异常：${term}=${difficulty ?? ''}` })
      }
    }
    if (!slugify(term)) {
      issues.push({ file, line: index + 1, message: `无法生成稳定 ID：${term}` })
      return
    }
    rows.push({
      term,
      meaning,
      kind: 'word',
      packId,
      difficulty: Number(difficulty) || 1,
      tags: tags ? tags.split(/[;,]/).map((tag) => tag.trim()).filter(Boolean) : [],
    })
  })
  return rows
}

function parseSentenceRows(raw, packId, file, strict) {
  const rows = []
  raw.split(/\r?\n/).forEach((line, index) => {
    const text = line.trim()
    if (!text || text.startsWith('#')) return
    const cells = splitCells(text)
    if (cells.length < 2) {
      issues.push({ file, line: index + 1, message: `句子字段不足 2 列` })
      return
    }
    const [sentence, meaning, scenario, difficulty, keywords] = cells
    if (sentence.toLowerCase() === 'sentence') return
    if (!sentence || !meaning) {
      issues.push({ file, line: index + 1, message: '句子或翻译为空' })
      return
    }
    if (!/[a-zA-Z]/.test(sentence)) {
      issues.push({ file, line: index + 1, message: `句子含非英文内容：${sentence.slice(0, 30)}` })
    }
    if (strict) {
      if (!scenario) issues.push({ file, line: index + 1, message: `缺少场景标签：${sentence.slice(0, 30)}` })
      if (!['1', '2', '3'].includes(String(difficulty))) {
        issues.push({ file, line: index + 1, message: `句子难度异常：${sentence.slice(0, 30)}` })
      }
      if (!keywords) issues.push({ file, line: index + 1, message: `缺少重点词汇：${sentence.slice(0, 30)}` })
    }
    if (!slugify(sentence.split(/\s+/).slice(0, 6).join(' '))) {
      issues.push({ file, line: index + 1, message: `句子无法生成 ID` })
      return
    }
    rows.push({
      term: sentence,
      meaning,
      kind: sentence.split(/\s+/).length <= 3 ? 'phrase' : 'sentence',
      packId,
      difficulty: Number(difficulty) || 1,
      tags: scenario ? [scenario] : [],
    })
  })
  return rows
}

const packWords = new Map()
const packSentences = new Map()
const globalTerms = new Map()
const searchGroups = new Map()

const WORD_EXPORTS = {
  basic: 'BASIC_WORDS_RAW',
  college: 'COLLEGE_WORDS_RAW',
  cet: 'CET_WORDS_RAW',
  'cet-extra': 'EXTRA_WORDS_RAW',
  cs: 'CS_WORDS_RAW',
  ee: 'EE_WORDS_RAW',
}

// 与运行时一致：跨包共享条目归属首次收录的内容包
const globalWordSeen = new Set()
const globalSentenceSeen = new Set()

for (const pack of PACKS) {
  const effectiveId = pack.mergeInto ?? pack.id
  const strict = !['basic', 'college', 'cet', 'cet-extra', 'cs', 'ee', 'phrase'].includes(pack.id)
  const words = []
  const sentences = []
  if (pack.kind === 'words' || pack.kind === 'both') {
    const exportName = WORD_EXPORTS[pack.id] ?? 'WORDS_RAW'
    const raw = readRaw(pack.file, exportName)
    words.push(...parseWordRows(raw, effectiveId, pack.file, strict))
  }
  if (pack.kind === 'sentences') {
    const exportName = pack.id === 'phrase' ? 'SENTENCES_RAW' : 'SENTENCES_RAW'
    const raw = readRaw(pack.file, exportName)
    sentences.push(...parseSentenceRows(raw, effectiveId, pack.file, strict))
  } else if (pack.kind === 'both') {
    const raw = readRaw(pack.sentenceFile ?? pack.file, 'SENTENCES_RAW')
    sentences.push(
      ...parseSentenceRows(raw, effectiveId, pack.sentenceFile ?? pack.file, strict),
    )
  }

  const wordTerms = new Set()
  let newWords = 0
  words.forEach((row) => {
    const key = row.term.trim().toLowerCase()
    if (wordTerms.has(key)) {
      duplicates.push({ file: pack.file, term: row.term, scope: '包内' })
      return
    }
    wordTerms.add(key)
    const existing = globalTerms.get(key)
    if (existing && existing.kind === 'word') {
      duplicates.push({ file: pack.file, term: row.term, scope: '跨包共享' })
      return
    }
    globalTerms.set(key, row)
    if (globalWordSeen.has(key)) return
    globalWordSeen.add(key)
    newWords += 1
  })
  const sentenceKeys = new Set()
  let newSentences = 0
  sentences.forEach((row) => {
    const key = row.term.trim().toLowerCase()
    if (sentenceKeys.has(key)) {
      duplicates.push({ file: pack.file, term: row.term.slice(0, 40), scope: '包内句子' })
      return
    }
    sentenceKeys.add(key)
    if (globalSentenceSeen.has(key)) return
    globalSentenceSeen.add(key)
    newSentences += 1
  })

  packWords.set(effectiveId, (packWords.get(effectiveId) ?? 0) + newWords)
  packSentences.set(effectiveId, (packSentences.get(effectiveId) ?? 0) + newSentences)
  if (!searchGroups.has(effectiveId)) searchGroups.set(effectiveId, new Set())
  wordTerms.forEach((term) => searchGroups.get(effectiveId).add(term))
}

// 统计实际唯一词条（按 term 去重）
const uniqueWordTerms = new Set()
const uniqueSentenceIds = new Set()
for (const pack of PACKS) {
  // 已在上面按包统计，这里重新按全局去重统计句子 ID
}
for (const row of globalTerms.values()) {
  if (row.kind === 'word') uniqueWordTerms.add(row.term.trim().toLowerCase())
}

// 句子全局去重：按解析 ID
for (const pack of PACKS) {
  const effectiveId = pack.mergeInto ?? pack.id
  const strict = !['basic', 'college', 'cet', 'cet-extra', 'cs', 'ee', 'phrase'].includes(pack.id)
  if (pack.kind !== 'sentences' && pack.kind !== 'both') continue
  const raw = readRaw(pack.sentenceFile ?? pack.file, 'SENTENCES_RAW')
  parseSentenceRows(raw, effectiveId, pack.sentenceFile ?? pack.file, strict).forEach((row) => {
    uniqueSentenceIds.add(slugify(row.term.split(/\s+/).slice(0, 6).join(' ')))
  })
}

const counts = {}
PACKS.forEach((pack) => {
  const id = pack.mergeInto ?? pack.id
  counts[id] = {
    words: packWords.get(id) ?? 0,
    sentences: packSentences.get(id) ?? 0,
  }
})

const totalWords = uniqueWordTerms.size
const totalSentences = uniqueSentenceIds.size
const totalRows = [...packWords.values()].reduce((sum, value) => sum + value, 0)

// 生成 counts.ts
const countsLines = Object.entries(counts)
  .map(([id, value]) => `  ${JSON.stringify(id)}: { words: ${value.words}, sentences: ${value.sentences} },`)
  .join('\n')
mkdirSync(join(DATA, 'generated'), { recursive: true })
writeFileSync(
  join(DATA, 'generated', 'counts.ts'),
  `/** 由 scripts/english-content-check.mjs 生成：各内容包去重后的收录数量 */\nexport interface PackCount {\n  words: number\n  sentences: number\n}\n\nexport const PACK_COUNTS: Record<string, PackCount> = {\n${countsLines}\n}\n`,
  'utf8',
)

// 生成 searchIndex.ts（词条按包分组，| 分隔）
const searchLines = Array.from(searchGroups.entries())
  .filter(([, terms]) => terms.size > 0)
  .map(([id, terms]) => `  ${JSON.stringify(id)}: ${JSON.stringify(Array.from(terms).join('|'))},`)
  .join('\n')
writeFileSync(
  join(DATA, 'generated', 'searchIndex.ts'),
  `/** 由 scripts/english-content-check.mjs 生成：按内容包分组的搜索索引（词条以 | 分隔） */\nexport const SEARCH_INDEX: Record<string, string> = {\n${searchLines}\n}\n`,
  'utf8',
)

const report = {
  generatedAt: new Date().toISOString(),
  uniqueWords: totalWords,
  uniqueSentences: totalSentences,
  sumOfPackWords: totalRows,
  packCounts: counts,
  issueCount: issues.length,
  issues: issues.slice(0, 200),
  duplicateCount: duplicates.length,
  duplicates: duplicates.slice(0, 200),
}
writeFileSync(
  join(ROOT, 'tests', 'english', 'content-report.json'),
  JSON.stringify(report, null, 2),
  'utf8',
)

console.log(
  `唯一单词 ${totalWords} · 唯一句子 ${totalSentences} · 各包词条合计 ${totalRows} · 问题 ${issues.length} · 重复 ${duplicates.length}`,
)
for (const [id, value] of Object.entries(counts)) {
  if (value.words || value.sentences) {
    console.log(`  ${id}: ${value.words} 词 / ${value.sentences} 句`)
  }
}
