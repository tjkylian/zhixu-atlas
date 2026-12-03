import { useEffect, useMemo, useRef, useState } from 'react'
import type { Concept, Course, Mistake, Note } from '../types/models'
import { searchFormulas, type FormulaEntry } from '../lib/formulaLibrary'
import { searchPublicIndex } from '../data/knowledge/public'
import { BUILT_IN_NODES, builtInCourseId, builtInNodeId } from '../lib/atlas'
import { renderLatexToHtml } from '../lib/katex'
import {
  IconArchive,
  IconClose,
  IconConcept,
  IconFormula,
  IconGraph,
  IconNotebook,
  IconSearch,
} from './icons'
import { cn } from '../lib/utils'

interface QuickSearchProps {
  open: boolean
  initialQuery?: string
  notes: Note[]
  courses: Course[]
  concepts: Concept[]
  mistakes: Mistake[]
  onClose: () => void
  onOpenNote: (noteId: string, courseId: string) => void
  onOpenCourse: (courseId: string) => void
  onOpenConcept: (conceptId: string, courseId: string) => void
  onOpenMistake: (mistakeId: string) => void
  /** 打开公共知识图鉴中的概念（可能是按需加载的索引条目） */
  onOpenPublicConcept?: (nodeId: string, courseId: string) => void
}

type ResultKind = 'public' | 'concept' | 'note' | 'mistake' | 'course' | 'formula'

interface SearchResult {
  id: string
  kind: ResultKind
  title: string
  meta: string
  snippet?: string
  formula?: FormulaEntry
  run: () => void
}

const GROUP_LABEL: Record<ResultKind, string> = {
  public: '公共图鉴',
  concept: '概念',
  note: '笔记',
  mistake: '错题',
  course: '课程',
  formula: '公式',
}

function includes(haystack: string, needle: string): boolean {
  return haystack.toLocaleLowerCase().includes(needle)
}

function noteSnippet(note: Note, needle: string): string {
  const text = note.text.replace(/\s+/g, ' ').trim()
  if (!text) return '空白笔记'
  if (!needle) return text.slice(0, 56)
  const index = text.toLocaleLowerCase().indexOf(needle)
  if (index < 0) return text.slice(0, 56)
  const start = Math.max(0, index - 18)
  return `${start > 0 ? '…' : ''}${text.slice(start, start + 64)}…`
}

/**
 * Ctrl+K 统一搜索：笔记 / 课程 / 概念 / 公式按类型分组。
 * 只查本地数据，不会自动发起联网查询。
 */
