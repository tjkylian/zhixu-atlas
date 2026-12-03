import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Concept, Course, Mistake, Note, Relation } from '../types/models'
import { buildExcerpt } from '../lib/discovery'
import { isSameConceptName } from '../lib/concepts'
import { formulasForConcept } from '../lib/formulaLibrary'
import { findGlossaryEntryByName } from '../lib/glossary'
import {
  BUILT_IN_NODES,
  nodeFromKnowledge,
  publicStubNode,
  builtInNodeId,
  toAtlasNode,
  type AtlasNode,
} from '../lib/atlas'
import {
  CATEGORY_SUBJECTS,
  KNOWLEDGE_CATEGORIES,
  SUBJECT_BY_NAME,
  categoryName,
  categoryOfSubject,
  type CategoryId,
} from '../data/knowledge/taxonomy'
import {
  PUBLIC_CONCEPT_INDEX,
  isSubjectLoaded,
  loadPublicConcept,
  loadSubjectConcepts,
} from '../data/knowledge/public'
import { MODEL_META } from '../models/catalog'
import { resolveConceptModel } from '../models/conceptModelMap'
import type { ModelId } from '../models/types'
import { ModelHost } from '../models/ModelHost'
import { KNOWLEDGE_PLATES, courseTone, matchPlate } from '../lib/knowledgePlates'
import { cn, makeSnippet } from '../lib/utils'
import { PlateFigure } from './PlateFigure'
import { MathFormula, MathText } from './MathText'
import {
  IconArrowLeft,
  IconClose,
  IconConcept,
  IconFocus,
  IconLink,
  IconNotebook,
  IconPencil,
  IconSearch,
  IconStar,
  IconStarFilled,
} from './icons'

type DirFilter = 'all' | 'linked' | 'personal'

/** 统一目录中的一行：内置定义与个人概念按「学科 + 名称」聚合 */
interface ConceptRow {
  key: string
  name: string
  builtInNode: AtlasNode | null
  personalNodes: AtlasNode[]
  representative: AtlasNode
  noteIds: string[]
  noteCount: number
}

interface DirectorySubject {
  id: string
  name: string
  english: string
  intro: string
  registered: boolean
  rows: ConceptRow[]
}

interface DirectoryCategory {
  id: string
  index: string
  name: string
  english: string
  intro: string
  personal: boolean
  subjects: DirectorySubject[]
}

interface KnowledgeMapProps {
  concepts: Concept[]
  relations: Relation[]
  notes: Note[]
  courses: Course[]
  /** 错题：用于展示概念下真实关联的错题数量与入口 */
  mistakes: Mistake[]
  activeNoteId: string | null
  initialCourseId?: string | null
  initialConceptId?: string | null
  /** 进入来源，决定左上角返回文案 */
  returnTo: 'home' | 'note' | 'mistake'
  onClose: () => void
  onOpenConcept: (conceptId: string) => void
  onOpenNote: (noteId: string, courseId: string) => void
  onOpenMistake: (mistakeId: string, queueIds: string[]) => void
  /** 真实收藏状态与操作 */
  favoriteKeys: Set<string>
  onToggleFavorite: (input: {
    type: 'concept' | 'model'
    targetId: string
    label: string
    sub?: string
  }) => void
  /** 用户主动查看概念时记录最近位置 */
  onVisitConcept?: (node: { id: string; name: string }) => void
}

const UNFILED_COLOR = '#a9a294'

const KIND_LABEL: Record<Relation['kind'], string> = {
  related: '相关',
  prerequisite: '前置',
  contrast: '对照',
}

const EXPANDED_CATEGORIES_KEY = 'zhixu-atlas:atlas-expanded-categories'
const EXPANDED_SUBJECTS_KEY = 'zhixu-atlas:atlas-expanded-subjects'

const FILTERS: Array<{ id: DirFilter; label: string }> = [
  { id: 'all', label: '全部知识' },
  { id: 'linked', label: '已关联笔记' },
  { id: 'personal', label: '个人创建' },
]

const HUMANITIES: CategoryId[] = ['literature', 'history', 'philosophy', 'art']

function readSet(key: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    return new Set(Array.isArray(parsed) ? parsed.map(String) : [])
  } catch {
    return new Set()
  }
}

function persistSet(key: string, value: Set<string>) {
  try {
    window.localStorage.setItem(key, JSON.stringify([...value]))
  } catch {
    // 本地存储不可用时只影响本次会话
  }
}

interface ExcerptParts {
  note: Note | null
  before: string
  hit: string
  after: string
}

function shortName(name: string, max = 12): string {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name
}

function indexLabel(value: number): string {
  return String(value).padStart(2, '0')
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, '').toLocaleLowerCase()
}

function nodeParts(node: AtlasNode, notes: Note[]): ExcerptParts {
  for (const noteId of node.noteIds) {
    const note = notes.find((item) => item.id === noteId)
    if (!note || !note.text.trim()) continue
    const name = node.name.trim()
    const at = name ? note.text.toLocaleLowerCase().indexOf(name.toLocaleLowerCase()) : -1
    if (at < 0) continue
    return { note, ...buildExcerpt(note.text, name, at) }
  }
  const fallback = node.noteIds
    .map((id) => notes.find((item) => item.id === id))
    .find((note): note is Note => Boolean(note && note.text.trim()))
  if (fallback) {
    return {
      note: fallback,
      before: '',
      hit: '',
      after: makeSnippet(fallback.text, 120),
    }
  }
  return { note: null, before: '', hit: '', after: '' }
}

function compactParts(
  parts: ExcerptParts,
  beforeLimit = 42,
  afterLimit = 84,
): ExcerptParts {
  const before =
    beforeLimit <= 0
      ? ''
      : parts.before.length > beforeLimit
        ? `…${parts.before.slice(-beforeLimit)}`
        : parts.before
  const after =
    parts.after.length > afterLimit
      ? `${parts.after.slice(0, afterLimit)}…`
      : parts.after
  return { ...parts, before, after }
}

/**
 * 同一学科内的概念聚合成一行：
 * - 内置定义与个人同名概念合并，内置定义作为展示代表；
 * - 个人概念的笔记数量聚合到这一行，但个人数据身份不变；
 * - 不同学科的同名概念分属不同学科分支，不会被错误合并。
 */
function buildConceptRows(
  builtIns: AtlasNode[],
  personalNodes: AtlasNode[],
): ConceptRow[] {
  const map = new Map<string, ConceptRow>()
  const order: string[] = []

  const ensure = (node: AtlasNode): ConceptRow => {
    const key = normalizeText(node.name)
    let row = map.get(key)
    if (!row) {
      row = {
        key: '',
        name: node.name,
        builtInNode: null,
        personalNodes: [],
        representative: node,
        noteIds: [],
        noteCount: 0,
      }
      map.set(key, row)
      order.push(key)
    }
    return row
  }

  for (const node of builtIns) {
    const row = ensure(node)
    if (!row.builtInNode) row.builtInNode = node
  }
  for (const node of personalNodes) {
    ensure(node).personalNodes.push(node)
  }

  return order.map((key) => {
    const row = map.get(key)!
    const noteIds: string[] = []
    for (const node of row.personalNodes) {
      for (const id of node.noteIds) {
        if (!noteIds.includes(id)) noteIds.push(id)
      }
    }
    if (row.builtInNode) {
      row.representative = row.builtInNode
      row.key = `b:${row.builtInNode.id}`
    } else {
      row.representative = row.personalNodes[0]
      row.key = `p:${row.representative.id}`
    }
    row.noteIds = noteIds
    row.noteCount = noteIds.length
    return row
  })
}

function ReadingSection({
  label,
  dense,
  children,
  accent = false,
}: {
  label: string
  dense: boolean
  children: ReactNode
  accent?: boolean
}) {
  return (
    <section
      className={cn('border-t border-ink/20', dense ? 'px-4 py-3' : 'py-5')}
    >
      <p className="font-mono text-[11.5px] tracking-[0.14em] text-ink-muted">
        {label}
      </p>
      <div
        className={cn(
          dense
            ? 'mt-1.5 text-[15px] leading-[1.75] text-ink-soft'
            : 'mt-2 text-[16.5px] leading-[1.85] text-ink-soft',
          accent && 'border-l-2 border-vermillion/70 pl-2.5',
        )}
      >
        {children}
      </div>
    </section>
  )
}

