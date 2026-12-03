import type { Node as PMNode } from '@tiptap/pm/model'
import type { Concept, Note } from '../types/models'

/** 正文概念识别：过短的名称误判率高，过长的名称会整段高亮 */
export const HIGHLIGHT_MIN_LENGTH = 2
export const HIGHLIGHT_MAX_LENGTH = 24

/** 概念名称归一化：合并连续空白并去掉首尾空格 */
export function normalizeConceptName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim()
}

/** 同名判断：忽略大小写与多余空白 */
export function isSameConceptName(a: string, b: string): boolean {
  return (
    normalizeConceptName(a).toLocaleLowerCase() ===
    normalizeConceptName(b).toLocaleLowerCase()
  )
}

function findOnce(doc: PMNode, needle: string): { from: number; to: number } | null {
  let range: { from: number; to: number } | null = null
  doc.descendants((node, pos) => {
    if (range) return false
    if (!node.isText || !node.text) return
    const index = node.text.indexOf(needle)
    if (index !== -1) {
      range = { from: pos + index, to: pos + index + needle.length }
      return false
    }
  })
  return range
}

/**
 * 在正文中定位概念名称，用于从概念跳回来源笔记的具体内容。
 * 若完整名称匹配不到（例如概念名来自跨段落的选中文字），退化为前 10 个字符。
 */
export function findTextRange(
  doc: PMNode,
  search: string,
): { from: number; to: number } | null {
  const needle = normalizeConceptName(search)
  if (!needle) return null

  const exact = findOnce(doc, needle)
  if (exact) return exact
  if (needle.length > 10) return findOnce(doc, needle.slice(0, 10))
  return null
}

/**
 * 「可能相关」建议：两个概念同时出现在同一篇来源笔记中。
 * 仅作为建议展示，是否建立关系由用户点击决定。
 */
export function findRelatedSuggestions(
  concept: Concept,
  concepts: Concept[],
  notes: Note[],
  relatedIds: Set<string>,
): Array<{ concept: Concept; noteId: string }> {
  const sourceNotes = concept.noteIds
    .map((id) => notes.find((note) => note.id === id))
    .filter((note): note is Note => Boolean(note))
  if (sourceNotes.length === 0) return []

  const suggestions: Array<{ concept: Concept; noteId: string }> = []
  for (const other of concepts) {
    if (other.id === concept.id || relatedIds.has(other.id)) continue
    const needle = normalizeConceptName(other.name).toLocaleLowerCase()
    if (!needle) continue
    const hitNote = sourceNotes.find((note) =>
      note.text.toLocaleLowerCase().includes(needle),
    )
    if (hitNote) suggestions.push({ concept: other, noteId: hitNote.id })
  }
  return suggestions.sort((a, b) => b.concept.updatedAt - a.concept.updatedAt)
}
