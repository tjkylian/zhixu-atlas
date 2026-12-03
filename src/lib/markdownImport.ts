import type { JSONContent } from '@tiptap/react'
import { db, newId } from '../db/db'
import { docToPlainText } from './content'
import { matchConceptsInText } from './discovery'
import type { Concept, Course, Note } from '../types/models'

/**
 * 一键整理：把粘贴进来的 Markdown / 纯文本直接解析成 Tiptap JSON。
 * -----------------
 * 刻意不经过 HTML 中转：避免 `&`、`<`、`*` 等字符被重复转义，
 * 也避免 `setContent(html)` 丢弃不认识的节点。
 * 无法完整渲染的格式（表格、链接、内嵌 HTML、LaTeX 环境）保留原文。
 */

export const QUICK_NOTE_COURSE = '随手记'
export const UNCATEGORIZED_COURSE = '未分类'

export interface ParsedMarkdown {
  doc: JSONContent
  text: string
}

type InlineMark = { type: string; attrs?: Record<string, unknown> }

/**
 * 只有这些字符在 Markdown 里靠反斜杠转义。
 * 其余反斜杠（\frac、\approx、\lim、\{ 等）属于原文，必须原样保留。
 */
const ESCAPABLE_INLINE = new Set(['\\', '`', '*', '_', '~', '$'])

const HEADING_RE = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/
const FENCE_RE = /^ {0,3}(`{3,}|~{3,})(.*)$/
const LIST_ITEM_RE = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/
const SETEXT_RE = /^ {0,3}(=+|-+)\s*$/
const HR_RE = /^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/
const QUOTE_RE = /^\s{0,3}>\s?(.*)$/

function textNode(text: string, marks: InlineMark[] = []): JSONContent {
  return marks.length ? { type: 'text', text, marks } : { type: 'text', text }
}

/** 找到未被转义的结束标记，找不到则不解析为格式 */
function findClosing(text: string, marker: string, from: number): number {
  let index = text.indexOf(marker, from)
  while (index !== -1) {
    if (text[index - 1] !== '\\') return index
    index = text.indexOf(marker, index + 1)
  }
  return -1
}

/**
 * 行内解析：粗体、斜体、删除线、行内代码、数学公式。
 * 链接 / 图片 / HTML 不转换，原样保留为文字，保证内容不丢失。
 */
function parseInline(source: string, marks: InlineMark[] = []): JSONContent[] {
  const nodes: JSONContent[] = []
  let buffer = ''
  let i = 0

  const flush = () => {
    if (buffer) {
      nodes.push(textNode(buffer, marks))
      buffer = ''
    }
  }

  while (i < source.length) {
    const char = source[i]

    // \( ... \) 必须在通用反斜杠转义之前处理，否则括号会被当作 Markdown 转义
    if (source.startsWith('\\(', i)) {
      const end = source.indexOf('\\)', i + 2)
      if (end > i + 2) {
        flush()
        nodes.push({
          type: 'formula',
          attrs: { latex: source.slice(i + 2, end).trim() },
        })
        i = end + 2
        continue
      }
    }

    if (char === '\\' && i + 1 < source.length) {
      const next = source[i + 1]
      if (ESCAPABLE_INLINE.has(next)) {
        buffer += next
        i += 2
        continue
      }
      // LaTeX 命令等非 Markdown 转义：保留反斜杠，避免 \frac 被吞成 frac
      buffer += char
      i += 1
      continue
    }

    // 行内数学公式：$...$ 与 \( ... \) 转成真实公式节点，交给 KaTeX 渲染。
    // 货币符号用空白的相邻规则排除（$5 与 $6 不会被当成公式）。
    if (char === '$') {
      const marker = source.startsWith('$$', i) ? '$$' : '$'
      const end = findClosing(source, marker, i + marker.length)
      if (end !== -1) {
        const latex = source.slice(i + marker.length, end)
        const valid =
          latex.trim().length > 0 &&
          !latex.includes('\n') &&
          (marker === '$$' || (!/^\s/.test(latex) && !/\s$/.test(latex)))
        if (valid) {
          flush()
          nodes.push({ type: 'formula', attrs: { latex: latex.trim() } })
          i = end + marker.length
          continue
        }
      }
    }
    if (source.startsWith('\\(', i)) {
      const end = source.indexOf('\\)', i + 2)
      if (end > i + 2) {
        flush()
        nodes.push({
          type: 'formula',
          attrs: { latex: source.slice(i + 2, end).trim() },
        })
        i = end + 2
        continue
      }
    }

    if (char === '`') {
      const end = source.indexOf('`', i + 1)
      if (end > i + 1) {
        flush()
        nodes.push(
          textNode(source.slice(i + 1, end), [...marks, { type: 'code' }]),
        )
        i = end + 1
        continue
      }
    }

    if (source.startsWith('**', i) || source.startsWith('__', i)) {
      const marker = source.slice(i, i + 2)
      const end = findClosing(source, marker, i + 2)
      if (end > i + 2) {
        flush()
        nodes.push(
          ...parseInline(source.slice(i + 2, end), [
            ...marks,
            { type: 'bold' },
          ]),
        )
        i = end + 2
        continue
      }
    }

    if (source.startsWith('~~', i)) {
      const end = findClosing(source, '~~', i + 2)
      if (end > i + 2) {
        flush()
        nodes.push(
          ...parseInline(source.slice(i + 2, end), [
            ...marks,
            { type: 'strike' },
          ]),
        )
        i = end + 2
        continue
      }
    }

    if (char === '*' || char === '_') {
      const end = findClosing(source, char, i + 1)
      // 英文单词内部的 _ 不当作斜体（snake_case 保持原样）
      const intraword =
        char === '_' &&
        /[A-Za-z0-9]/.test(source[i - 1] ?? '') &&
        /[A-Za-z0-9]/.test(source[end + 1] ?? '')
      if (end > i + 1 && !intraword) {
        flush()
        nodes.push(
          ...parseInline(source.slice(i + 1, end), [
            ...marks,
            { type: 'italic' },
          ]),
        )
        i = end + 1
        continue
      }
    }

    buffer += char
    i += 1
  }

  flush()
  return nodes
}

