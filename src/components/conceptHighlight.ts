import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet, type EditorView } from '@tiptap/pm/view'
import type { Node as PMNode } from '@tiptap/pm/model'
import {
  HIGHLIGHT_MAX_LENGTH,
  HIGHLIGHT_MIN_LENGTH,
  normalizeConceptName,
} from '../lib/concepts'
import { glossaryNeedles } from '../lib/glossary'

export interface ConceptRef {
  id: string
  name: string
}

export const CONCEPT_HIGHLIGHT_REFRESH = 'conceptHighlightRefresh'

/** 停止输入后延迟重扫，避免每个字符都重建全部标记 */
const RESCAN_DELAY = 160

interface PreparedConcept {
  id: string
  needle: string
  latin: boolean
}

interface Match {
  from: number
  to: number
  id: string
  kind: 'concept' | 'term'
}

const LATIN_NAME = /^[A-Za-z][A-Za-z0-9 +#._-]*$/
const WORD_CHAR = /[A-Za-z0-9_]/

function isWordChar(char: string | undefined): boolean {
  return Boolean(char) && WORD_CHAR.test(char as string)
}

function prepareConcepts(concepts: ConceptRef[]): PreparedConcept[] {
  // 同名概念只保留一个标记
  const seen = new Set<string>()
  const prepared: PreparedConcept[] = []

  concepts.forEach((concept) => {
    const name = normalizeConceptName(concept.name)
    if (name.length < HIGHLIGHT_MIN_LENGTH || name.length > HIGHLIGHT_MAX_LENGTH) {
      return
    }
    const needle = name.toLocaleLowerCase()
    if (seen.has(needle)) return
    seen.add(needle)
    prepared.push({
      id: concept.id,
      needle,
      latin: LATIN_NAME.test(name),
    })
  })

  // 长名称优先，避免「极限」抢在「函数极限」之前匹配
  return prepared.sort((a, b) => b.needle.length - a.needle.length)
}

function overlaps(from: number, to: number, ranges: Match[]): boolean {
  return ranges.some((range) => from < range.to && to > range.from)
}

function buildDecorations(doc: PMNode, concepts: ConceptRef[]): DecorationSet {
  const prepared = prepareConcepts(concepts)
  const terms = glossaryNeedles()
  if (prepared.length === 0 && terms.length === 0) return DecorationSet.empty

  const decorations: Decoration[] = []
  doc.descendants((node, pos) => {
    // 代码块整段跳过，避免把变量名或关键字当作学科术语
    if (node.type.name === 'codeBlock') return false
    if (!node.isText || !node.text) return
    // 行内代码同理：公式与代码片段内部不做识别
    if (node.marks.some((mark) => mark.type.name === 'code')) return

    const text = node.text
    const lower = text.toLocaleLowerCase()
    const matches: Match[] = []

    // 用户已有概念优先占用范围
    for (const concept of prepared) {
      let index = lower.indexOf(concept.needle)
      while (index !== -1) {
        const end = index + concept.needle.length
        // 英文术语要求单词边界：learn 不匹配 learning，AI 不匹配 AIGC
        const bounded =
          !concept.latin ||
          (!isWordChar(text[index - 1]) && !isWordChar(text[end]))
        if (bounded && !overlaps(index, end, matches)) {
          matches.push({ from: index, to: end, id: concept.id, kind: 'concept' })
        }
        index = lower.indexOf(concept.needle, index + 1)
      }
    }

    // 本地词库术语与已有概念不重叠时再标记
    for (const term of terms) {
      let index = lower.indexOf(term.needle)
      while (index !== -1) {
        const end = index + term.needle.length
        const bounded =
          !term.latin ||
          (!isWordChar(text[index - 1]) && !isWordChar(text[end]))
        if (bounded && !overlaps(index, end, matches)) {
          matches.push({ from: index, to: end, id: term.key, kind: 'term' })
        }
        index = lower.indexOf(term.needle, index + 1)
      }
    }

    if (matches.length === 0) return

    matches.sort((a, b) => a.from - b.from || b.to - a.to)
    const kept: Match[] = []
    for (const match of matches) {
      if (overlaps(match.from, match.to, kept)) continue
      kept.push(match)
      decorations.push(
        Decoration.inline(pos + match.from, pos + match.to, {
          class: match.kind === 'concept' ? 'concept-hit' : 'glossary-hit',
          ...(match.kind === 'concept'
            ? { 'data-concept-id': match.id }
            : { 'data-glossary-key': match.id }),
        }),
      )
    }
  })

  return DecorationSet.create(doc, decorations)
}

/**
 * 在正文中标记已有概念：只做装饰，不改写文档、不影响光标。
 * 输入过程中先映射旧标记（开销小），停止输入后再整体重扫一次。
 */
export function createConceptHighlight(getConcepts: () => ConceptRef[]) {
  const key = new PluginKey<DecorationSet>('conceptHighlight')

  return Extension.create({
    name: 'conceptHighlight',
    addProseMirrorPlugins() {
      let editorView: EditorView | null = null
      let rescanTimer: number | null = null

      const clearTimer = () => {
        if (rescanTimer !== null) {
          window.clearTimeout(rescanTimer)
          rescanTimer = null
        }
      }

      /** 停止输入后触发一次整体重扫，输入过程中只映射旧标记 */
      const scheduleRescan = () => {
        clearTimer()
        rescanTimer = window.setTimeout(() => {
          rescanTimer = null
          if (!editorView || editorView.isDestroyed) return
          try {
            editorView.dispatch(
              editorView.state.tr.setMeta(CONCEPT_HIGHLIGHT_REFRESH, true),
            )
          } catch (error) {
            console.warn('概念识别刷新失败', error)
          }
        }, RESCAN_DELAY)
      }

      return [
        new Plugin<DecorationSet>({
          key,
          state: {
            init: (_config, state) => {
              try {
                return buildDecorations(state.doc, getConcepts())
              } catch (error) {
                console.warn('概念识别初始化失败，已跳过标记', error)
                return DecorationSet.empty
              }
            },
            apply: (tr, previous) => {
              if (tr.getMeta(CONCEPT_HIGHLIGHT_REFRESH)) {
                try {
                  return buildDecorations(tr.doc, getConcepts())
                } catch (error) {
                  console.warn('概念识别失败，保留上一次标记', error)
                  return previous
                }
              }
              if (!tr.docChanged) return previous
              scheduleRescan()
              return previous.map(tr.mapping, tr.doc)
            },
          },
          props: {
            decorations(state) {
              return key.getState(state)
            },
          },
          view(view) {
            editorView = view
            return {
              destroy() {
                if (editorView === view) editorView = null
                clearTimer()
              },
            }
          },
        }),
      ]
    },
  })
}