/**
 * 知识图鉴：统一按「学科门类 → 具体学科 → 知识概念」组织全部知识。
 *
 * - 内置知识与个人概念在同一个学科体系下展示，同名概念聚合为一行；
 * - 笔记数量用小型笔记图标提示，不再逐条标注数据来源；
 * - 页面按内容能力自动选择：动态模型型 / 静态图版型 / 知识阅读型；
 * - 没有图解时直接使用编辑式阅读布局，不保留占位容器；
 * - 全局关系织线收进独立入口，详情下方只显示当前概念的真实关联。
 */
export function KnowledgeMap({
  concepts,
  relations,
  notes,
  courses,
  mistakes,
  activeNoteId,
  initialCourseId,
  initialConceptId,
  returnTo,
  onClose,
  onOpenConcept,
  onOpenNote,
  onOpenMistake,
  favoriteKeys,
  onToggleFavorite,
  onVisitConcept,
}: KnowledgeMapProps) {
  const activeNoteCourseId = useMemo(
    () => notes.find((note) => note.id === activeNoteId)?.courseId ?? null,
    [notes, activeNoteId],
  )

  const titleByCourseId = useMemo(
    () => new Map(courses.map((course) => [course.id, course.title])),
    [courses],
  )

  const courseById = useMemo(
    () => new Map(courses.map((course) => [course.id, course])),
    [courses],
  )

  const userNodes = useMemo<AtlasNode[]>(
    () =>
      concepts.map((concept) =>
        toAtlasNode(
          concept,
          titleByCourseId.get(concept.courseId ?? '') ?? '未分类',
        ),
      ),
    [concepts, titleByCourseId],
  )

  /** 公共知识分片的详情缓存：key 为节点 id */
  const [details, setDetails] = useState<Map<string, AtlasNode>>(() => new Map())
  /** 正在加载的学科或概念，用于给出真实状态提示 */
  const [detailLoadingId, setDetailLoadingId] = useState<string | null>(null)
  const [detailError, setDetailError] = useState<{ id: string; message: string } | null>(
    null,
  )
  const [reloadToken, setReloadToken] = useState(0)

  /** 旧七学科完整内容 + 公共图鉴索引节点，详情加载后覆盖为完整节点 */
  const builtInNodes = useMemo<AtlasNode[]>(() => {
    const stubs = PUBLIC_CONCEPT_INDEX.map(publicStubNode)
    const list = [...BUILT_IN_NODES, ...stubs]
    if (details.size === 0) return list
    return list.map((node) => details.get(node.id) ?? node)
  }, [details])

  const allNodes = useMemo<AtlasNode[]>(
    () => [...userNodes, ...builtInNodes],
    [userNodes, builtInNodes],
  )

  const nodeById = useMemo(() => {
    const map = new Map<string, AtlasNode>()
    allNodes.forEach((node) => map.set(node.id, node))
    return map
  }, [allNodes])

  /** 名称索引：用于相关概念与易混淆概念跳转 */
  const nodeByName = useMemo(() => {
    const map = new Map<string, AtlasNode>()
    allNodes.forEach((node) => {
      const key = normalizeText(node.name)
      if (!key) return
      const existing = map.get(key)
      // 内置知识优先，避免个人同名概念遮挡公共条目
      if (!existing || (!existing.builtIn && node.builtIn)) map.set(key, node)
    })
    return map
  }, [allNodes])

  /** 每个节点对应的动态模型：内置概念显式映射，用户概念按名称精确匹配 */
  const modelIndex = useMemo(() => {
    const map = new Map<string, ModelId>()
    allNodes.forEach((node) => {
      const id = resolveConceptModel({
        name: node.name,
        subject: node.subject,
        declaredModelId: node.modelId,
      })
      if (id) map.set(node.id, id)
    })
    return map
  }, [allNodes])

  /** 独立动态模型数量：按唯一模型 ID 统计，而不是概念映射条数 */
  const uniqueModelCount = useMemo(
    () => new Set([...modelIndex.values()]).size,
    [modelIndex],
  )

  /** 统一知识目录：门类 → 学科 → 聚合后的概念行 */
  const directory = useMemo<DirectoryCategory[]>(() => {
    const personalBySubject = new Map<string, AtlasNode[]>()
    const customGroups = new Map<string, { id: string; title: string; nodes: AtlasNode[] }>()
    const unfiled: AtlasNode[] = []

    for (const node of userNodes) {
      if (SUBJECT_BY_NAME.has(node.subject)) {
        const list = personalBySubject.get(node.subject) ?? []
        list.push(node)
        personalBySubject.set(node.subject, list)
        continue
      }
      const course = node.courseId ? courseById.get(node.courseId) : null
      if (course) {
        const group =
          customGroups.get(course.id) ?? { id: course.id, title: course.title, nodes: [] }
        group.nodes.push(node)
        customGroups.set(course.id, group)
      } else {
        unfiled.push(node)
      }
    }

    const categories: DirectoryCategory[] = KNOWLEDGE_CATEGORIES.map((category) => ({
      id: category.id,
      index: category.index,
      name: category.name,
      english: category.english,
      intro: category.intro,
      personal: false,
      subjects: CATEGORY_SUBJECTS[category.id].map((def) => ({
        id: def.id,
        name: def.name,
        english: def.english,
        intro: def.intro,
        registered: true,
        rows: buildConceptRows(
          builtInNodes.filter((node) => node.subject === def.name),
          personalBySubject.get(def.name) ?? [],
        ),
      })),
    }))

    const personalSubjects: DirectorySubject[] = [
      ...courses
        .map((course) => customGroups.get(course.id))
        .filter(
          (group): group is { id: string; title: string; nodes: AtlasNode[] } =>
            Boolean(group),
        )
        .map((group) => ({
          id: `mine:${group.id}`,
          name: group.title,
          english: '',
          intro: '你创建的个人课程',
          registered: false,
          rows: buildConceptRows([], group.nodes),
        })),
      ...(unfiled.length > 0
        ? [
            {
              id: 'mine:unfiled',
              name: '未归类',
              english: 'Unsorted',
              intro: '还没有归入课程的个人概念',
              registered: false,
              rows: buildConceptRows([], unfiled),
            },
          ]
        : []),
    ]

    if (personalSubjects.length > 0) {
      categories.push({
        id: 'mine',
        index: '★',
        name: '我的课程',
        english: 'My Courses',
        intro: '自定义课程与暂时无法归入学科的个人知识',
        personal: true,
        subjects: personalSubjects,
      })
    }

    return categories
  }, [builtInNodes, userNodes, courses, courseById])

  const directoryRows = useMemo(
    () =>
      directory.flatMap((category) =>
        category.subjects.flatMap((subject) =>
          subject.rows.map((row) => ({ row, category, subject })),
        ),
      ),
    [directory],
  )

  const rowKeyByNodeId = useMemo(() => {
    const map = new Map<string, string>()
    directoryRows.forEach(({ row }) => {
      map.set(row.representative.id, row.key)
      if (row.builtInNode) map.set(row.builtInNode.id, row.key)
      row.personalNodes.forEach((node) => map.set(node.id, row.key))
    })
    return map
  }, [directoryRows])

  const rowCount = directoryRows.length
  const builtInRowCount = useMemo(
    () => directoryRows.filter(({ row }) => Boolean(row.builtInNode)).length,
    [directoryRows],
  )
  const linkedRowCount = useMemo(
    () => directoryRows.filter(({ row }) => row.noteCount > 0).length,
    [directoryRows],
  )
  const personalRowCount = useMemo(
    () => directoryRows.filter(({ row }) => row.personalNodes.length > 0).length,
    [directoryRows],
  )
  const subjectCount = useMemo(
    () => directory.reduce((sum, category) => sum + category.subjects.length, 0),
    [directory],
  )

  const initialConcept = useMemo(
    () => (initialConceptId ? nodeById.get(initialConceptId) ?? null : null),
    [nodeById, initialConceptId],
  )

  const [selectedId, setSelectedId] = useState<string | null>(
    initialConcept?.id ?? null,
  )
  /** 浏览历史：点击相关概念后可以回到上一个查看的概念 */
  const [history, setHistory] = useState<string[]>([])
  /** 轻量搜索：概念名、英文名、别名与公式名 */
  const [search, setSearch] = useState('')
  /** 统一目录展开状态：默认全部折叠，状态写入本机 */
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(() =>
    readSet(EXPANDED_CATEGORIES_KEY),
  )
  const [expandedSubjects, setExpandedSubjects] = useState<Set<string>>(() =>
    readSet(EXPANDED_SUBJECTS_KEY),
  )
  /** 轻量筛选：全部 / 已关联笔记 / 个人创建 */
  const [dirFilter, setDirFilter] = useState<DirFilter>('all')
  /** 移动端知识目录抽屉 */
  const [dirOpen, setDirOpen] = useState(false)
  /** 全局关系织线独立入口 */
  const [threadsOpen, setThreadsOpen] = useState(false)
  /** 专注阅读：隐藏目录与次要信息，只保留图版与概念正文 */
  const [focus, setFocus] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (event.defaultPrevented) return
      if (threadsOpen) {
        setThreadsOpen(false)
        return
      }
      if (focus) {
        setFocus(false)
        return
      }
      if (dirOpen) {
        setDirOpen(false)
        return
      }
      if (search) {
        setSearch('')
        return
      }
      onClose()
    }
    window.addEventListener('keydown', handleKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previous
    }
  }, [onClose, search, focus, dirOpen, threadsOpen])

  function sanitizeCategory(node: AtlasNode): CategoryId | null {
    if (node.category) return node.category as CategoryId
    return categoryOfSubject(node.subject)
  }

  function expandCategory(id: string) {
    setExpandedCategories((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev).add(id)
      persistSet(EXPANDED_CATEGORIES_KEY, next)
      return next
    })
  }

  function expandSubject(id: string) {
    setExpandedSubjects((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev).add(id)
      persistSet(EXPANDED_SUBJECTS_KEY, next)
      return next
    })
  }

  function ensurePathExpanded(node: AtlasNode) {
    const def = SUBJECT_BY_NAME.get(node.subject)
    if (def) {
      expandCategory(def.category)
      expandSubject(def.id)
      return
    }
    if (node.courseId && courseById.has(node.courseId)) {
      expandCategory('mine')
      expandSubject(`mine:${node.courseId}`)
    } else {
      expandCategory('mine')
      expandSubject('mine:unfiled')
    }
  }

  /** 从笔记进入时展开对应学科 / 课程 */
  useEffect(() => {
    if (initialConcept) ensurePathExpanded(initialConcept)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // 只有从笔记进入或显式指定课程时才自动展开上下文；
    // 从首页进入时保持目录默认折叠，避免干扰自由浏览。
    const courseId =
      initialCourseId ?? (returnTo === 'note' ? activeNoteCourseId : null)
    if (!courseId) return
    const course = courseById.get(courseId)
    if (!course) return
    const def = SUBJECT_BY_NAME.get(course.title)
    if (def) {
      expandCategory(def.category)
      expandSubject(def.id)
    } else {
      expandCategory('mine')
      expandSubject(`mine:${courseId}`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNoteCourseId, initialCourseId, returnTo, courseById])

  /** 搜索语料只包含轻量字段，不触发公共图鉴详情加载 */
  const searchIndex = useMemo(
    () =>
      directoryRows.map(({ row, category, subject }) => {
        const node = row.representative
        const glossary = node.builtIn ? null : findGlossaryEntryByName(node.name)
        const aliases = node.builtIn ? node.aliases : glossary?.aliases ?? []
        const formulaNames = node.builtIn
          ? []
          : formulasForConcept(node.id, node.name).map((formula) => formula.name)
        const plateId = matchPlate(node.name, subject.name)
        return {
          row,
          category,
          subject,
          name: normalizeText(node.name),
          english: normalizeText(node.english),
          aliases: aliases.map(normalizeText),
          formulaNames: formulaNames.map(normalizeText),
          formula: normalizeText(node.formula ?? ''),
          plateFormula: plateId
            ? normalizeText(KNOWLEDGE_PLATES[plateId].formula)
            : '',
          modelId: modelIndex.get(node.id) ?? null,
        }
      }),
    [directoryRows, modelIndex],
  )

  const searchResults = useMemo(() => {
    const needle = normalizeText(search)
    if (!needle) return []
    return searchIndex
      .map((item) => {
        let score = 0
        if (item.name === needle) score += 160
        else if (item.name.startsWith(needle)) score += 120
        else if (item.name.includes(needle)) score += 100
        if (item.english.includes(needle)) score += 70
        if (item.aliases.some((alias) => alias.includes(needle))) score += 60
        if (item.formulaNames.some((name) => name.includes(needle))) score += 40
        if (item.formula.includes(needle)) score += 35
        if (item.plateFormula.includes(needle)) score += 20
        return { ...item, score }
      })
      .filter((item) => item.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score || a.row.name.localeCompare(b.row.name),
      )
      .slice(0, 16)
  }, [search, searchIndex])

  const filteredDirectory = useMemo(() => {
    if (dirFilter === 'all') return directory
    return directory
      .map((category) => ({
        ...category,
        subjects: category.subjects
          .map((subject) => ({
            ...subject,
            rows: subject.rows.filter((row) =>
              dirFilter === 'linked'
                ? row.noteCount > 0
                : row.personalNodes.length > 0,
            ),
          }))
          .filter((subject) => subject.rows.length > 0),
      }))
      .filter((category) => category.subjects.length > 0)
  }, [directory, dirFilter])

  const totalRefs = userNodes.reduce((sum, node) => sum + node.noteIds.length, 0)

  const relationCountByConcept = useMemo(() => {
    const map = new Map<string, number>()
    relations.forEach((relation) => {
      map.set(relation.fromConceptId, (map.get(relation.fromConceptId) ?? 0) + 1)
      map.set(relation.toConceptId, (map.get(relation.toConceptId) ?? 0) + 1)
    })
    return map
  }, [relations])

  const mistakeCountByConcept = useMemo(() => {
    const map = new Map<string, number>()
    allNodes.forEach((node) => {
      map.set(
        node.id,
        mistakes.filter((mistake) =>
          mistake.knowledge.some((ref) => isSameConceptName(ref.name, node.name)),
        ).length,
      )
    })
    return map
  }, [allNodes, mistakes])

  const selected = selectedId ? nodeById.get(selectedId) ?? null : null
  const featureNode = useMemo(
    () =>
      allNodes.find((node) => node.builtIn && modelIndex.get(node.id)) ??
      allNodes.find((node) => modelIndex.get(node.id)) ??
      null,
    [allNodes, modelIndex],
  )
  const activeNode =
    selected ??
    (initialConcept && nodeById.get(initialConcept.id)) ??
    featureNode ??
    allNodes[0] ??
    null

  const activeCategory = activeNode ? sanitizeCategory(activeNode) : null
  const activeVolumeTitle = activeNode
    ? activeNode.builtIn
      ? activeNode.subject
      : titleByCourseId.get(activeNode.courseId ?? '') ?? '未分类'
    : ''
  const activeCategoryIndex = activeCategory
    ? KNOWLEDGE_CATEGORIES.findIndex((category) => category.id === activeCategory)
    : -1
  const activeVolumeColor = activeNode
    ? activeNode.builtIn
      ? courseTone(Math.max(activeCategoryIndex, 0))
      : courseTone(courses.findIndex((course) => course.id === activeNode.courseId) + 1)
    : UNFILED_COLOR

  /** 选中公共概念时按需加载完整内容 */
  useEffect(() => {
    if (!activeNode?.builtIn || activeNode.detailLoaded) {
      setDetailLoadingId(null)
      return
    }
    const id = activeNode.id
    let alive = true
    setDetailLoadingId(id)
    setDetailError((current) => (current?.id === id ? null : current))
    loadPublicConcept(activeNode.id.slice(3))
      .then((concept) => {
        if (!alive) return
        if (!concept) {
          setDetailError({ id, message: '没有找到这条知识的完整内容' })
          return
        }
        setDetails((previous) => {
          const next = new Map(previous)
          next.set(id, nodeFromKnowledge(concept))
          return next
        })
      })
      .catch(() => {
        if (alive) {
          setDetailError({
            id,
            message: '知识内容加载失败，请检查网络后重试',
          })
        }
      })
      .finally(() => {
        if (alive) setDetailLoadingId(null)
      })
    return () => {
      alive = false
    }
  }, [activeNode?.id, activeNode?.builtIn, activeNode?.detailLoaded, reloadToken])

  const activeModelId = activeNode ? modelIndex.get(activeNode.id) ?? null : null
  const activeModelMeta = activeModelId ? MODEL_META[activeModelId] : null
  const activePlate = activeNode
    ? matchPlate(activeNode.name, activeVolumeTitle)
    : null
  const activeGlossary =
    activeNode && !activeNode.builtIn
      ? findGlossaryEntryByName(activeNode.name)
      : null
  const activeParts = useMemo(
    () =>
      activeNode && !activeNode.builtIn
        ? compactParts(nodeParts(activeNode, notes), 36, 90)
        : null,
    [activeNode, notes],
  )
  const activeFormulas = useMemo(
    () =>
      activeNode && !activeNode.builtIn
        ? formulasForConcept(activeNode.id, activeNode.name)
        : [],
    [activeNode],
  )
  const activeRelated = useMemo(() => {
    if (!activeNode) return []
    if (activeNode.builtIn) {
      const list: Array<{ id: string; node: AtlasNode; label: string }> = []
      const seen = new Set<string>([activeNode.id])
      for (const term of activeNode.relatedTerms) {
        const node = nodeByName.get(normalizeText(term))
        if (!node || seen.has(node.id)) continue
        seen.add(node.id)
        list.push({ id: `rel:${node.id}`, node, label: '相关' })
        if (list.length >= 10) break
      }
      return list
    }
    return relations
      .filter(
        (relation) =>
          relation.fromConceptId === activeNode.id ||
          relation.toConceptId === activeNode.id,
      )
      .map((relation) => ({
        relation,
        node: nodeById.get(
          relation.fromConceptId === activeNode.id
            ? relation.toConceptId
            : relation.fromConceptId,
        ),
      }))
      .filter(
        (item): item is { relation: Relation; node: AtlasNode } =>
          Boolean(item.node),
      )
      .map((item) => ({
        id: item.relation.id,
        node: item.node,
        label: item.relation.label?.trim() || KIND_LABEL[item.relation.kind],
      }))
  }, [activeNode, relations, nodeById, nodeByName])
  const activeConfusions = useMemo(
    () =>
      (activeNode?.confusions ?? [])
        .map((name) => nodeByName.get(normalizeText(name)))
        .filter((node): node is AtlasNode => Boolean(node)),
    [activeNode, nodeByName],
  )
  /** 同名个人概念：查看内置定义时同时聚合学习记录 */
  const activePersonalMatches = useMemo(() => {
    if (!activeNode?.builtIn) return []
    const name = normalizeText(activeNode.name)
    return userNodes.filter(
      (node) =>
        normalizeText(node.name) === name && node.subject === activeNode.subject,
    )
  }, [activeNode, userNodes])
  const personalTarget = activePersonalMatches.find((node) => node.conceptId) ?? null
  const activeNotes = useMemo(() => {
    if (!activeNode) return []
    const ids = activeNode.builtIn
      ? activePersonalMatches.flatMap((node) => node.noteIds)
      : activeNode.noteIds
    const set = new Set(ids)
    return notes.filter((note) => set.has(note.id))
  }, [activeNode, activePersonalMatches, notes])
  const activeMistakes = useMemo(
    () =>
      activeNode
        ? mistakes.filter((mistake) =>
            mistake.knowledge.some((ref) =>
              isSameConceptName(ref.name, activeNode.name),
            ),
          )
        : [],
    [activeNode, mistakes],
  )
  const coreFormula =
    activeNode?.formula?.trim() ||
    activeGlossary?.formula?.trim() ||
    (activePlate && !activeNode?.builtIn
      ? KNOWLEDGE_PLATES[activePlate].formula
      : '')
  const extraFormulas = activeFormulas
    .filter(
      (formula, index, list) =>
        list.findIndex((item) => item.latex === formula.latex) === index &&
        formula.latex.trim() !== coreFormula,
    )
    .slice(0, 2)
  const activeDefinition = activeNode
    ? activeNode.builtIn
      ? activeNode.definition
      : activeGlossary?.definition?.trim() || activeNode.summary.trim()
    : ''
  const detailLoading = Boolean(
    activeNode &&
      (detailLoadingId === activeNode.id ||
        (activeNode.builtIn && !activeNode.detailLoaded)),
  )

  /** 内容能力决定布局：动态模型 → 静态图版 → 知识阅读 */
  const layout: 'model' | 'plate' | 'reading' = activeModelId
    ? 'model'
    : activePlate
      ? 'plate'
      : 'reading'

  function preloadSubject(subjectName: string) {
    if (isSubjectLoaded(subjectName)) return
    const hasStub = builtInNodes.some(
      (node) => node.subject === subjectName && !node.detailLoaded,
    )
    if (!hasStub) return
    loadSubjectConcepts(subjectName)
      .then((list) => {
        setDetails((previous) => {
          const next = new Map(previous)
          list.forEach((concept) =>
            next.set(builtInNodeId(concept.key), nodeFromKnowledge(concept)),
          )
          return next
        })
      })
      .catch(() => {
        setDetailError({
          id: `subject:${subjectName}`,
          message: `${subjectName} 的内容加载失败，请稍后重试`,
        })
      })
  }

  function toggleCategory(id: string) {
    setExpandedCategories((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      persistSet(EXPANDED_CATEGORIES_KEY, next)
      return next
    })
  }

  function toggleSubject(subject: DirectorySubject) {
    const id = subject.id
    const opening = !expandedSubjects.has(id)
    if (opening && subject.registered) preloadSubject(subject.name)
    setExpandedSubjects((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      persistSet(EXPANDED_SUBJECTS_KEY, next)
      return next
    })
  }

  /** 点击目录或相关概念：右侧定义、公式、模型、关联、来源同步切换 */
  function focusConcept(conceptId: string) {
    const currentId = activeNode?.id
    if (currentId && currentId !== conceptId) {
      setHistory((items) => [...items.slice(-9), currentId])
    }
    const node = nodeById.get(conceptId)
    if (node) ensurePathExpanded(node)
    if (node) onVisitConcept?.({ id: node.id, name: node.name })
    setSelectedId(conceptId)
    setSearch('')
    setDirOpen(false)
    setThreadsOpen(false)
    mainRef.current?.scrollTo({ top: 0 })
    revealInDirectory(conceptId)
  }

  function revealInDirectory(conceptId: string) {
    const rowKey = rowKeyByNodeId.get(conceptId)
    window.setTimeout(() => {
      const row = rowKey
        ? document.querySelector(`[data-atlas-row="${rowKey}"]`)
        : document.querySelector(`[data-atlas-id="${conceptId}"]`)
      row?.scrollIntoView({ block: 'nearest' })
    }, 0)
  }

  /** 返回上一个浏览的概念，而不是反复打开、关闭档案 */
  function goBackConcept() {
    const previousId = history[history.length - 1]
    if (!previousId) return
    setHistory((items) => items.slice(0, -1))
    const node = nodeById.get(previousId)
    if (node) ensurePathExpanded(node)
    if (node) onVisitConcept?.({ id: node.id, name: node.name })
    setSelectedId(previousId)
    setSearch('')
    setDirOpen(false)
    mainRef.current?.scrollTo({ top: 0 })
    revealInDirectory(previousId)
  }

  const activeRowKey = activeNode ? rowKeyByNodeId.get(activeNode.id) : undefined

  function rowPath(category: DirectoryCategory): string {
    return category.name
  }

  function renderDetailBody(dense: boolean) {
    if (!activeNode) return null
    const node = activeNode
    const sectionPad = dense ? 'px-4 py-3' : 'py-5'
    const labelClass = 'font-mono text-[11.5px] tracking-[0.14em] text-ink-muted'

    const definitionText = detailLoading
      ? '正在加载完整定义…'
      : activeDefinition
    const showPlain =
      Boolean(node.plain?.trim()) && node.plain!.trim() !== activeDefinition.trim()
    const showFormula = Boolean(coreFormula.trim())
    const showConditions = Boolean(node.conditions?.trim())
    const showExample = Boolean(node.example?.trim())
    const showPitfalls = Boolean(node.pitfalls?.trim())
    const exampleLabel =
      activeCategory && HUMANITIES.includes(activeCategory)
        ? '代表作品与案例'
        : '典型示例'

    return (
      <>
        <header className={cn('border-b border-ink/20', dense ? 'px-4 py-3' : 'pb-5')}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p
                className={cn(
                  'flex flex-wrap items-center gap-1.5 font-mono tracking-[0.12em] text-ink-muted',
                  dense ? 'text-[11px]' : 'text-[12px]',
                )}
              >
                <span
                  className="inline-block h-1.5 w-1.5"
                  style={{ background: activeVolumeColor }}
                />
                {node.builtIn
                  ? `${activeCategory ? `${categoryName(activeCategory)} · ` : ''}${node.subject}`
                  : activeVolumeTitle}
              </p>
              <h1
                className={cn(
                  'mt-2 break-words font-display font-bold text-ink',
                  dense ? 'type-concept' : 'type-page editorial-title',
                )}
              >
                {node.name}
              </h1>
              {node.english && (
                <p className="mt-1 break-words font-mono text-[13px] italic text-ink-muted">
                  {node.english}
                </p>
              )}
              {node.aliases.length > 0 && (
                <p className="mt-1 break-words text-[13.5px] leading-relaxed text-ink-muted">
                  又名：{node.aliases.slice(0, 5).join('、')}
                </p>
              )}
              <p className="mt-2 text-[12.5px] text-ink-muted">
                {activeNotes.length > 0 ? `${activeNotes.length} 篇关联笔记` : '暂无关联笔记'}
                {activeRelated.length > 0 ? ` · ${activeRelated.length} 条相关` : ''}
                {activeModelId ? ' · 含动态模型' : ''}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <div className="flex items-center gap-1">
                {(() => {
                  const key = `concept:${node.id}`
                  const active = favoriteKeys.has(key)
                  const sub = node.builtIn
                    ? activeCategory
                      ? `${categoryName(activeCategory)} · ${node.subject}`
                      : node.subject
                    : activeVolumeTitle || '未分类'
                  return (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleFavorite({
                          type: 'concept',
                          targetId: node.id,
                          label: node.name,
                          sub,
                        })
                      }
                      aria-pressed={active}
                      aria-label={active ? '取消收藏这个知识点' : '收藏这个知识点'}
                      title={active ? '已收藏，点击取消' : '收藏知识点'}
                      className={cn(
                        'flex min-h-[32px] items-center gap-1 border px-2 py-1 text-[12px] transition-colors',
                        active
                          ? 'border-ink bg-yellow text-ink'
                          : 'border-ink/30 text-ink-soft hover:border-ink hover:bg-yellow/30',
                      )}
                    >
                      {active ? <IconStarFilled size={12} /> : <IconStar size={12} />}
                      收藏
                    </button>
                  )
                })()}
                {activeModelId && (
                  <button
                    type="button"
                    onClick={() =>
                      onToggleFavorite({
                        type: 'model',
                        targetId: activeModelId,
                        label: activeModelMeta?.title ?? activeModelId,
                        sub: `动态模型 · ${activeModelMeta?.family ?? ''}`,
                      })
                    }
                    aria-pressed={favoriteKeys.has(`model:${activeModelId}`)}
                    aria-label={
                      favoriteKeys.has(`model:${activeModelId}`)
                        ? '取消收藏动态模型'
                        : '收藏动态模型'
                    }
                    title="收藏这个动态模型"
                    className={cn(
                      'flex min-h-[32px] items-center gap-1 border px-2 py-1 text-[12px] transition-colors',
                      favoriteKeys.has(`model:${activeModelId}`)
                        ? 'border-ink bg-klein-soft text-klein-dark'
                        : 'border-ink/30 text-ink-soft hover:border-klein hover:text-klein',
                    )}
                  >
                    {favoriteKeys.has(`model:${activeModelId}`) ? (
                      <IconStarFilled size={12} />
                    ) : (
                      <IconStar size={12} />
                    )}
                    模型
                  </button>
                )}
              </div>
              {selectedId && (
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="btn btn-quiet btn-sm"
                >
                  取消聚焦
                </button>
              )}
            </div>
          </div>
        </header>

        {detailError && detailError.id === node.id && (
          <div className="border-b border-ink/20 bg-vermillion/10 px-4 py-2.5 text-[13px] leading-relaxed text-ink-soft">
            {detailError.message}
            <button
              type="button"
              onClick={() => {
                setDetailError(null)
                setReloadToken((value) => value + 1)
              }}
              className="ml-2 underline decoration-ink/40 underline-offset-2"
            >
              重试
            </button>
          </div>
        )}

        {definitionText && (
          <div className={cn('border-t border-ink/20', sectionPad)}>
            <p className={labelClass}>核心定义</p>
            <p
              className={cn(
                dense
                  ? 'mt-1.5 text-[15.5px] leading-[1.8] text-ink-soft'
                  : 'mt-2 text-[18px] leading-[1.85] text-ink',
              )}
            >
              <MathText text={definitionText} />
            </p>
          </div>
        )}

        {showPlain && (
          <ReadingSection label="通俗解释" dense={dense}>
            <MathText text={node.plain ?? ''} />
          </ReadingSection>
        )}

        {showFormula && (
          <ReadingSection label="核心公式" dense={dense}>
            <MathFormula latex={coreFormula} />
          </ReadingSection>
        )}

        {showConditions && (
          <ReadingSection
            label={showFormula ? '适用条件' : '理论背景'}
            dense={dense}
          >
            <MathText text={node.conditions ?? ''} />
          </ReadingSection>
        )}

        {showExample && (
          <ReadingSection label={exampleLabel} dense={dense}>
            <MathText text={node.example ?? ''} />
          </ReadingSection>
        )}

        {showPitfalls && (
          <ReadingSection label="常见误区" dense={dense} accent>
            <MathText text={node.pitfalls ?? ''} />
          </ReadingSection>
        )}

        {activeConfusions.length > 0 && (
          <ReadingSection label="容易混淆" dense={dense}>
            <div className="flex flex-wrap gap-1.5">
              {activeConfusions.map((confusion) => (
                <button
                  key={confusion.id}
                  type="button"
                  onClick={() => focusConcept(confusion.id)}
                  className="min-h-[34px] border border-vermilion/40 bg-vermillion/5 px-2.5 py-1 text-[14px] text-ink-soft transition-colors hover:border-vermilion hover:text-vermilion"
                >
                  {confusion.name}
                  <span className="ml-1.5 text-[12px] text-ink-muted">
                    {confusion.subject}
                  </span>
                </button>
              ))}
            </div>
          </ReadingSection>
        )}

        {extraFormulas.length > 0 && (
          <ReadingSection label={`公式库 · ${indexLabel(activeFormulas.length)}`} dense={dense}>
            <div className="space-y-1.5">
              {extraFormulas.map((formula) => (
                <div key={formula.id} className="border-l-2 border-vermillion/60 pl-2">
                  <p className="text-[13px] text-ink-muted">{formula.name}</p>
                  <MathFormula
                    latex={formula.latex}
                    className="is-compact mt-0.5"
                  />
                </div>
              ))}
            </div>
          </ReadingSection>
        )}

        {activeRelated.length > 0 && (
          <ReadingSection
            label={`${node.builtIn ? '相关概念' : '真实关联'} · ${indexLabel(activeRelated.length)}`}
            dense={dense}
          >
            <div className="flex flex-wrap gap-1.5">
              {activeRelated.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => focusConcept(item.node.id)}
                  className="min-h-[34px] border border-ink/30 bg-transparent px-2.5 py-1 text-[14px] text-ink-soft transition-colors hover:border-klein hover:bg-klein-soft/40 hover:text-klein"
                >
                  {item.node.name}
                  <span className="ml-1.5 text-[12px] text-ink-muted">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </ReadingSection>
        )}

        {activeParts?.note && (activeParts.hit || activeParts.after) && (
          <ReadingSection
            label={`${activeParts.hit ? '来源片段' : '来源上下文'} · ${
              activeParts.note.title.trim() || '未命名笔记'
            }`}
            dense={dense}
          >
            <p>
              {activeParts.before}
              {activeParts.hit && (
                <span className="bg-yellow/60 px-0.5 text-ink">{activeParts.hit}</span>
              )}
              {activeParts.after}
            </p>
          </ReadingSection>
        )}

        {activeNotes.length > 0 && (
          <ReadingSection
            label={`${node.builtIn ? '个人笔记关联' : '来源笔记'} · ${indexLabel(activeNotes.length)}`}
            dense={dense}
          >
            <div className="space-y-px">
              {activeNotes.slice(0, 5).map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => onOpenNote(note.id, note.courseId)}
                  className="flex min-h-[40px] w-full items-center gap-2 border-b border-ink/10 px-1 py-2 text-left text-[14px] text-ink-soft transition-colors last:border-b-0 hover:bg-yellow/30 hover:text-ink"
                >
                  <IconNotebook size={14} className="shrink-0 text-ink-muted" />
                  <span className="min-w-0 flex-1 truncate">
                    {note.title.trim() || '未命名笔记'}
                  </span>
                  <span className="shrink-0 text-[13px] font-medium text-klein">
                    打开 →
                  </span>
                </button>
              ))}
            </div>
          </ReadingSection>
        )}

        {activeMistakes.length > 0 && (
          <ReadingSection
            label={`相关错题 · ${indexLabel(activeMistakes.length)}`}
            dense={dense}
          >
            <div className="space-y-px">
              {activeMistakes.slice(0, 3).map((mistake) => (
                <button
                  key={mistake.id}
                  type="button"
                  onClick={() =>
                    onOpenMistake(mistake.id, activeMistakes.map((item) => item.id))
                  }
                  data-testid="knowledge-mistake-link"
                  className="flex min-h-[40px] w-full items-center gap-2 border-b border-ink/10 px-1 py-2 text-left text-[14px] text-ink-soft transition-colors last:border-b-0 hover:bg-yellow/30 hover:text-ink"
                >
                  <span
                    className={cn(
                      'h-1.5 w-1.5 shrink-0',
                      mistake.status === 'mastered' ? 'bg-klein' : 'bg-vermilion',
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {mistake.title.trim() || '未命名错题'}
                  </span>
                  <span className="shrink-0 text-[13px] text-ink-muted">
                    {mistake.status === 'mastered' ? '已掌握' : '待复习'}
                  </span>
                </button>
              ))}
            </div>
            {activeMistakes.length > 3 && (
              <p className="mt-1 font-mono text-[12px] text-ink-muted">
                另有 {activeMistakes.length - 3} 道错题，可在错题本中查看
              </p>
            )}
          </ReadingSection>
        )}

        {node.builtIn && node.sourceUrl && (
          <ReadingSection label="参考来源" dense={dense}>
            <a
              href={node.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex max-w-full items-baseline gap-1 break-words text-klein underline decoration-klein/50 underline-offset-2 transition-colors hover:decoration-klein"
            >
              {node.sourceName || node.sourceUrl}
              <span aria-hidden className="font-mono text-[12px]">
                ↗
              </span>
            </a>
          </ReadingSection>
        )}

        <div
          className={cn(
            'border-t border-ink/20',
            dense ? 'px-4 py-3' : 'pb-2 pt-5',
          )}
        >
          {node.builtIn ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[12.5px] leading-relaxed text-ink-muted">
                内置定义为只读内容，不会写入你的笔记或学习成果
              </p>
              {personalTarget && (
                <button
                  type="button"
                  onClick={() => onOpenConcept(personalTarget.id)}
                  className="btn btn-secondary btn-sm"
                >
                  <IconPencil size={13} />
                  打开我的概念
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenConcept(node.id)}
              className="btn btn-primary w-full"
            >
              <IconConcept size={15} />
              在概念面板中打开
            </button>
          )}
        </div>
      </>
    )
  }

  function renderDetail() {
    if (!activeNode) return null
    if (activeModelId) {
      return (
        <section
          aria-label="知识详情"
          className="overflow-hidden border-2 border-ink bg-surface shadow-sheet"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b-2 border-ink px-4 py-2.5 md:px-5">
            <span className="flex items-center gap-2 text-[13px] font-medium tracking-[0.08em] text-ink">
              <span className="h-2.5 w-2.5 bg-vermillion" />
              动态模型 · {activeModelMeta?.family ?? 'MODEL'}
            </span>
            <span
              className="ml-auto font-mono text-[11.5px] tracking-[0.1em]"
              style={{ color: activeModelMeta?.accent }}
            >
              {activeModelMeta?.title ?? activeModelId}
            </span>
          </div>
          <div
            className={cn(
              'grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]',
              threadsOpen && 'xl:grid-cols-1',
            )}
          >
            <div className="min-w-0 bg-paper/40 p-3 md:p-4">
              <ModelHost key={activeModelId} modelId={activeModelId} />
              <p className="mt-2 font-mono text-[11.5px] tracking-[0.05em] text-ink-muted">
                所有图形与数值由真实关系驱动
              </p>
            </div>
            <div className="min-w-0 border-t-2 border-ink lg:border-l-2 lg:border-t-0">
              {renderDetailBody(true)}
            </div>
          </div>
        </section>
      )
    }

    if (activePlate) {
      const plate = KNOWLEDGE_PLATES[activePlate]
      return (
        <section
          aria-label="知识详情"
          className="overflow-hidden border-2 border-ink bg-surface shadow-sheet"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b-2 border-ink px-4 py-2.5 md:px-5">
            <span className="flex items-center gap-2 text-[13px] font-medium tracking-[0.08em] text-ink">
              <span className="h-2.5 w-2.5 bg-vermillion" />
              知识图版 · PLATE {plate.folio}
            </span>
            <span
              className="ml-auto font-mono text-[11.5px] tracking-[0.1em]"
              style={{ color: plate.accent }}
            >
              {plate.family}
            </span>
          </div>
          <div className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="min-w-0 bg-paper/40 p-3 md:p-4">
              <PlateFigure key={activeNode.id} plateId={activePlate} />
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
                {plate.caption}
              </p>
            </div>
            <div className="min-w-0 border-t-2 border-ink lg:border-l-2 lg:border-t-0">
              {renderDetailBody(true)}
            </div>
          </div>
        </section>
      )
    }

    return (
      <article aria-label="知识阅读" className="min-w-0">
        {renderDetailBody(false)}
      </article>
    )
  }

  const contentClass = cn(
    'weave-turn w-full pb-16',
    layout === 'reading'
      ? 'mx-auto max-w-[860px] px-4 pt-5 md:px-8 md:pt-7'
      : layout === 'plate'
        ? 'mx-auto max-w-[1180px] px-3 pt-3 md:px-6 md:pt-4'
        : cn('px-3 pt-3 md:px-6 md:pt-4', focus && 'mx-auto max-w-[1120px]'),
  )

  return (
    <div
      className="atlas-enter fixed inset-0 z-40 flex flex-col bg-paper"
      role="dialog"
      aria-modal="true"
      aria-label="知识脉络"
      data-testid="knowledge-map"
    >
      <header className="weave-header relative z-20 flex shrink-0 flex-wrap items-start gap-3 border-b-2 border-ink bg-paper px-3 py-3 md:flex-nowrap md:px-7">
        <div className="flex shrink-0 flex-col items-start gap-1.5">
          <button
            type="button"
            onClick={onClose}
            aria-label={
              returnTo === 'home'
                ? '返回首页'
                : returnTo === 'note'
                  ? '返回笔记'
                  : '返回错题'
            }
            className="btn btn-secondary btn-sm"
          >
            <IconArrowLeft size={15} />
            {returnTo === 'home'
              ? '返回首页'
              : returnTo === 'note'
                ? '返回笔记'
                : '返回错题'}
          </button>
          {history.length > 0 && (
            <button
              type="button"
              onClick={goBackConcept}
              aria-label="返回上一个概念"
              className="flex min-h-[36px] items-center gap-1 border border-ink/30 px-2.5 py-1 text-[13px] text-ink-soft transition-colors hover:border-klein hover:text-klein"
            >
              ‹ 上一个概念
            </button>
          )}
        </div>

        {focus ? (
          <div className="order-last w-full min-w-0 md:order-none md:w-auto md:flex-1">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-klein" />
              <span className="label-index">专注阅读 · FOCUS</span>
            </div>
            <p className="mt-1 truncate font-display text-[19px] font-bold text-ink">
              {activeNode?.name ?? '知识图鉴'}
            </p>
          </div>
        ) : (
          <div className="order-last w-full min-w-0 md:order-none md:w-auto md:flex-1">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-klein" />
              <span className="label-index">知识脉络 · ATLAS PLATES</span>
            </div>
            <h2 className="type-page editorial-title mt-1 text-ink">知识图鉴 · 全部学科</h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              内置 {indexLabel(builtInRowCount)} 条知识
              {personalRowCount > 0 ? ` · 个人 ${indexLabel(personalRowCount)} 条` : ''} ·{' '}
              {indexLabel(subjectCount)} 个学科 ·{' '}
              {indexLabel(uniqueModelCount)} 个动态模型 ·{' '}
              {indexLabel(relations.length)} 条关联 · {indexLabel(totalRefs)} 处笔记引用
            </p>
          </div>
        )}

        {!focus && (
          <button
            type="button"
            onClick={() => setThreadsOpen((open) => !open)}
            aria-expanded={threadsOpen}
            aria-controls="atlas-threads-panel"
            aria-label="关系织线"
            className="btn btn-secondary btn-sm shrink-0"
          >
            <IconLink size={13} />
            关系织线 {relations.length}
          </button>
        )}

        <button
          type="button"
          onClick={() => setFocus((value) => !value)}
          aria-pressed={focus}
          aria-label={focus ? '退出专注阅读' : '进入专注阅读'}
          title={focus ? '退出专注（Esc）' : '隐藏目录与次要信息'}
          className="btn btn-secondary btn-sm shrink-0"
        >
          <IconFocus size={13} />
          {focus ? '退出专注' : '专注阅读'}
        </button>

        {!focus && (
          <button
            type="button"
            onClick={() => setDirOpen((open) => !open)}
            aria-expanded={dirOpen}
            aria-controls="knowledge-directory"
            aria-label="知识目录"
            className="btn btn-secondary btn-sm shrink-0 md:hidden"
          >
            目录
          </button>
        )}
      </header>

      <div className="relative flex min-h-0 flex-1">
        {dirOpen && (
          <button
            type="button"
            aria-label="收起知识目录"
            onClick={() => setDirOpen(false)}
            className="absolute inset-0 z-30 bg-ink/30 md:hidden"
          />
        )}

        {/* 左侧统一知识目录：学科门类 → 具体学科 → 知识概念 */}
        <aside
          id="knowledge-directory"
          className={cn(
            'absolute inset-y-0 left-0 z-40 w-[86vw] max-w-[320px] shrink-0 flex-col border-r-2 border-ink bg-paper',
            focus
              ? 'hidden'
              : cn(
                  'md:static md:z-auto md:flex md:w-[320px]',
                  dirOpen ? 'flex' : 'hidden',
                ),
          )}
        >
          <div className="shrink-0 border-b border-ink/20 px-3 pb-2.5 pt-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="label-index">知识目录</span>
              <span className="text-[11.5px] tabular-nums text-ink-muted">
                内置 {indexLabel(builtInRowCount)} 条
                {personalRowCount > 0 ? ` · 个人 ${indexLabel(personalRowCount)} 条` : ''} ·{' '}
                {indexLabel(subjectCount)} 学科
              </span>
            </div>
            <div className="relative mt-2">
              <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-ink-muted">
                <IconSearch size={13} />
              </span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && searchResults[0]) {
                    event.preventDefault()
                    focusConcept(searchResults[0].row.representative.id)
                  }
                }}
                placeholder="搜索概念、英文名、别名或公式"
                aria-label="搜索概念、英文名、别名或公式"
                className="h-10 w-full border-2 border-ink/30 bg-surface pl-8 pr-8 text-[14px] text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-klein max-md:h-11"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="清除搜索"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 text-ink-muted transition-colors hover:text-ink"
                >
                  <IconClose size={11} />
                </button>
              )}
              {search && (
                <div
                  className="absolute left-0 top-full z-50 mt-1 max-h-[62vh] w-full overflow-y-auto border-2 border-ink bg-surface shadow-sheet"
                  data-testid="concept-search-results"
                >
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-3 text-[14px] leading-relaxed text-ink-muted">
                      没有匹配的概念，试试更短的关键词。
                    </p>
                  ) : (
                    searchResults.map((result) => {
                      const path = `${rowPath(result.category)} · ${result.subject.name}`
                      return (
                        <button
                          key={result.row.key}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => focusConcept(result.row.representative.id)}
                          data-concept-name={result.row.name}
                          className="flex min-h-[44px] w-full items-center gap-2 border-b border-ink/10 px-3 py-2 text-left transition-colors last:border-b-0 hover:bg-klein-soft/40"
                        >
                          <span
                            className="h-1.5 w-1.5 shrink-0"
                            style={{
                              background: result.modelId
                                ? MODEL_META[result.modelId].accent
                                : 'transparent',
                            }}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5">
                              <span className="block truncate text-[14px] text-ink">
                                {result.row.name}
                              </span>
                              {result.row.noteCount > 0 && (
                                <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] text-klein">
                                  <IconNotebook size={11} />
                                  {result.row.noteCount}
                                </span>
                              )}
                            </span>
                            <span className="block truncate text-[12px] text-ink-muted">
                              {path}
                            </span>
                          </span>
                        </button>
                      )
                    })
                  )}
                </div>
              )}
            </div>
            <div
              className="mt-2 flex items-center gap-1"
              role="group"
              aria-label="知识筛选"
            >
              {FILTERS.map((item) => {
                const count =
                  item.id === 'all'
                    ? rowCount
                    : item.id === 'linked'
                      ? linkedRowCount
                      : personalRowCount
                const active = dirFilter === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDirFilter(item.id)}
                    aria-pressed={active}
                    className={cn(
                      'flex min-h-[30px] items-center gap-1 border px-2 py-1 text-[11.5px] transition-colors',
                      active
                        ? 'border-ink bg-ink text-paper'
                        : 'border-ink/25 text-ink-soft hover:border-ink hover:text-ink',
                    )}
                  >
                    {item.label}
                    <span className="tabular-nums opacity-70">{count}</span>
                  </button>
                )
              })}
            </div>
            {detailError && detailError.id.startsWith('subject:') && (
              <p className="mt-1.5 border-l-2 border-vermillion/70 pl-2 text-[12.5px] leading-relaxed text-ink-soft">
                {detailError.message}
              </p>
            )}
          </div>

          <nav
            className="min-h-0 flex-1 overflow-y-auto px-1.5 py-1.5"
            aria-label="知识目录树"
            data-testid="knowledge-directory-tree"
          >
            {filteredDirectory.length === 0 && (
              <p className="px-2 py-3 text-[13px] leading-relaxed text-ink-muted">
                没有符合筛选的知识。
              </p>
            )}
            {filteredDirectory.map((category) => {
              const categoryOpen = expandedCategories.has(category.id)
              return (
                <div
                  key={category.id}
                  className="mb-0.5"
                  data-testid={category.personal ? 'atlas-personal-zone' : undefined}
                >
                  <button
                    type="button"
                    aria-expanded={categoryOpen}
                    onClick={() => toggleCategory(category.id)}
                    title={category.intro}
                    className="group flex min-h-[40px] w-full items-center gap-2 border-b border-ink/20 py-1.5 pl-1.5 pr-2 text-left transition-colors hover:bg-yellow/25"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'w-3 shrink-0 font-mono text-[12px] text-ink-muted transition-transform',
                        categoryOpen && 'rotate-90',
                      )}
                    >
                      ▸
                    </span>
                    <span className="shrink-0 font-mono text-[12px] tabular-nums text-klein">
                      {category.index}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-ink">
                      {category.name}
                    </span>
                    <span className="shrink-0 text-[12px] tabular-nums text-ink-muted">
                      {category.subjects.reduce((sum, subject) => sum + subject.rows.length, 0)}
                    </span>
                  </button>

                  {categoryOpen && (
                    <div className="pb-1">
                      {category.subjects.map((subject) => {
                        const subjectOpen = expandedSubjects.has(subject.id)
                        return (
                          <div key={subject.id}>
                            <button
                              type="button"
                              aria-expanded={subjectOpen}
                              onClick={() => toggleSubject(subject)}
                              title={subject.intro}
                              className="flex min-h-[38px] w-full items-center gap-2 py-1.5 pl-5 pr-2 text-left transition-colors hover:bg-yellow/20"
                            >
                              <span
                                aria-hidden
                                className={cn(
                                  'w-3 shrink-0 font-mono text-[12px] text-ink-muted/80 transition-transform',
                                  subjectOpen && 'rotate-90',
                                )}
                              >
                                ▸
                              </span>
                              <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink-soft">
                                {subject.name}
                              </span>
                              <span className="shrink-0 text-[12px] tabular-nums text-ink-muted">
                                {subject.rows.length}
                              </span>
                            </button>

                            {subjectOpen && (
                              <ul className="pb-1">
                                {subject.rows.map((row, index) => {
                                  const active = activeRowKey === row.key
                                  const hasModel = modelIndex.has(row.representative.id)
                                  const rel =
                                    relationCountByConcept.get(row.representative.id) ?? 0
                                  const mis =
                                    mistakeCountByConcept.get(row.representative.id) ?? 0
                                  return (
                                    <li key={row.key}>
                                      <button
                                        type="button"
                                        onClick={() => focusConcept(row.representative.id)}
                                        aria-current={active ? 'true' : undefined}
                                        data-atlas-id={row.representative.id}
                                        data-atlas-row={row.key}
                                        data-concept-name={row.name}
                                        title={`${row.noteCount} 篇笔记 · ${rel} 条关联 · ${mis} 道错题`}
                                        className={cn(
                                          'group relative flex min-h-[36px] w-full items-center gap-2 py-1.5 pl-8 pr-2 text-left transition-colors',
                                          active
                                            ? 'bg-klein-soft/50'
                                            : 'hover:bg-yellow/20',
                                        )}
                                      >
                                        {active && (
                                          <span
                                            aria-hidden
                                            className="absolute inset-y-0.5 left-0 w-[3px] bg-vermillion"
                                          />
                                        )}
                                        <span className="w-5 shrink-0 font-mono text-[12px] tabular-nums text-ink-muted/70">
                                          {indexLabel(index + 1)}
                                        </span>
                                        <span
                                          className={cn(
                                            'min-w-0 flex-1 truncate text-[13.5px] leading-tight transition-colors',
                                            active
                                              ? 'font-semibold text-klein'
                                              : 'text-ink-soft group-hover:text-ink',
                                          )}
                                        >
                                          {row.name}
                                        </span>
                                        {hasModel && (
                                          <span className="shrink-0 border border-ink/25 px-1 py-px font-mono text-[10.5px] text-ink-muted">
                                            模型
                                          </span>
                                        )}
                                        {row.noteCount > 0 && (
                                          <span
                                            className="flex shrink-0 items-center gap-0.5 text-[11.5px] tabular-nums text-klein"
                                            title={`${row.noteCount} 篇笔记关联`}
                                          >
                                            <IconNotebook size={11} />
                                            {row.noteCount}
                                          </span>
                                        )}
                                      </button>
                                    </li>
                                  )
                                })}
                              </ul>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>

          <div className="hidden shrink-0 border-t border-ink/15 px-3 py-2 md:block">
            <p className="text-[12px] leading-relaxed text-ink-muted">
              按学科门类统一组织；笔记与关联数量来自你的真实记录
            </p>
          </div>
        </aside>

        <main ref={mainRef} className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <div className={contentClass}>{renderDetail()}</div>
        </main>

        {/* 全局关系织线：独立入口，不默认出现在每条知识下方 */}
        {threadsOpen && (
          <>
            <button
              type="button"
              aria-label="关闭关系织线"
              onClick={() => setThreadsOpen(false)}
              className="absolute inset-0 z-30 bg-ink/25 xl:hidden"
            />
            <aside
              id="atlas-threads-panel"
              data-testid="atlas-threads-panel"
              className="absolute inset-y-0 right-0 z-40 flex w-[min(92vw,420px)] flex-col border-l-2 border-ink bg-paper shadow-sheet xl:static xl:inset-auto xl:z-auto xl:w-[400px] xl:shrink-0 xl:shadow-none"
              aria-label="关系织线"
            >
              <div className="flex shrink-0 items-start justify-between gap-3 border-b-2 border-ink px-4 py-3">
                <div>
                  <p className="label-index">关系织线 · THREADS</p>
                  <p className="mt-0.5 text-[12.5px] text-ink-muted">
                    {indexLabel(relations.length)} 条由你建立的概念关联
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setThreadsOpen(false)}
                  aria-label="关闭"
                  className="flex min-h-[32px] min-w-[32px] items-center justify-center border border-ink/30 text-ink-soft transition-colors hover:border-ink hover:text-ink"
                >
                  <IconClose size={14} />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-3">
                {relations.length === 0 ? (
                  <div className="border-2 border-dashed border-ink/25 px-4 py-4">
                    <p className="text-[14px] leading-relaxed text-ink-soft">
                      这些概念还没有建立关联。建立真实关系后，这里会出现可核对的织线。
                    </p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
                      在概念面板中为两个概念建立关系后，这里会出现真实织线；知序不会替你推断学习顺序。
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-1.5">
                    {relations.slice(0, 40).map((relation, index) => {
                      const from = nodeById.get(relation.fromConceptId)
                      const to = nodeById.get(relation.toConceptId)
                      if (!from || !to) return null
                      const label =
                        relation.label?.trim() || KIND_LABEL[relation.kind] || '相关'
                      const active =
                        activeNode?.id === from.id || activeNode?.id === to.id
                      return (
                        <button
                          key={relation.id}
                          type="button"
                          onClick={() => focusConcept(from.id)}
                          className={cn(
                            'group grid grid-cols-[minmax(0,1fr)_84px_minmax(0,1fr)] items-center gap-2 border px-3 py-2 text-left transition-colors',
                            active
                              ? 'border-klein/60 bg-klein-soft/40'
                              : 'border-ink/20 bg-transparent hover:border-ink/50 hover:bg-klein-soft/15',
                          )}
                        >
                          <span className="truncate text-[13.5px] text-ink-soft group-hover:text-ink">
                            {shortName(from.name, 9)}
                          </span>
                          <span className="flex flex-col items-center gap-0.5">
                            <span className="max-w-full truncate whitespace-nowrap px-0.5 text-[12px] text-klein">
                              {label}
                            </span>
                            <svg
                              viewBox="0 0 74 6"
                              className="h-[6px] w-full"
                              aria-hidden="true"
                            >
                              <line
                                x1="1"
                                y1="3"
                                x2="73"
                                y2="3"
                                className="weave-thread-line"
                                style={{
                                  animationDelay: `${Math.min(index * 45, 420)}ms`,
                                }}
                              />
                            </svg>
                          </span>
                          <span className="truncate text-right text-[13.5px] text-ink-soft group-hover:text-ink">
                            {shortName(to.name, 9)}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
                {relations.length > 40 && (
                  <p className="mt-2 text-[12.5px] text-ink-muted">
                    另有 {relations.length - 40} 条关联，可在概念面板中查看
                  </p>
                )}
              </div>
            </aside>
          </>
        )}
      </div>
    </div>
  )
}