function paragraphFromLines(lines: string[]): JSONContent {
  const content: JSONContent[] = []
  lines.forEach((line, index) => {
    if (index > 0) content.push({ type: 'hardBreak' })
    content.push(...parseInline(line))
  })
  return content.length ? { type: 'paragraph', content } : { type: 'paragraph' }
}

function formulaBlock(latex: string): JSONContent {
  return {
    type: 'paragraph',
    content: [{ type: 'formula', attrs: { latex: latex.trim() } }],
  }
}

function headingNode(level: number, raw: string): JSONContent {
  // 编辑器只启用三级标题，更深的层级压到三级，保证结构不丢
  const safeLevel = Math.min(Math.max(level, 1), 3)
  const content = parseInline(raw.trim())
  return {
    type: 'heading',
    attrs: { level: safeLevel },
    ...(content.length ? { content } : {}),
  }
}

function isBlockStart(line: string): boolean {
  return (
    HEADING_RE.test(line) ||
    FENCE_RE.test(line) ||
    LIST_ITEM_RE.test(line) ||
    QUOTE_RE.test(line) ||
    HR_RE.test(line)
  )
}

function parseCodeBlock(
  lines: string[],
  start: number,
  fence: string,
): { node: JSONContent; next: number } {
  const fenceChar = fence[0]
  const fenceLength = fence.length
  const body: string[] = []
  let i = start + 1

  while (i < lines.length) {
    const line = lines[i]
    const closing = line.match(/^ {0,3}(`{3,}|~{3,})\s*$/)
    if (
      closing &&
      closing[1][0] === fenceChar &&
      closing[1].length >= fenceLength
    ) {
      i += 1
      break
    }
    body.push(line)
    i += 1
  }

  const text = body.join('\n')
  const language = lines[start].match(FENCE_RE)?.[2].trim().split(/\s+/)[0]
  return {
    node: {
      type: 'codeBlock',
      attrs: { language: language || null },
      ...(text ? { content: [{ type: 'text', text }] } : {}),
    },
    next: i,
  }
}

function parseList(
  lines: string[],
  start: number,
): { node: JSONContent; next: number } {
  const first = lines[start].match(LIST_ITEM_RE)
  if (!first) {
    return {
      node: { type: 'paragraph', content: parseInline(lines[start].trim()) },
      next: start + 1,
    }
  }

  const baseIndent = first[1].length
  const ordered = /\d/.test(first[2])
  const items: JSONContent[] = []
  let i = start

  while (i < lines.length) {
    const match = lines[i].match(LIST_ITEM_RE)
    if (!match) break
    const indent = match[1].length
    if (indent !== baseIndent) break
    if (/\d/.test(match[2]) !== ordered) break

    const markerWidth = match[2].length + 1
    const itemLines: string[] = [match[3]]
    i += 1

    while (i < lines.length) {
      const current = lines[i]
      if (!current.trim()) {
        const nextIndex = lines.findIndex(
          (_, index) => index > i && Boolean(lines[index].trim()),
        )
        const nextLine = nextIndex === -1 ? null : lines[nextIndex]
        const nextMatch = nextLine?.match(LIST_ITEM_RE)
        if (!nextMatch || nextMatch[1].length <= baseIndent) {
          i = nextIndex === -1 ? lines.length : nextIndex
          break
        }
        itemLines.push('')
        i += 1
        continue
      }

      const currentIndent = current.match(/^\s*/)?.[0].length ?? 0
      if (currentIndent <= baseIndent) break
      const dedent = Math.min(currentIndent, baseIndent + markerWidth)
      itemLines.push(current.slice(dedent))
      i += 1
    }

    const content = parseBlocks(itemLines)
    items.push({
      type: 'listItem',
      content: content.length ? content : [{ type: 'paragraph' }],
    })
  }

  const attrs = ordered ? { start: Number(first[2].replace(/[.)]$/, '')) || 1 } : undefined
  return {
    node: {
      type: ordered ? 'orderedList' : 'bulletList',
      ...(attrs ? { attrs } : {}),
      content: items,
    },
    next: i,
  }
}

function parseBlocks(lines: string[]): JSONContent[] {
  const nodes: JSONContent[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i += 1
      continue
    }

    const fence = line.match(FENCE_RE)
    if (fence) {
      const parsed = parseCodeBlock(lines, i, fence[1])
      nodes.push(parsed.node)
      i = parsed.next
      continue
    }

    // 块级公式：$$ ... $$ 与 \[ ... \]，可单行也可跨行
    const singleDollar = line.match(/^\s*\$\$([\s\S]+?)\$\$\s*$/)
    if (singleDollar) {
      nodes.push(formulaBlock(singleDollar[1]))
      i += 1
      continue
    }
    const singleBracket = line.match(/^\s*\\\[([\s\S]+?)\\\]\s*$/)
    if (singleBracket) {
      nodes.push(formulaBlock(singleBracket[1]))
      i += 1
      continue
    }
    if (/^\s*\$\$/.test(line) || /^\s*\\\[/.test(line)) {
      const closer = /^\s*\$\$/.test(line) ? /\$\$\s*$/ : /\\\]\s*$/
      const body: string[] = [line.replace(/^\s*(\$\$|\\\[)/, '')]
      let closed = false
      i += 1
      while (i < lines.length) {
        const current = lines[i]
        if (closer.test(current)) {
          body.push(current.replace(closer, ''))
          i += 1
          closed = true
          break
        }
        body.push(current)
        i += 1
      }
      if (closed) {
        nodes.push(formulaBlock(body.join('\n')))
      } else {
        // 未闭合：保留原文，不静默删除
        nodes.push({
          type: 'paragraph',
          content: [{ type: 'text', text: body.join('\n') }],
        })
      }
      continue
    }

    const heading = line.match(HEADING_RE)
    if (heading) {
      nodes.push(headingNode(heading[1].length, heading[2]))
      i += 1
      continue
    }

    // Setext 标题：上一行文字 + 下一行 === 或 ---
    if (
      i + 1 < lines.length &&
      SETEXT_RE.test(lines[i + 1]) &&
      !isBlockStart(line)
    ) {
      const level = lines[i + 1].trim().startsWith('=') ? 1 : 2
      nodes.push(headingNode(level, line.trim()))
      i += 2
      continue
    }

    if (HR_RE.test(line)) {
      nodes.push({ type: 'horizontalRule' })
      i += 1
      continue
    }

    if (QUOTE_RE.test(line)) {
      const inner: string[] = []
      while (i < lines.length && QUOTE_RE.test(lines[i])) {
        inner.push(lines[i].replace(QUOTE_RE, '$1'))
        i += 1
      }
      const content = parseBlocks(inner)
      nodes.push({
        type: 'blockquote',
        content: content.length ? content : [{ type: 'paragraph' }],
      })
      continue
    }

    if (LIST_ITEM_RE.test(line)) {
      const parsed = parseList(lines, i)
      nodes.push(parsed.node)
      i = parsed.next
      continue
    }

    const paragraph: string[] = []
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      paragraph.push(lines[i].trim())
      i += 1
    }
    if (paragraph.length === 0) {
      paragraph.push(line.trim())
      i += 1
    }
    nodes.push(paragraphFromLines(paragraph))
  }

  return nodes
}

/** Markdown → Tiptap 文档，同时给出用于搜索和发现的纯文本 */
export function markdownToDoc(markdown: string): ParsedMarkdown {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n')
  const nodes = parseBlocks(lines)

  // Tiptap 文档至少要有一个块节点
  if (nodes.length === 0) nodes.push({ type: 'paragraph' })

  const doc: JSONContent = { type: 'doc', content: nodes }
  return { doc, text: docToPlainText(doc) }
}

function flattenText(node: JSONContent): string {
  if (node.type === 'text') return node.text ?? ''
  if (node.type === 'formula') return String(node.attrs?.latex ?? '')
  if (node.type === 'hardBreak') return ' '
  return (node.content ?? []).map(flattenText).join('')
}

/** 标题优先取第一个标题块，其次第一段，最后回退到原文首行 */
export function deriveTitle(markdown: string, doc: JSONContent): string {
  const blocks = doc.content ?? []
  const heading = blocks.find((node) => node.type === 'heading')
  const paragraph = blocks.find(
    (node) => node.type === 'paragraph' && flattenText(node).trim(),
  )

  let raw = heading ? flattenText(heading) : paragraph ? flattenText(paragraph) : ''
  if (!raw.trim()) {
    raw =
      markdown
        .split('\n')
        .find((line) => line.trim())
        ?.replace(/^[\s>#*+\-]+/, '')
        .replace(/\d+[.)]\s+/, '') ?? ''
  }

  const title = raw.replace(/\s+/g, ' ').trim()
  if (!title) return '未命名笔记'
  return title.length > 42 ? `${title.slice(0, 42).trim()}…` : title
}

function normalizeForMatch(value: string): string {
  return value
    .toLocaleLowerCase()
    .replace(/[\s\-_/·,，.。:：;；!！?？'"“”‘’()（）[\]【】<>《》|]+/g, '')
}

/** 同一门课在课堂笔记里的常见叫法，只用于匹配现有课程，不用于新建课程 */
const COURSE_ALIASES: string[][] = [
  ['高等数学', '高数', '微积分', '数学分析', 'calculus'],
  ['线性代数', '线代'],
  ['概率论', '概率统计', '概率论与数理统计'],
  ['电工电子', '电工学', '电工', '电路', '模拟电子', '数字电子', '模电', '数电'],
  ['Python', '程序设计', '编程基础'],
  ['大学物理'],
  ['大学英语'],
]

function aliasesFor(courseTitle: string): string[] {
  const normalized = normalizeForMatch(courseTitle)
  if (!normalized) return []
  const group = COURSE_ALIASES.find((aliases) =>
    aliases.some((alias) => {
      const value = normalizeForMatch(alias)
      return Boolean(value) && (normalized.includes(value) || value.includes(normalized))
    }),
  )
  return group ? group.map(normalizeForMatch) : [normalized]
}

/**
 * 课程匹配：只看现有课程，命中标题或正文前 800 字。
 * 无法可靠判断时返回 null，由调用方放入「未分类」。
 */
export function matchCourseForImport(
  title: string,
  text: string,
  courses: Course[],
): Course | null {
  const head = normalizeForMatch(`${title}\n${text.slice(0, 800)}`)
  if (!head) return null

  let bestCourse: Course | null = null
  let bestScore = 0

  for (const course of courses) {
    for (const alias of aliasesFor(course.title)) {
      if (alias.length < 2 || !head.includes(alias)) continue
      const score =
        alias.length * 2 + (normalizeForMatch(title) === alias ? 8 : 0)
      if (score > bestScore) {
        bestScore = score
        bestCourse = course
      }
    }
  }

  return bestCourse
}

function normalizeForDuplicate(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

export interface ImportNoteOptions {
  markdown: string
  courses: Course[]
  notes: Note[]
  concepts: Concept[]
}

export interface ImportNoteResult {
  noteId: string
  courseId: string
  courseTitle: string
  title: string
  duplicate: boolean
  matchedCourse: boolean
  linkedConcepts: string[]
  chars: number
}

/**
 * 整理并保存：解析 → 标题 → 课程归档 → 关联已有概念。
 * 只追加数据：不覆盖已有笔记、不修改课程、不新建概念、不建立概念关系。
 */
export async function importMarkdownNote(
  options: ImportNoteOptions,
): Promise<ImportNoteResult> {
  const raw = options.markdown.replace(/\r\n?/g, '\n').trim()
  if (!raw) throw new Error('请先粘贴要整理的笔记内容')

  const { doc, text } = markdownToDoc(raw)
  if (!text.trim()) throw new Error('没有识别到可保存的文字内容')

  const title = deriveTitle(raw, doc)
  const fingerprint = normalizeForDuplicate(text)

  // 重复点击 / 重复粘贴：直接打开原笔记，不新增数据
  const duplicate = options.notes.find(
    (note) => normalizeForDuplicate(note.text) === fingerprint,
  )
  if (duplicate) {
    return {
      noteId: duplicate.id,
      courseId: duplicate.courseId,
      courseTitle:
        options.courses.find((course) => course.id === duplicate.courseId)?.title ??
        UNCATEGORIZED_COURSE,
      title: duplicate.title.trim() || title,
      duplicate: true,
      matchedCourse: true,
      linkedConcepts: [],
      chars: text.replace(/\s+/g, '').length,
    }
  }

  const matched = matchCourseForImport(title, text, options.courses)
  const now = Date.now()
  const noteId = newId()

  let courseId: string
  let courseTitle: string
  let createdCourse: Course | null = null

  if (matched) {
    courseId = matched.id
    courseTitle = matched.title
  } else {
    const uncategorized = options.courses.find(
      (course) => course.title === UNCATEGORIZED_COURSE,
    )
    if (uncategorized) {
      courseId = uncategorized.id
      courseTitle = uncategorized.title
    } else {
      courseId = newId()
      courseTitle = UNCATEGORIZED_COURSE
      createdCourse = {
        id: courseId,
        title: courseTitle,
        source: 'user',
        createdAt: now,
        updatedAt: now,
      }
    }
  }

  const matchedConcepts = matchConceptsInText(text, options.concepts)

  const note: Note = {
    id: noteId,
    courseId,
    title,
    content: doc,
    text,
    // 原始粘贴文本单独保存：格式转换失败或被改写时仍可查看/复制
    rawMarkdown: options.markdown,
    source: 'user',
    createdAt: now,
    updatedAt: now,
  }

  await db.transaction('rw', db.courses, db.notes, db.concepts, async () => {
    if (createdCourse) await db.courses.add(createdCourse)
    await db.notes.add(note)

    // 只把新笔记挂到已有概念上；不创建概念，也不创建概念关系
    for (const match of matchedConcepts) {
      const current = await db.concepts.get(match.concept.id)
      if (!current || current.noteIds.includes(noteId)) continue
      await db.concepts.update(current.id, {
        noteIds: [...current.noteIds, noteId],
        updatedAt: Date.now(),
      })
    }
  })

  return {
    noteId,
    courseId,
    courseTitle,
    title,
    duplicate: false,
    matchedCourse: Boolean(matched),
    linkedConcepts: matchedConcepts.map((match) => match.concept.name),
    chars: text.replace(/\s+/g, '').length,
  }
}