export function QuickSearch({
  open,
  initialQuery = '',
  notes,
  courses,
  concepts,
  mistakes,
  onClose,
  onOpenNote,
  onOpenCourse,
  onOpenConcept,
  onOpenMistake,
  onOpenPublicConcept,
}: QuickSearchProps) {
  const [query, setQuery] = useState(initialQuery)
  const [activeIndex, setActiveIndex] = useState(0)
  const [expandedFormula, setExpandedFormula] = useState<FormulaEntry | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    setQuery(initialQuery)
    setActiveIndex(0)
    setExpandedFormula(null)
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open, initialQuery])

  const courseTitle = useMemo(() => {
    const map = new Map<string, string>()
    for (const course of courses) map.set(course.id, course.title)
    return map
  }, [courses])

  const needle = query.replace(/\s+/g, ' ').trim().toLocaleLowerCase()

  const results = useMemo<SearchResult[]>(() => {
    const list: SearchResult[] = []

    if (needle && onOpenPublicConcept) {
      for (const hit of searchPublicIndex(query, 6)) {
        list.push({
          id: `public-${hit.entry.k}`,
          kind: 'public',
          title: hit.entry.n,
          meta: hit.entry.s,
          snippet: hit.entry.p,
          run: () =>
            onOpenPublicConcept(
              builtInNodeId(hit.entry.k),
              builtInCourseId(hit.entry.s),
            ),
        })
      }
    }

    // 旧七学科的内置知识已完整加载，同样纳入统一搜索
    if (needle && onOpenPublicConcept) {
      const legacyHits = BUILT_IN_NODES.filter(
        (node) =>
          node.builtIn &&
          node.detailLoaded &&
          (includes(node.name, needle) ||
            includes(node.english, needle) ||
            node.aliases.some((alias) => includes(alias, needle)) ||
            includes(node.formula ?? '', needle)),
      ).slice(0, 4)
      for (const node of legacyHits) {
        list.push({
          id: `builtin-${node.id}`,
          kind: 'public',
          title: node.name,
          meta: node.subject,
          snippet: node.definition?.slice(0, 60),
          run: () =>
            onOpenPublicConcept(node.id, builtInCourseId(node.subject)),
        })
      }
    }

    const matchedConcepts = concepts
      .filter(
        (concept) =>
          !needle ||
          includes(concept.name, needle) ||
          includes(concept.summary, needle),
      )
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, needle ? 6 : 4)
    for (const concept of matchedConcepts) {
      list.push({
        id: `concept-${concept.id}`,
        kind: 'concept',
        title: concept.name,
        meta: concept.courseId
          ? (courseTitle.get(concept.courseId) ?? '概念')
          : '未归档概念',
        snippet: concept.summary?.slice(0, 52),
        run: () => {
          if (concept.courseId) onOpenConcept(concept.id, concept.courseId)
        },
      })
    }

    const matchedNotes = notes
      .filter(
        (note) =>
          !needle || includes(note.title, needle) || includes(note.text, needle),
      )
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, needle ? 8 : 4)
    for (const note of matchedNotes) {
      list.push({
        id: `note-${note.id}`,
        kind: 'note',
        title: note.title.trim() || '未命名笔记',
        meta: courseTitle.get(note.courseId) ?? '笔记',
        snippet: noteSnippet(note, needle),
        run: () => onOpenNote(note.id, note.courseId),
      })
    }

    const matchedMistakes = mistakes
      .filter((mistake) => {
        if (!needle) return true
        return includes(
          [
            mistake.title,
            mistake.question,
            mistake.answer,
            mistake.analysis,
            mistake.reason,
            mistake.knowledge.map((ref) => ref.name).join(' '),
          ].join('\n'),
          needle,
        )
      })
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, needle ? 5 : 3)
    for (const mistake of matchedMistakes) {
      list.push({
        id: `mistake-${mistake.id}`,
        kind: 'mistake',
        title: mistake.title.trim() || '未命名错题',
        meta: mistake.status === 'mastered' ? '已掌握' : '待复习',
        snippet:
          mistake.knowledge.map((ref) => ref.name).slice(0, 3).join(' / ') ||
          mistake.question.slice(0, 52),
        run: () => onOpenMistake(mistake.id),
      })
    }

    const matchedCourses = courses
      .filter((course) => !needle || includes(course.title, needle))
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, needle ? 4 : 3)
    for (const course of matchedCourses) {
      list.push({
        id: `course-${course.id}`,
        kind: 'course',
        title: course.title,
        meta: '课程',
        run: () => onOpenCourse(course.id),
      })
    }

    if (needle) {
      for (const formula of searchFormulas(query, '全部').slice(0, 5)) {
        list.push({
          id: `formula-${formula.id}`,
          kind: 'formula',
          title: formula.name,
          meta: formula.subject,
          formula,
          run: () => setExpandedFormula(formula),
        })
      }
    }

    return list
  }, [
    concepts,
    courseTitle,
    courses,
    mistakes,
    needle,
    notes,
    onOpenConcept,
    onOpenMistake,
    onOpenNote,
    onOpenCourse,
    onOpenPublicConcept,
    query,
  ])

  useEffect(() => {
    setActiveIndex(0)
    setExpandedFormula(null)
  }, [query])

  useEffect(() => {
    if (!open) return
    const active = listRef.current?.querySelector<HTMLElement>('[data-active="true"]')
    active?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  if (!open) return null

  const grouped = (
    ['public', 'concept', 'note', 'mistake', 'course', 'formula'] as ResultKind[]
  ).map((kind) => ({
    kind,
    items: results.filter((result) => result.kind === kind),
  }))

  function runResult(result: SearchResult) {
    if (result.kind === 'formula') {
      result.run()
      return
    }
    onClose()
    result.run()
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/25 px-3 pt-[7vh] backdrop-blur-[1px] md:pt-[12vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="atlas-pop w-full max-w-[660px] border-2 border-ink bg-surface shadow-sheet"
        role="dialog"
        aria-label="统一搜索"
      >
        <div className="flex items-center gap-2 border-b-2 border-ink px-3 py-2.5">
          <span className="shrink-0 text-ink-muted">
            <IconSearch size={16} />
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                onClose()
                return
              }
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                if (results.length === 0) return
                setActiveIndex((current) =>
                  (current + (event.key === 'ArrowDown' ? 1 : results.length - 1)) %
                  results.length,
                )
                return
              }
              if (event.key === 'Enter') {
                event.preventDefault()
                const result = results[activeIndex]
                if (result) runResult(result)
              }
            }}
            placeholder="搜索笔记、课程、概念、错题与公式…"
            aria-label="统一搜索输入"
            className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-muted"
          />
          <kbd className="hidden shrink-0 border border-ink/25 px-1.5 py-0.5 font-mono text-[12px] text-ink-muted md:block">
            ESC
          </kbd>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭统一搜索"
            className="-mr-1 shrink-0 p-1 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink"
          >
            <IconClose size={14} />
          </button>
        </div>

        <div ref={listRef} className="max-h-[60vh] overflow-y-auto">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-[14px] text-ink-soft">没有找到匹配的内容</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink-muted">
                试试更短的关键词，或先记录一条相关笔记。知序不会自动联网查询。
              </p>
            </div>
          ) : (
            grouped.map((group) =>
              group.items.length === 0 ? null : (
                <section key={group.kind} aria-label={`搜索结果 · ${GROUP_LABEL[group.kind]}`}>
                  <p className="sticky top-0 z-10 border-y border-ink/15 bg-paper/95 px-3 py-1.5 text-[12.5px] font-medium tracking-[0.04em] text-ink-soft">
                    {GROUP_LABEL[group.kind]}
                    <span className="ml-1.5 tabular-nums">{group.items.length}</span>
                  </p>
                  {group.items.map((result) => {
                    const index = results.indexOf(result)
                    const isActive = index === activeIndex
                    const expanded =
                      result.kind === 'formula' &&
                      expandedFormula?.id === result.formula?.id
                    return (
                      <div key={result.id}>
                        <button
                          type="button"
                          data-active={isActive}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => runResult(result)}
                          className={cn(
                            'flex min-h-[48px] w-full items-start gap-2.5 border-l-2 px-3 py-2.5 text-left transition-colors',
                            isActive
                              ? 'border-l-klein bg-klein-soft/35'
                              : 'border-l-transparent hover:bg-paper/60',
                          )}
                        >
                          <span
                            className={cn(
                              'mt-0.5 shrink-0',
                              isActive ? 'text-klein' : 'text-ink-muted',
                            )}
                          >
                            {result.kind === 'concept' ? (
                              <IconConcept size={14} />
                            ) : result.kind === 'public' ? (
                              <IconGraph size={14} />
                            ) : result.kind === 'note' ? (
                              <IconNotebook size={14} />
                            ) : result.kind === 'mistake' ? (
                              <IconArchive size={14} />
                            ) : result.kind === 'course' ? (
                              <IconGraph size={14} />
                            ) : (
                              <IconFormula size={14} />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline justify-between gap-2">
                              <span className="truncate text-[14px] text-ink">
                                {result.title}
                              </span>
                              <span className="shrink-0 text-[12.5px] text-ink-muted">
                                {result.meta}
                              </span>
                            </span>
                            {result.snippet && (
                              <span className="mt-0.5 block truncate text-[13px] text-ink-muted">
                                {result.snippet}
                              </span>
                            )}
                          </span>
                        </button>
                        {expanded && result.formula && (
                          <div className="border-y border-ink/15 bg-paper/45 px-3 py-2.5">
                            <div
                              className="overflow-x-auto text-[15px] text-ink"
                              dangerouslySetInnerHTML={{
                                __html: renderLatexToHtml(result.formula.latex, true),
                              }}
                            />
                            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">
                              {result.formula.symbols}
                            </p>
                            {result.formula.conditions && (
                              <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                                适用条件：{result.formula.conditions}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </section>
              ),
            )
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-ink/20 px-3 py-2.5">
          <span className="text-[12.5px] text-ink-muted">
            ↑↓ 选择 · Enter 打开 · Esc 关闭
          </span>
          <span className="hidden text-[12.5px] text-ink-muted md:block">
            Ctrl / ⌘ + K
          </span>
        </div>
      </div>
    </div>
  )
}
