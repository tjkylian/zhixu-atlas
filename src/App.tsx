import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, newId } from './db/db'
import { ensureSeedData } from './db/seed'
import brandMark from './assets/brand/zhixu-atlas-mark.png'
import { emptyDoc, UNTITLED_NOTE, todayISODate } from './lib/content'
import { isSameConceptName, normalizeConceptName } from './lib/concepts'
import type {
  Concept,
  Course,
  Favorite,
  LearningEvent,
  Mistake,
  MistakeKnowledgeRef,
  MistakeStatus,
  Note,
  RecentVisit,
  Relation,
} from './types/models'
import { Sidebar } from './components/Sidebar'
import type { JumpRequest } from './components/NoteEditor'
import { ConfirmDialog } from './components/ConfirmDialog'
import { ConceptPopover } from './components/ConceptPopover'
import { ConceptPanel, type ConceptPanelView } from './components/ConceptPanel'
import { HomeView } from './components/HomeView'
import { QuickSearch } from './components/QuickSearch'
import {
  MistakeCapture,
  type MistakeDraftSeed,
} from './components/MistakeCapture'
import { IconMenu, IconNotebook } from './components/icons'
import { importMarkdownNote, QUICK_NOTE_COURSE } from './lib/markdownImport'
import { clearConflictsFor, clearDraftsFor, readDraft } from './lib/drafts'
import { deleteMistakeWithImages } from './lib/mistakeImages'
import {
  favoriteKey,
  parseEnglishPayload,
  recordEvent,
  recordVisit,
  removeFavorite,
  serializeEnglishPayload,
  toggleFavorite,
  type EnglishResumePayload,
  type FootprintModule,
} from './lib/activity'
import {
  findBuiltInNode,
  findBuiltInNodeByName,
  findBuiltInNodeByModelId,
  builtInCourseId,
} from './lib/atlas'
import { migrateEnglishIds } from './lib/englishIdentity'
import { recognizeMistakeKnowledge } from './lib/mistakeKnowledge'
import { EN_PACKS, loadAllPacks, loadPack } from './data/english'
import {
  DEFAULT_EN_PREFS,
  type EnItem,
  type EnKindFilter,
  type EnPrefs,
  type EnRecord,
} from './types/english'
import { buildQueue, mergeWithUser } from './lib/english/session'
import { deleteUserItem, loadPrefs, savePrefs } from './lib/english/repo'
import { isDue, isWeak } from './lib/english/review'

/**
 * 页面级代码分割：以下视图不在首页首屏出现，
 * 首次打开时再加载对应 chunk，避免把编辑器、图鉴、备份等整块打进入口包。
 */
const NoteEditor = lazy(() =>
  import('./components/NoteEditor').then((m) => ({ default: m.NoteEditor })),
)
const KnowledgeMap = lazy(() =>
  import('./components/KnowledgeMap').then((m) => ({ default: m.KnowledgeMap })),
)
const BackupDialog = lazy(() =>
  import('./components/BackupDialog').then((m) => ({ default: m.BackupDialog })),
)
const ImportDialog = lazy(() =>
  import('./components/ImportDialog').then((m) => ({ default: m.ImportDialog })),
)
const FavoritesPanel = lazy(() =>
  import('./components/FavoritesPanel').then((m) => ({ default: m.FavoritesPanel })),
)
const FootprintView = lazy(() =>
  import('./components/FootprintView').then((m) => ({ default: m.FootprintView })),
)
const AboutView = lazy(() =>
  import('./components/AboutView').then((m) => ({ default: m.AboutView })),
)
const MistakeBook = lazy(() =>
  import('./components/MistakeBook').then((m) => ({ default: m.MistakeBook })),
)
const MistakeDetail = lazy(() =>
  import('./components/MistakeDetail').then((m) => ({ default: m.MistakeDetail })),
)
const EnglishHome = lazy(() =>
  import('./components/EnglishHome').then((m) => ({ default: m.EnglishHome })),
)
const EnglishLibrary = lazy(() =>
  import('./components/EnglishLibrary').then((m) => ({ default: m.EnglishLibrary })),
)
const TypeSession = lazy(() =>
  import('./components/TypeSession').then((m) => ({ default: m.TypeSession })),
)
const FlowSession = lazy(() =>
  import('./components/FlowSession').then((m) => ({ default: m.FlowSession })),
)
const EnglishImportDialog = lazy(() =>
  import('./components/EnglishImportDialog').then((m) => ({ default: m.EnglishImportDialog })),
)

type EnglishView = 'home' | 'type' | 'flow' | 'library'

type PendingDelete =
  | { kind: 'course'; course: Course }
  | { kind: 'note'; note: Note }
  | null

type MistakeOrigin = 'book' | 'knowledge' | 'search'

interface MistakeDetailState {
  id: string
  queue: string[]
  knowledge: string | null
  origin: MistakeOrigin
}

/** 英语会话恢复：真实队列位置与本次已完成内容 */
interface EnglishResumeState {
  startIndex: number
  completedIds?: string[]
  stats?: { keystrokes: number; errors: number }
  done?: boolean
  counts?: { unknown: number; fuzzy: number; known: number }
  weakIds?: string[]
}

const DISMISSED_STORAGE_KEY = 'zhixu-atlas:ignored-connections'


/** 忽略过的推荐按「当前笔记 → 目标笔记」记录，刷新后不再重复出现 */
function readDismissedConnections(): Set<string> {
  try {
    const raw = window.localStorage.getItem(DISMISSED_STORAGE_KEY)
    if (!raw) return new Set()
    const list: unknown = JSON.parse(raw)
    if (!Array.isArray(list)) return new Set()
    return new Set(list.filter((item): item is string => typeof item === 'string'))
  } catch {
    return new Set()
  }
}

/** 删除笔记后，从所有概念中移除来源引用，概念本身保留 */
async function stripNoteReferencesFromConcepts(noteIds: string[]) {
  if (noteIds.length === 0) return
  const removed = new Set(noteIds)
  await db.concepts.toCollection().modify((concept) => {
    if (concept.noteIds.some((id) => removed.has(id))) {
      concept.noteIds = concept.noteIds.filter((id) => !removed.has(id))
      concept.updatedAt = Date.now()
    }
  })
}

export default function App() {
  const courses = useLiveQuery(
    () => db.courses.orderBy('createdAt').toArray(),
    [],
    [] as Course[],
  ) ?? []

  const notes = useLiveQuery(
    () => db.notes.orderBy('createdAt').toArray(),
    [],
    [] as Note[],
  ) ?? []

  const concepts = useLiveQuery(
    () => db.concepts.orderBy('createdAt').toArray(),
    [],
    [] as Concept[],
  ) ?? []

  const relations = useLiveQuery(
    () => db.relations.orderBy('createdAt').toArray(),
    [],
    [] as Relation[],
  ) ?? []

  const mistakes = useLiveQuery(
    () => db.mistakes.orderBy('createdAt').toArray(),
    [],
    [] as Mistake[],
  ) ?? []

  const englishUserItemRows = useLiveQuery(
    () => db.englishItems.toArray(),
    [],
    [] as EnItem[],
  ) ?? []

  const englishUserItems = useMemo(
    () => [...englishUserItemRows].sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0)),
    [englishUserItemRows],
  )

  const englishRecords = useLiveQuery(
    () => db.englishRecords.toArray(),
    [],
    [] as EnRecord[],
  ) ?? []

  const favorites = useLiveQuery(
    () => db.favorites.orderBy('createdAt').reverse().toArray(),
    [],
    [] as Favorite[],
  ) ?? []

  const recentVisits = useLiveQuery(
    () => db.recentVisits.toArray(),
    [],
    [] as RecentVisit[],
  ) ?? []

  const learningEvents = useLiveQuery(
    () => db.learningEvents.orderBy('createdAt').toArray(),
    [],
    [] as LearningEvent[],
  ) ?? []

  const favoriteKeys = useMemo(
    () => new Set(favorites.map((favorite) => favorite.key)),
    [favorites],
  )

  /** 收藏目标失效检测：笔记与概念按真实数据核对，删除后如实标记 */
  const invalidFavoriteKeys = useMemo(() => {
    const keys = new Set<string>()
    favorites.forEach((favorite) => {
      if (favorite.type === 'note') {
        if (!notes.some((note) => note.id === favorite.targetId)) keys.add(favorite.key)
        return
      }
      if (favorite.type === 'concept') {
        const exists = favorite.targetId.startsWith('kb-')
          ? Boolean(findBuiltInNode(favorite.targetId))
          : concepts.some((concept) => concept.id === favorite.targetId)
        if (!exists) keys.add(favorite.key)
      }
    })
    return keys
  }, [favorites, notes, concepts])

  const favoriteCount = favorites.length

  const recentNoteVisit = recentVisits.find((visit) => visit.kind === 'note') ?? null
  const recentConceptVisit =
    recentVisits.find((visit) => visit.kind === 'concept') ?? null
  const recentEnglishVisit =
    recentVisits.find((visit) => visit.kind === 'english') ?? null

  const [footprintEnglish, setFootprintEnglish] = useState<Map<string, EnItem>>(
    () => new Map(),
  )

  const [englishOpen, setEnglishOpen] = useState(false)
  const [englishView, setEnglishView] = useState<EnglishView>('home')
  const [englishSessionItems, setEnglishSessionItems] = useState<EnItem[]>([])
  const [englishPackItems, setEnglishPackItems] = useState<EnItem[]>([])
  const [englishPackLoading, setEnglishPackLoading] = useState(false)
  const [englishImportOpen, setEnglishImportOpen] = useState(false)
  const [englishPrefs, setEnglishPrefs] = useState<EnPrefs>(DEFAULT_EN_PREFS)

  const [activeCourseId, setActiveCourseId] = useState<string | null>(null)
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null)
  const [homeMode, setHomeMode] = useState(true)
  const [importOpen, setImportOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  /** 懒加载对话框：首次打开后才挂载，之后保持挂载以保留未提交内容 */
  const [importMounted, setImportMounted] = useState(false)
  const [backupMounted, setBackupMounted] = useState(false)
  const [englishImportMounted, setEnglishImportMounted] = useState(false)
  const [knowledgeMapOpen, setKnowledgeMapOpen] = useState(false)
  const [knowledgeCourseId, setKnowledgeCourseId] = useState<string | null>(null)
  const [knowledgeConceptId, setKnowledgeConceptId] = useState<string | null>(null)
  const [quickSearchOpen, setQuickSearchOpen] = useState(false)
  const [quickSearchQuery, setQuickSearchQuery] = useState('')
  const [query, setQuery] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null)
  const [conceptPopoverId, setConceptPopoverId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const [conceptPanel, setConceptPanel] = useState<ConceptPanelView | null>(null)
  const [jumpRequest, setJumpRequest] = useState<JumpRequest | null>(null)
  const [dismissedConnections, setDismissedConnections] = useState<Set<string>>(
    readDismissedConnections,
  )
  const [mistakeBookOpen, setMistakeBookOpen] = useState(false)
  const [mistakeDetail, setMistakeDetail] = useState<MistakeDetailState | null>(null)
  const [mistakeCaptureOpen, setMistakeCaptureOpen] = useState(false)
  const [mistakeSeed, setMistakeSeed] = useState<MistakeDraftSeed | null>(null)
  const [favoritesOpen, setFavoritesOpen] = useState(false)
  const [footprintOpen, setFootprintOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  /** 笔记专注阅读时隐藏全局侧边栏；退出后恢复 */
  const [readingFocus, setReadingFocus] = useState(false)
  const [englishSessionKey, setEnglishSessionKey] = useState(0)
  const [englishResume, setEnglishResume] = useState<EnglishResumeState | null>(null)
  const englishSessionMetaRef = useRef<{ mode: 'type' | 'flow'; scope: string } | null>(
    null,
  )
  const englishResumeRef = useRef<EnglishResumePayload | null>(null)
  const [knowledgeReturnTo, setKnowledgeReturnTo] = useState<
    'home' | 'note' | 'mistake'
  >('home')
  /** 从错题进入图鉴时记住返回路径，图鉴关闭后回到同一条错题 */
  const [mistakeReturn, setMistakeReturn] = useState<{
    id: string
    queue: string[]
    knowledge: string | null
  } | null>(null)

  /** 新建笔记后、liveQuery 尚未刷新时的临时选择，避免被自动选择逻辑覆盖 */
  const pendingNoteRef = useRef<string | null>(null)
  /** 新建课程后、liveQuery 尚未刷新时的临时课程，避免跳回第一门课 */
  const pendingCourseRef = useRef<string | null>(null)
  /** 本页最近一次「随手记」创建的笔记，仅在本页内允许复用空白笔记 */
  const quickNoteRef = useRef<string | null>(null)
  const jumpCounter = useRef(0)
  const toastCounter = useRef(0)

  useEffect(() => {
    if (importOpen) setImportMounted(true)
  }, [importOpen])

  useEffect(() => {
    if (backupOpen) setBackupMounted(true)
  }, [backupOpen])

  useEffect(() => {
    if (englishImportOpen) setEnglishImportMounted(true)
  }, [englishImportOpen])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    void ensureSeedData()
  }, [])

  // 读取语境模块偏好；失败时使用默认值，不阻塞其他功能
  useEffect(() => {
    let alive = true
    void loadPrefs().then((prefs) => {
      if (!alive) return
      setEnglishPrefs(prefs)
    })
    return () => {
      alive = false
    }
  }, [])

  // Ctrl/⌘ + K：统一搜索笔记、课程、概念与公式
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') {
        return
      }
      event.preventDefault()
      setQuickSearchQuery('')
      setQuickSearchOpen((open) => !open)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // 保证当前课程始终有效（刚创建的课程先记在 ref 里，等 liveQuery 刷新）
  useEffect(() => {
    const pendingCourseId = pendingCourseRef.current
    if (pendingCourseId && courses.some((course) => course.id === pendingCourseId)) {
      pendingCourseRef.current = null
    }
    if (courses.length === 0) {
      if (pendingCourseRef.current) return
      setActiveCourseId(null)
      setActiveNoteId(null)
      return
    }
    if (
      !activeCourseId ||
      (!courses.some((course) => course.id === activeCourseId) &&
        activeCourseId !== pendingCourseRef.current)
    ) {
      setActiveCourseId(courses[0].id)
    }
  }, [courses, activeCourseId])

  // 保证当前笔记属于当前课程
  useEffect(() => {
    if (!activeCourseId) return
    const list = notes.filter((note) => note.courseId === activeCourseId)
    const pendingId = pendingNoteRef.current
    if (pendingId && list.some((note) => note.id === pendingId)) {
      pendingNoteRef.current = null
    }
    if (
      activeNoteId &&
      (list.some((note) => note.id === activeNoteId) || pendingId === activeNoteId)
    ) {
      return
    }
    setActiveNoteId(list[0]?.id ?? null)
  }, [activeCourseId, notes, activeNoteId])

  const activeCourse = courses.find((course) => course.id === activeCourseId) ?? null
  // 刚被移动到新分类的笔记在 notes 更新前仍保持打开，避免编辑器被卸载
  const pendingActiveNote =
    activeNoteId !== null && pendingNoteRef.current === activeNoteId
  const activeNote =
    notes.find(
      (note) =>
        note.id === activeNoteId &&
        (note.courseId === activeCourseId || pendingActiveNote),
    ) ?? null

  const recentNotes = useMemo(
    () =>
      [...notes]
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 4),
    [notes],
  )

  const mistakeReviewCount = useMemo(
    () => mistakes.filter((item) => item.status === 'review').length,
    [mistakes],
  )

  const englishItems = useMemo(
    () => mergeWithUser(englishPackItems, englishUserItems),
    [englishPackItems, englishUserItems],
  )

  const englishRecordById = useMemo(
    () => new Map(englishRecords.map((record) => [record.itemId, record])),
    [englishRecords],
  )

  const currentPack = useMemo(
    () =>
      EN_PACKS.find((pack) => pack.id === englishPrefs.lastPack) ??
      EN_PACKS[0],
    [englishPrefs.lastPack],
  )

  // 只加载当前选择的词库；其余词库在内容库中按需加载
  useEffect(() => {
    if (!englishOpen) return
    let alive = true
    setEnglishPackLoading(true)
    void loadPack(currentPack.id)
      .then((items) => {
        if (alive) setEnglishPackItems(items)
      })
      .catch((reason: unknown) => {
        console.warn('加载词库失败，技术详情：', reason)
        if (alive) setEnglishPackItems([])
      })
      .finally(() => {
        if (alive) setEnglishPackLoading(false)
      })
    return () => {
      alive = false
    }
  }, [englishOpen, currentPack.id])

  // 打开英语或收藏时顺带完成旧句子 id 的安全迁移（只处理唯一归属）
  useEffect(() => {
    if (!englishOpen && !favoritesOpen && !footprintOpen) return
    void migrateEnglishIds().catch((reason: unknown) => {
      console.warn('英语旧记录迁移未完成，技术详情：', reason)
    })
  }, [englishOpen, favoritesOpen, footprintOpen])

  // 足迹里的英语条目只在面板打开时按需解析，避免首屏加载全部词库
  useEffect(() => {
    if (!footprintOpen) return
    let alive = true
    void loadAllPacks()
      .then((packs) => {
        if (!alive) return
        const map = new Map<string, EnItem>()
        mergeWithUser(packs, englishUserItems).forEach((item) => map.set(item.id, item))
        setFootprintEnglish(map)
      })
      .catch((reason: unknown) => {
        console.warn('载入足迹中的英语词条失败，技术详情：', reason)
      })
    return () => {
      alive = false
    }
  }, [footprintOpen, englishUserItems])

  const englishDueCount = useMemo(
    () => englishRecords.filter((record) => isDue(record, Date.now())).length,
    [englishRecords],
  )

  const englishWeakCount = useMemo(
    () => englishRecords.filter((record) => isWeak(record)).length,
    [englishRecords],
  )

  const detailMistake = mistakeDetail
    ? mistakes.find((item) => item.id === mistakeDetail.id) ?? null
    : null

  const detailQueue = useMemo(
    () =>
      mistakeDetail
        ? mistakeDetail.queue
            .map((id) => mistakes.find((item) => item.id === id))
            .filter((item): item is Mistake => Boolean(item))
        : [],
    [mistakeDetail, mistakes],
  )

  const courseTitleById = useMemo(() => {
    const map = new Map<string, string>()
    courses.forEach((course) => map.set(course.id, course.title))
    return map
  }, [courses])

  /** 当前笔记下被忽略的推荐目标笔记 */
  const dismissedTargets = useMemo(() => {
    const targets = new Set<string>()
    if (!activeNoteId) return targets
    const prefix = `${activeNoteId}::`
    dismissedConnections.forEach((key) => {
      if (key.startsWith(prefix)) targets.add(key.slice(prefix.length))
    })
    return targets
  }, [activeNoteId, dismissedConnections])

  const pendingCourseNoteCount =
    pendingDelete?.kind === 'course'
      ? notes.filter((note) => note.courseId === pendingDelete.course.id).length
      : 0

  /** 打开一篇已有笔记，并离开首页 */
  function openNote(note: Note) {
    setActiveCourseId(note.courseId)
    setActiveNoteId(note.id)
    setHomeMode(false)
    setEnglishOpen(false)
    setSidebarOpen(false)
    setReadingFocus(false)
    markNoteVisit(note)
  }

  /** 记录最近打开的笔记：位置 + 一次真实打开事件 */
  function markNoteVisit(note: { id: string; courseId: string; title: string }) {
    void recordVisit({
      kind: 'note',
      targetId: note.id,
      subId: note.courseId,
      label: note.title.trim() || UNTITLED_NOTE,
    }).catch((reason: unknown) => {
      console.warn('记录笔记位置失败，技术详情：', reason)
    })
    void recordEvent({
      type: 'note_opened',
      entityType: 'note',
      entityId: note.id,
    })
  }

  function handleGoHome() {
    setHomeMode(true)
    setEnglishOpen(false)
    setSidebarOpen(false)
    setReadingFocus(false)
    setQuery('')
  }

  /** 从备份/冲突副本等入口按 id 打开笔记，等 liveQuery 刷新期间先用 ref 占位 */
  function openNoteById(noteId: string, courseId: string) {
    pendingCourseRef.current = courseId
    pendingNoteRef.current = noteId
    setActiveCourseId(courseId)
    setActiveNoteId(noteId)
    setHomeMode(false)
    setEnglishOpen(false)
    setSidebarOpen(false)
    setBackupOpen(false)
    setReadingFocus(false)
    const note = notes.find((item) => item.id === noteId)
    if (note) markNoteVisit(note)
  }

  /** 随手记：复用一门叫「随手记」的课程，没有就创建；有空白笔记则继续用 */
  async function handleQuickNote() {
    // 双标签页下内存中的 courses/notes 可能落后，必须按当前数据库状态判断，
    // 否则会把另一标签页已经写好的笔记当作空白笔记复用并覆盖。
    const freshCourses = await db.courses
      .filter((course) => course.title === QUICK_NOTE_COURSE)
      .toArray()
    const existingCourse = freshCourses[0] ?? null

    // 只复用本页刚建、库内仍为空且没有本地草稿的快笔记。
    // 其他标签页的笔记即使正文还停留在共享草稿里，也不能当作空白笔记复用。
    const quickNoteId = quickNoteRef.current
    if (quickNoteId) {
      const candidate = await db.notes.get(quickNoteId)
      if (
        candidate &&
        !candidate.text.trim() &&
        (!candidate.title.trim() || candidate.title === UNTITLED_NOTE) &&
        !readDraft(candidate.id)
      ) {
        openNote(candidate)
        return
      }
      quickNoteRef.current = null
    }

    if (existingCourse) {
      const now = Date.now()
      const noteId = newId()
      await db.notes.add({
        id: noteId,
        courseId: existingCourse.id,
        title: UNTITLED_NOTE,
        noteDate: todayISODate(),
        content: emptyDoc,
        text: '',
        source: 'user',
        createdAt: now,
        updatedAt: now,
      })
      quickNoteRef.current = noteId
      pendingNoteRef.current = noteId
      setActiveCourseId(existingCourse.id)
      setActiveNoteId(noteId)
      setHomeMode(false)
      setSidebarOpen(false)
      markNoteVisit({ id: noteId, courseId: existingCourse.id, title: UNTITLED_NOTE })
      return
    }

    const now = Date.now()
    const courseId = newId()
    const noteId = newId()
    await db.transaction('rw', db.courses, db.notes, async () => {
      await db.courses.add({
        id: courseId,
        title: QUICK_NOTE_COURSE,
        source: 'user',
        createdAt: now,
        updatedAt: now,
      })
      await db.notes.add({
        id: noteId,
        courseId,
        title: UNTITLED_NOTE,
        noteDate: todayISODate(),
        content: emptyDoc,
        text: '',
        source: 'user',
        createdAt: now,
        updatedAt: now,
      })
    })

    quickNoteRef.current = noteId
    pendingCourseRef.current = courseId
    pendingNoteRef.current = noteId
    setActiveCourseId(courseId)
    setActiveNoteId(noteId)
    setHomeMode(false)
    setSidebarOpen(false)
    markNoteVisit({ id: noteId, courseId, title: UNTITLED_NOTE })
  }

  /** 整理并保存粘贴进来的笔记，成功后直接打开 */
  async function handleImportMarkdown(markdown: string) {
    const result = await importMarkdownNote({ markdown, courses, notes, concepts })
    pendingCourseRef.current = result.courseId
    pendingNoteRef.current = result.noteId
    setActiveCourseId(result.courseId)
    setActiveNoteId(result.noteId)
    setHomeMode(false)
    setSidebarOpen(false)
    void db.notes
      .get(result.noteId)
      .then((note) => {
        if (note) markNoteVisit(note)
      })
      .catch(() => undefined)
    showToast(
      result.duplicate
        ? '这篇笔记之前已经导入过，已为你打开'
        : `已整理并保存到「${result.courseTitle}」`,
    )
  }

  async function handleCreateCourse(title: string) {
    const now = Date.now()
    const courseId = newId()
    const noteId = newId()

    await db.transaction('rw', db.courses, db.notes, async () => {
      await db.courses.add({
        id: courseId,
        title,
        source: 'user',
        createdAt: now,
        updatedAt: now,
      })
      await db.notes.add({
        id: noteId,
        courseId,
        title: UNTITLED_NOTE,
        noteDate: todayISODate(),
        content: emptyDoc,
        text: '',
        source: 'user',
        createdAt: now,
        updatedAt: now,
      })
    })

    pendingCourseRef.current = courseId
    pendingNoteRef.current = noteId
    setQuery('')
    setActiveCourseId(courseId)
    setActiveNoteId(noteId)
    setHomeMode(false)
    setSidebarOpen(false)
    markNoteVisit({ id: noteId, courseId, title: UNTITLED_NOTE })
  }

  function handleRenameCourse(courseId: string, title: string) {
    void db.courses.update(courseId, { title, updatedAt: Date.now() })
  }

  /** 学科下拉里新建课程分类：只建分类，不额外生成笔记；重名返回 null */
  async function handleCreateCourseCategory(title: string): Promise<string | null> {
    const name = title.trim()
    if (!name) return null
    if (courses.some((course) => course.title === name)) return null
    const now = Date.now()
    const courseId = newId()
    await db.courses.add({
      id: courseId,
      title: name,
      source: 'user',
      createdAt: now,
      updatedAt: now,
    })
    return courseId
  }

  /** 把当前笔记归入课程分类，随笔会保留在该分类下 */
  function handleAssignNoteCourse(courseId: string) {
    const noteId = activeNoteId
    if (!noteId) return
    pendingNoteRef.current = noteId
    void db.notes.update(noteId, { courseId, updatedAt: Date.now() })
    setActiveCourseId(courseId)
  }

  async function handleCreateNote() {
    if (!activeCourseId) return
    const now = Date.now()
    const noteId = newId()
    // 先切换当前笔记，再写入数据库：避免写入期间输入落到上一篇笔记上
    pendingNoteRef.current = noteId
    setActiveNoteId(noteId)
    setHomeMode(false)
    setSidebarOpen(false)
    await db.notes.add({
      id: noteId,
      courseId: activeCourseId,
      title: UNTITLED_NOTE,
      noteDate: todayISODate(),
      content: emptyDoc,
      text: '',
      source: 'user',
      createdAt: now,
      updatedAt: now,
    })
    markNoteVisit({ id: noteId, courseId: activeCourseId, title: UNTITLED_NOTE })
  }

  function handleSelectCourse(courseId: string) {
    setActiveCourseId(courseId)
    setHomeMode(false)
    setEnglishOpen(false)
    setSidebarOpen(false)
    setReadingFocus(false)
  }

  function handleSelectNote(note: Note) {
    openNote(note)
  }

  function handleStartCreateConcept(text: string) {
    void handleSetConcept(text)
  }

  function showToast(message: string) {
    toastCounter.current += 1
    setToast({ id: toastCounter.current, message })
  }

  /** 更新语境偏好并持久化；界面先响应，失败只记录日志 */
  function updateEnglishPrefs(patch: Partial<EnPrefs>) {
    setEnglishPrefs((current) => {
      const next = { ...current, ...patch }
      void savePrefs(next).catch((reason: unknown) => {
        console.warn('保存语境偏好失败，技术详情：', reason)
      })
      return next
    })
  }

  function handleOpenEnglish() {
    setEnglishOpen(true)
    setEnglishView('home')
    setSidebarOpen(false)
    setReadingFocus(false)
  }

  function selectPack(packId: string) {
    updateEnglishPrefs({ lastPack: packId, lastScope: `pack:${packId}` })
  }

  function handleKindChange(kind: EnKindFilter) {
    updateEnglishPrefs({ lastKind: kind })
  }

  function handleSizeChange(size: number) {
    updateEnglishPrefs({ sessionSize: size })
  }

  /** 中文范围名，用于「继续学习」的说明 */
  function englishScopeLabel(scope: string): string {
    if (scope.startsWith('pack:')) {
      const packId = scope.slice(5)
      return EN_PACKS.find((pack) => pack.id === packId)?.title ?? packId
    }
    switch (scope) {
      case 'due':
        return '待复习'
      case 'weak':
        return '薄弱内容'
      case 'all':
        return '全部内容'
      case 'custom':
        return '我的内容'
      default:
        return '语境英语'
    }
  }

  function englishModeLabel(mode: 'type' | 'flow'): string {
    return mode === 'type' ? '逐字输入' : '快速判断'
  }

  /** 把真实会话状态写入最近位置；只有完成时才记学习事件 */
  function persistEnglishProgress(payload: EnglishResumePayload) {
    englishResumeRef.current = payload
    const index = payload.currentItemId
      ? payload.itemIds.indexOf(payload.currentItemId)
      : -1
    void recordVisit({
      kind: 'english',
      targetId: payload.scope,
      subId: payload.mode,
      label: `${englishScopeLabel(payload.scope)} · ${englishModeLabel(
        payload.mode,
      )}${index >= 0 ? ` · 第 ${index + 1} 条` : ''}`,
      payload: serializeEnglishPayload(payload),
    }).catch((reason: unknown) => {
      console.warn('记录英语练习位置失败，技术详情：', reason)
    })
    if (payload.done) {
      void recordEvent({
        type: 'session',
        entityType: null,
        entityId: `english:${payload.mode}:${payload.scope}`,
        payload: {
          module: 'english',
          mode: payload.mode,
          scope: payload.scope,
          items: payload.itemIds.length,
        },
      })
    }
  }

  /** 开始一组新练习：队列、模式与初始位置都来自真实选择 */
  function beginEnglishSession(mode: 'type' | 'flow', scope: string, list: EnItem[]) {
    const queue = list.slice(0, 50)
    englishSessionMetaRef.current = { mode, scope }
    setEnglishSessionItems(queue)
    setEnglishResume(null)
    setEnglishSessionKey((value) => value + 1)
    setEnglishView(mode)
    setEnglishOpen(true)
    setSidebarOpen(false)
    setReadingFocus(false)
    persistEnglishProgress({
      mode,
      scope,
      itemIds: queue.map((item) => item.id),
      currentItemId: queue[0]?.id ?? null,
      completedIds: [],
      keystrokes: 0,
      errors: 0,
      counts: { unknown: 0, fuzzy: 0, known: 0 },
      weakIds: [],
      done: false,
    })
  }

  /** 会话内每次切换条目都会上报，继续学习因此能回到准确位置 */
  function handleEnglishProgress(state: {
    itemId: string
    completedIds?: string[]
    keystrokes?: number
    errors?: number
    done: boolean
    counts?: { unknown: number; fuzzy: number; known: number }
    weakIds?: string[]
  }) {
    const meta = englishSessionMetaRef.current
    if (!meta) return
    const previous = englishResumeRef.current
    persistEnglishProgress({
      mode: meta.mode,
      scope: meta.scope,
      itemIds: previous?.itemIds ?? englishSessionItems.map((item) => item.id),
      currentItemId: state.itemId,
      completedIds: state.completedIds ?? previous?.completedIds ?? [],
      keystrokes: state.keystrokes ?? previous?.keystrokes ?? 0,
      errors: state.errors ?? previous?.errors ?? 0,
      counts: state.counts ?? previous?.counts ?? { unknown: 0, fuzzy: 0, known: 0 },
      weakIds: state.weakIds ?? previous?.weakIds ?? [],
      done: state.done,
    })
  }

  /** 从真实保存的会话恢复：队列顺序、模式、位置与已完成内容都不重来 */
  async function handleResumeEnglish() {
    if (!recentEnglishVisit) return
    const payload = parseEnglishPayload(recentEnglishVisit.payload)
    if (!payload) {
      showToast('上次的英语练习位置已失效，可以重新选择内容范围')
      return
    }
    try {
      const pool = mergeWithUser(await loadAllPacks(), englishUserItems)
      const byId = new Map(pool.map((item) => [item.id, item]))
      const queue = payload.itemIds
        .map((id) => byId.get(id))
        .filter((item): item is EnItem => Boolean(item))
      if (queue.length === 0) {
        showToast('上次练习的内容已不存在，可能已从「我的内容」中删除')
        return
      }
      const foundIndex = payload.currentItemId
        ? queue.findIndex((item) => item.id === payload.currentItemId)
        : 0
      let startIndex = foundIndex >= 0 ? foundIndex : 0
      // 上次停在「已完成但还没切到下一题」的位置时，从下一条继续，避免重复完成
      if (
        !payload.done &&
        payload.completedIds.includes(queue[startIndex].id) &&
        startIndex < queue.length - 1
      ) {
        startIndex += 1
      }
      englishSessionMetaRef.current = { mode: payload.mode, scope: payload.scope }
      englishResumeRef.current = payload
      setEnglishSessionItems(queue)
      setEnglishResume({
        startIndex,
        completedIds: payload.completedIds,
        stats: { keystrokes: payload.keystrokes, errors: payload.errors },
        done: payload.done,
        counts: payload.counts,
        weakIds: payload.weakIds,
      })
      setEnglishSessionKey((value) => value + 1)
      setEnglishView(payload.mode)
      setEnglishOpen(true)
      setSidebarOpen(false)
      setReadingFocus(false)
      showToast(
        payload.done
          ? '已回到上次完成的练习，可查看结果或重新开始'
          : `已回到上次位置：第 ${startIndex + 1} 条`,
      )
    } catch (reason) {
      console.warn('恢复英语练习失败，技术详情：', reason)
      showToast('上次练习的内容未能载入，可以重新开始一组')
    }
  }

  /** 按范围取内容：当前词库 / 我的内容按需加载，待复习与薄弱跨全部词库 */
  async function collectItems(scope: string): Promise<EnItem[]> {
    if (scope === 'custom') return englishUserItems
    if (scope === 'all' || scope === 'due' || scope === 'weak') {
      return mergeWithUser(await loadAllPacks(), englishUserItems)
    }
    const packId = scope.startsWith('pack:') ? scope.slice(5) : englishPrefs.lastPack
    return mergeWithUser(await loadPack(packId), englishUserItems)
  }

  /** 从首页两次点击内开始练习：使用当前选择的内容范围与真实学习记录组队 */
  async function startEnglishSession(mode: 'type' | 'flow', scope: string) {
    const toast = showToast
    try {
      const pool = await collectItems(scope)
      const queue = buildQueue(
        pool,
        englishRecordById,
        scope,
        englishPrefs.sessionSize,
        Date.now(),
        englishPrefs.lastKind,
      )
      if (queue.length === 0) {
        toast(
          scope === 'due'
            ? '今天没有待复习内容'
            : scope === 'weak'
              ? '还没有薄弱内容'
              : '当前范围没有可练习内容',
        )
        return
      }
      beginEnglishSession(mode, scope, queue)
    } catch (reason) {
      console.warn('组队失败，技术详情：', reason)
      toast('内容加载失败，请稍后重试')
    }
  }

  /** 直接练某个内容包（内容库入口），使用该包自己的内容类型筛选 */
  async function startPackSession(mode: 'type' | 'flow', packId: string) {
    selectPack(packId)
    await startEnglishSession(mode, `pack:${packId}`)
  }

  /** 从详情、FLOW 薄弱词或收藏直接进入指定模式 */
  function startEnglishWithItems(mode: 'type' | 'flow', list: EnItem[]) {
    if (list.length === 0) {
      showToast('没有找到可练习的内容')
      return
    }
    beginEnglishSession(mode, 'custom', list)
  }

  function handleEnglishDelete(id: string) {
    void deleteUserItem(id)
      .then(() => showToast('已删除自定义词条及其学习记录'))
      .catch((reason: unknown) => {
        console.warn('删除自定义词条失败，技术详情：', reason)
        showToast('删除失败，请稍后重试')
      })
  }

  /** 收藏与取消收藏：以事务结果为准，只有确认失败才提示数据没有变化 */
  async function handleToggleFavorite(input: {
    type: 'concept' | 'model' | 'note' | 'english'
    targetId: string
    label: string
    sub?: string
  }) {
    try {
      const result = await toggleFavorite(input)
      showToast(
        result === 'added'
          ? `已收藏「${input.label}」`
          : `已取消收藏「${input.label}」`,
      )
    } catch (reason) {
      console.warn('收藏写入失败，技术详情：', reason)
      showToast('收藏未能保存，数据没有变化，可稍后重试')
    }
  }

  async function handleRemoveFavorite(key: string) {
    const favorite = favorites.find((item) => item.key === key)
    try {
      await removeFavorite(key)
      showToast(favorite ? `已取消收藏「${favorite.label}」` : '已取消收藏')
    } catch (reason) {
      console.warn('取消收藏失败，技术详情：', reason)
      showToast('未能取消收藏，数据没有变化')
    }
  }

  /** 打开收藏：内容已删除时如实提示，不伪造跳转 */
  async function handleOpenFavorite(
    favorite: Favorite,
    englishMode: 'type' | 'flow' = 'type',
  ) {
    if (favorite.type === 'note') {
      const note = notes.find((item) => item.id === favorite.targetId)
      if (!note) {
        showToast('这篇笔记已删除，收藏仍保留，可在这里移除')
        return
      }
      setFavoritesOpen(false)
      openNoteById(note.id, note.courseId)
      return
    }

    if (favorite.type === 'concept') {
      if (favorite.targetId.startsWith('kb-')) {
        const node = findBuiltInNode(favorite.targetId)
        if (!node) {
          showToast('这个内置知识点已不在当前知识库中')
          return
        }
        setFavoritesOpen(false)
        openKnowledgeWeave(node.courseId, node.id)
        return
      }
      const concept = concepts.find((item) => item.id === favorite.targetId)
      if (!concept) {
        showToast('这个概念已删除，收藏仍保留，可在这里移除')
        return
      }
      setFavoritesOpen(false)
      openKnowledgeWeave(concept.courseId, concept.id)
      return
    }

    if (favorite.type === 'model') {
      const node = findBuiltInNodeByModelId(favorite.targetId)
      setFavoritesOpen(false)
      if (node) {
        openKnowledgeWeave(builtInCourseId(node.subject), node.id)
      } else {
        openKnowledgeWeave(null)
      }
      return
    }

    try {
      const pool = mergeWithUser(await loadAllPacks(), englishUserItems)
      const item = pool.find((entry) => entry.id === favorite.targetId)
      if (!item) {
        showToast('这条英语内容已不存在，收藏仍保留，可在这里移除')
        return
      }
      setFavoritesOpen(false)
      startEnglishWithItems(englishMode, [item])
    } catch (reason) {
      console.warn('打开收藏的英语内容失败，技术详情：', reason)
      showToast('英语内容未能载入，可稍后重试')
    }
  }

  function handleVisitAtlasConcept(node: { id: string; name: string }) {
    const builtIn =
      (node.id.startsWith('kb-') ? findBuiltInNode(node.id) : null) ??
      findBuiltInNodeByName(node.name)
    const userConcept = concepts.find((concept) => concept.id === node.id)
    const subId = builtIn
      ? builtInCourseId(builtIn.subject)
      : userConcept?.courseId ?? null
    void recordVisit({
      kind: 'concept',
      targetId: node.id,
      subId,
      label: node.name,
    }).catch((reason: unknown) => {
      console.warn('记录概念位置失败，技术详情：', reason)
    })
    void recordEvent({
      type: 'concept_reviewed',
      entityType: 'concept',
      entityId: node.id,
    })
  }

  function openFavorites() {
    setFavoritesOpen(true)
    setSidebarOpen(false)
  }

  function openFootprint() {
    setFootprintOpen(true)
    setSidebarOpen(false)
  }

  /** 足迹条目：只解析真实存在的内容，删除后如实标记 */
  function resolveFootprintEntry(module: FootprintModule, entityId: string) {
    if (module === 'note') {
      const note = notes.find((item) => item.id === entityId)
      if (!note) return { title: '已删除的笔记', valid: false }
      return {
        title: note.title.trim() || UNTITLED_NOTE,
        sub: courseTitleById.get(note.courseId) ?? '未分类',
        valid: true,
      }
    }
    if (module === 'concept') {
      if (entityId.startsWith('kb-')) {
        const node = findBuiltInNode(entityId)
        return node
          ? {
              title: node.name,
              sub: `${node.subject} · 系统内置知识`,
              valid: true,
            }
          : { title: '已下线的内置知识', valid: false }
      }
      const concept = concepts.find((item) => item.id === entityId)
      return concept
        ? {
            title: concept.name,
            sub: concept.courseId
              ? courseTitleById.get(concept.courseId) ?? '我的概念'
              : '我的概念',
            valid: true,
          }
        : { title: '已删除的概念', valid: false }
    }
    if (module === 'mistake') {
      const mistake = mistakes.find((item) => item.id === entityId)
      return mistake
        ? {
            title: mistake.title.trim() || '未命名错题',
            sub: mistake.status === 'review' ? '待复习' : '已掌握',
            valid: true,
          }
        : { title: '已删除的错题', valid: false }
    }
    if (entityId.startsWith('english:')) {
      const mode = entityId.split(':')[1]
      return {
        title: `${mode === 'flow' ? 'FLOW 快速判断' : 'TYPE 逐字输入'}练习`,
        sub: '一次完成的英语练习',
        valid: false,
      }
    }
    const item = footprintEnglish.get(entityId)
    if (item) return { title: item.term, sub: item.meaning, valid: true }
    return { title: '英语学习记录', sub: '词条未载入', valid: false }
  }

  function handleOpenFootprintEntry(module: FootprintModule, entityId: string) {
    if (module === 'note') {
      const note = notes.find((item) => item.id === entityId)
      if (!note) {
        showToast('这篇笔记已删除，足迹记录仍按真实时间保留')
        return
      }
      setFootprintOpen(false)
      openNoteById(note.id, note.courseId)
      return
    }
    if (module === 'concept') {
      if (entityId.startsWith('kb-')) {
        const node = findBuiltInNode(entityId)
        if (!node) {
          showToast('这个内置知识点已不在当前知识库中')
          return
        }
        setFootprintOpen(false)
        openKnowledgeWeave(node.courseId, node.id)
        return
      }
      const concept = concepts.find((item) => item.id === entityId)
      if (!concept) {
        showToast('这个概念已删除，足迹记录仍按真实时间保留')
        return
      }
      setFootprintOpen(false)
      openKnowledgeWeave(concept.courseId, concept.id)
      return
    }
    if (module === 'mistake') {
      const mistake = mistakes.find((item) => item.id === entityId)
      if (!mistake) {
        showToast('这道错题已删除，足迹记录仍按真实时间保留')
        return
      }
      setFootprintOpen(false)
      setMistakeBookOpen(true)
      openMistakeDetail(mistake.id, [mistake.id], null, 'book')
      return
    }
    if (entityId.startsWith('english:')) {
      setFootprintOpen(false)
      setEnglishOpen(true)
      setEnglishView('home')
      return
    }
    const item = footprintEnglish.get(entityId)
    if (item) {
      setFootprintOpen(false)
      startEnglishWithItems('type', [item])
      return
    }
    void loadAllPacks()
      .then((packs) => {
        const found = mergeWithUser(packs, englishUserItems).find(
          (entry) => entry.id === entityId,
        )
        if (!found) {
          showToast('这条英语内容已不存在，足迹记录仍按真实时间保留')
          return
        }
        setFootprintOpen(false)
        startEnglishWithItems('type', [found])
      })
      .catch((reason: unknown) => {
        console.warn('打开足迹中的英语内容失败，技术详情：', reason)
        showToast('英语内容未能载入，可稍后重试')
      })
  }

  function openAbout() {
    setAboutOpen(true)
    setSidebarOpen(false)
  }

  /** 打开知识脉络；传入课程 / 概念 id 时直接定位到对应卷宗与概念档案 */
  function openKnowledgeWeave(
    courseId: string | null = null,
    conceptId: string | null = null,
    returnTo?: 'home' | 'note' | 'mistake',
  ) {
    setKnowledgeReturnTo(returnTo ?? (homeMode ? 'home' : 'note'))
    if (returnTo !== 'mistake') setMistakeReturn(null)
    setKnowledgeCourseId(courseId)
    setKnowledgeConceptId(conceptId)
    setKnowledgeMapOpen(true)
    setSidebarOpen(false)
    setReadingFocus(false)
    if (conceptId) {
      const userConcept = concepts.find((concept) => concept.id === conceptId)
      const builtInNode =
        findBuiltInNode(conceptId) ??
        findBuiltInNodeByName(userConcept?.name ?? conceptId)
      const label = builtInNode?.name ?? userConcept?.name
      if (label) {
        const subId = builtInNode
          ? builtInCourseId(builtInNode.subject)
          : userConcept?.courseId ?? courseId
        void recordVisit({
          kind: 'concept',
          targetId: conceptId,
          subId,
          label,
        }).catch((reason: unknown) => {
          console.warn('记录概念位置失败，技术详情：', reason)
        })
        void recordEvent({
          type: 'concept_reviewed',
          entityType: 'concept',
          entityId: conceptId,
        })
      }
    }
  }

  function closeKnowledgeWeave() {
    setKnowledgeMapOpen(false)
    setKnowledgeCourseId(null)
    setKnowledgeConceptId(null)
  }

  function openMistakeCapture(seed: MistakeDraftSeed | null = null) {
    setMistakeSeed(seed)
    setMistakeCaptureOpen(true)
  }

  function openMistakeDetail(
    id: string,
    queue: string[] = [],
    knowledge: string | null = null,
    origin: MistakeOrigin = 'book',
  ) {
    setMistakeDetail({
      id,
      queue: queue.length > 0 ? queue : [id],
      knowledge,
      origin,
    })
  }

  function handleMistakeSaved() {
    setMistakeCaptureOpen(false)
    setMistakeSeed(null)
    showToast('已收录错题，答案与解析可以稍后补充')
  }

  async function handleMistakeStatusChange(id: string, status: MistakeStatus) {
    const mistake = mistakes.find((item) => item.id === id)
    if (!mistake) return
    try {
      await db.mistakes.update(id, {
        status,
        updatedAt: Date.now(),
        revision: (mistake.revision ?? 0) + 1,
      })
      showToast(status === 'mastered' ? '已标记为已掌握' : '已重新加入待复习')
    } catch (reason) {
      console.warn('更新错题状态失败，技术详情：', reason)
      showToast('状态未能保存，请稍后重试')
    }
  }

  async function handleMistakeDelete(id: string) {
    try {
      await deleteMistakeWithImages(id)
      setMistakeDetail(null)
      showToast('已删除错题及其图片')
    } catch (reason) {
      console.warn('删除错题失败，技术详情：', reason)
      showToast('删除失败，数据没有变化')
    }
  }

  async function handleMistakeRemoveKnowledge(id: string, key: string) {
    const mistake = mistakes.find((item) => item.id === id)
    if (!mistake) return
    const next = mistake.knowledge.filter((ref) => ref.key !== key)
    try {
      await db.mistakes.update(id, {
        knowledge: next,
        updatedAt: Date.now(),
        revision: (mistake.revision ?? 0) + 1,
      })
    } catch (reason) {
      console.warn('移除知识点失败，技术详情：', reason)
      showToast('知识点未能移除，请稍后重试')
    }
  }

  async function handleMistakeUpdate(
    id: string,
    patch: {
      question: string
      answer: string
      analysis: string
      courseId: string
    },
  ) {
    const mistake = mistakes.find((item) => item.id === id)
    if (!mistake) return
    const courseTitle = courses.find((item) => item.id === patch.courseId)?.title
    const detected = recognizeMistakeKnowledge({
      title: mistake.title,
      question: patch.question,
      answer: patch.answer,
      analysis: patch.analysis,
      wrongAnswer: mistake.wrongAnswer,
      reason: mistake.reason,
      courseTitle,
      concepts,
    })
    // 只新增识别结果，不删除用户已有或手动添加的知识关联
    const knowledge = [...mistake.knowledge]
    detected.forEach((ref) => {
      if (!knowledge.some((item) => item.key === ref.key)) {
        knowledge.push(ref)
      }
    })
    try {
      await db.mistakes.update(id, {
        question: patch.question.trim(),
        answer: patch.answer.trim(),
        analysis: patch.analysis.trim(),
        courseId: patch.courseId,
        knowledge,
        updatedAt: Date.now(),
        revision: (mistake.revision ?? 0) + 1,
      })
      showToast('错题已更新，知识点已重新识别')
    } catch (reason) {
      console.warn('更新错题失败，技术详情：', reason)
      showToast('错题未能保存，请稍后重试')
    }
  }

  async function handleMistakeAddKnowledge(id: string, ref: MistakeKnowledgeRef) {
    const mistake = mistakes.find((item) => item.id === id)
    if (!mistake || mistake.knowledge.some((item) => item.key === ref.key)) return
    try {
      await db.mistakes.update(id, {
        knowledge: [...mistake.knowledge, ref],
        updatedAt: Date.now(),
        revision: (mistake.revision ?? 0) + 1,
      })
      showToast(`已关联知识点「${ref.name}」`)
    } catch (reason) {
      console.warn('添加知识点失败，技术详情：', reason)
      showToast('知识点未能保存，请稍后重试')
    }
  }

  function handleOpenNoteFromMistake(noteId: string) {
    const note = notes.find((item) => item.id === noteId)
    if (!note) {
      showToast('来源笔记已删除，错题内容仍然保留')
      return
    }
    setMistakeDetail(null)
    setMistakeBookOpen(false)
    setMistakeReturn(null)
    openNoteById(note.id, note.courseId)
  }

  /** 从错题的知识点进入完整图鉴；关闭图鉴后回到同一条错题 */
  function openKnowledgeFromMistake(conceptName: string, conceptKey?: string) {
    if (!mistakeDetail) return
    // 用户明确选择过公共图鉴条目时，按 key 精确打开，避免跨学科同名误配
    const explicit =
      conceptKey && conceptKey.startsWith('kb-')
        ? findBuiltInNode(conceptKey)
        : null
    // 同名时优先个人概念；没有个人概念就直接打开内置知识，不再要求先创建概念
    const concept = explicit
      ? undefined
      : concepts.find((item) => isSameConceptName(item.name, conceptName))
    const builtIn = explicit ?? (concept ? null : findBuiltInNodeByName(conceptName))
    if (!concept && !builtIn) {
      showToast('这个知识点还没有对应的内置概念，可在笔记中确认名称后再试')
      return
    }
    setMistakeReturn({
      id: mistakeDetail.id,
      queue: mistakeDetail.queue,
      knowledge: concept?.name ?? builtIn?.name ?? conceptName,
    })
    setMistakeDetail(null)
    setMistakeBookOpen(false)
    if (concept) {
      openKnowledgeWeave(concept.courseId, concept.id, 'mistake')
    } else if (builtIn) {
      openKnowledgeWeave(builtIn.courseId, builtIn.id, 'mistake')
    }
  }

  function openQuickSearch(initialQuery = '') {
    setQuickSearchQuery(initialQuery)
    setQuickSearchOpen(true)
  }

  /** 斜杠菜单直达图鉴：按关键词定位到已有概念，找不到则保留当前课程语境 */
  function handleOpenKnowledgeSearch(query: string) {
    const needle = query.trim().toLocaleLowerCase()
    const target = needle
      ? (concepts.find((concept) =>
          concept.name.toLocaleLowerCase().includes(needle),
        ) ?? null)
      : null
    openKnowledgeWeave(target?.courseId ?? activeCourseId, target?.id ?? null)
  }

  /** 一次点击完成：新建概念，或直接复用同名概念并保留来源引用 */
  async function handleSetConcept(text: string) {
    if (!activeNote) return
    const name = normalizeConceptName(text)
    if (!name) return

    const existing = concepts.find((concept) =>
      isSameConceptName(concept.name, name),
    )
    if (existing) {
      const alreadyLinked = existing.noteIds.includes(activeNote.id)
      if (!alreadyLinked) {
        await db.concepts.update(existing.id, {
          noteIds: [...existing.noteIds, activeNote.id],
          updatedAt: Date.now(),
        })
      }
      showToast(
        alreadyLinked
          ? `「${existing.name}」已在这篇笔记中`
          : `已加入概念「${existing.name}」`,
      )
      return
    }

    const now = Date.now()
    const concept: Concept = {
      id: newId(),
      courseId: activeNote.courseId,
      name,
      summary: '',
      noteIds: [activeNote.id],
      createdAt: now,
      updatedAt: now,
    }
    await db.concepts.add(concept)
    showToast(`已设为概念「${name}」`)
  }

  function handleOpenConceptById(conceptId: string) {
    setConceptPanel(null)
    setConceptPopoverId(conceptId)
  }

  function handleOpenConceptList() {
    setConceptPopoverId(null)
    setConceptPanel({ mode: 'list' })
  }

  function handleJumpToNote(noteId: string, conceptName: string) {
    const note = notes.find((item) => item.id === noteId)
    if (!note) return
    setActiveCourseId(note.courseId)
    setActiveNoteId(note.id)
    setHomeMode(false)
    jumpCounter.current += 1
    setJumpRequest({
      noteId: note.id,
      text: conceptName,
      nonce: jumpCounter.current,
    })
    setConceptPanel(null)
    setConceptPopoverId(null)
    setSidebarOpen(false)
  }

  /** 忽略推荐：仅隐藏「当前笔记 → 目标笔记」这一条，不影响正文与推荐算法 */
  function handleIgnoreConnection(targetNoteId: string) {
    if (!activeNoteId) return
    const key = `${activeNoteId}::${targetNoteId}`
    setDismissedConnections((previous) => {
      if (previous.has(key)) return previous
      const next = new Set(previous)
      next.add(key)
      try {
        window.localStorage.setItem(
          DISMISSED_STORAGE_KEY,
          JSON.stringify(Array.from(next).slice(-400)),
        )
      } catch {
        // 本地存储不可用时只在本轮隐藏
      }
      return next
    })
  }

  async function handleConfirmDelete() {
    const target = pendingDelete
    if (!target) return
    setPendingDelete(null)

    if (target.kind === 'course') {
      const { course } = target
      const noteIds = notes
        .filter((note) => note.courseId === course.id)
        .map((note) => note.id)
      await db.transaction(
        'rw',
        db.courses,
        db.notes,
        db.concepts,
        db.mistakes,
        async () => {
          await db.notes.where('courseId').equals(course.id).delete()
          await db.courses.delete(course.id)
          await stripNoteReferencesFromConcepts(noteIds)
          // 课程删除后，错题保留，仅解除课程关联
          const linked = await db.mistakes
            .where('courseId')
            .equals(course.id)
            .toArray()
          if (linked.length > 0) {
            await db.mistakes.bulkPut(
              linked.map((item) => ({
                ...item,
                courseId: null,
                updatedAt: Date.now(),
                revision: (item.revision ?? 0) + 1,
              })),
            )
          }
        },
      )
      clearDraftsFor(noteIds)
      clearConflictsFor(noteIds)
      if (activeCourseId === course.id) {
        setActiveCourseId(null)
        setActiveNoteId(null)
      }
      return
    }

    const { note } = target
    await db.transaction('rw', db.notes, db.concepts, db.mistakes, async () => {
      await db.notes.delete(note.id)
      await stripNoteReferencesFromConcepts([note.id])
      // 来源笔记删除后，已收录的错题内容仍然保留，只解除来源引用
      const linked = await db.mistakes
        .where('sourceNoteId')
        .equals(note.id)
        .toArray()
      if (linked.length > 0) {
        await db.mistakes.bulkPut(
          linked.map((item) => ({
            ...item,
            sourceNoteId: null,
            sourceNoteTitle: item.sourceNoteTitle ?? note.title,
            updatedAt: Date.now(),
            revision: (item.revision ?? 0) + 1,
          })),
        )
      }
    })
    clearDraftsFor([note.id])
    clearConflictsFor([note.id])
    if (activeNoteId === note.id) setActiveNoteId(null)
  }

  return (
    <div className="flex h-full overflow-hidden bg-paper text-ink">
      {!readingFocus && (
        <Sidebar
          courses={courses}
          notes={notes}
          activeCourseId={activeCourseId}
          activeNoteId={activeNoteId}
          query={query}
          open={sidebarOpen}
          homeActive={homeMode && !englishOpen}
          englishActive={englishOpen}
          englishDueCount={englishDueCount}
          mistakeReviewCount={mistakeReviewCount}
          favoriteCount={favoriteCount}
          onGoHome={handleGoHome}
          onOpenEnglish={handleOpenEnglish}
          onOpenFavorites={openFavorites}
          onOpenFootprint={openFootprint}
          onOpenAbout={openAbout}
          onQueryChange={setQuery}
          onSelectCourse={handleSelectCourse}
          onCreateCourse={(title) => void handleCreateCourse(title)}
          onRenameCourse={handleRenameCourse}
          onRequestDeleteCourse={(course) => setPendingDelete({ kind: 'course', course })}
          onSelectNote={handleSelectNote}
          onCreateNote={() => void handleCreateNote()}
          onRequestDeleteNote={(note) => setPendingDelete({ kind: 'note', note })}
          onOpenBackup={() => {
            setBackupOpen(true)
            setSidebarOpen(false)
          }}
          onOpenKnowledgeMap={() => openKnowledgeWeave(null)}
          onOpenMistakes={() => {
            setMistakeBookOpen(true)
            setSidebarOpen(false)
          }}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      {sidebarOpen && !readingFocus && (
        <div
          className="fixed inset-0 z-20 animate-fade bg-ink/20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <main className="flex min-w-0 flex-1 flex-col">
        <div
          key={englishOpen ? `english-${englishView}` : homeMode ? 'home' : 'editor'}
          className="page-enter flex min-h-0 flex-1 flex-col"
        >
          <Suspense fallback={<ViewLoading />}>
          {englishOpen ? (
            englishView === 'type' ? (
              <TypeSession
                key={`type-${englishSessionKey}`}
                items={englishSessionItems}
                prefs={englishPrefs}
                onPrefsChange={updateEnglishPrefs}
                onExit={() => setEnglishView('home')}
                onToast={showToast}
                startIndex={englishResume?.startIndex ?? 0}
                initialCompletedIds={englishResume?.completedIds}
                initialSessionStats={englishResume?.stats}
                initialSessionDone={englishResume?.done}
                onProgress={handleEnglishProgress}
                favoriteIds={favoriteKeys}
                onToggleFavorite={(item) =>
                  void handleToggleFavorite({
                    type: 'english',
                    targetId: item.id,
                    label: item.term,
                    sub: item.meaning,
                  })
                }
              />
            ) : englishView === 'flow' ? (
              <FlowSession
                key={`flow-${englishSessionKey}`}
                items={englishSessionItems}
                records={englishRecords}
                prefs={englishPrefs}
                onPrefsChange={updateEnglishPrefs}
                onExit={() => setEnglishView('home')}
                onStartTyping={(list) => startEnglishWithItems('type', list)}
                onToast={showToast}
                startIndex={englishResume?.startIndex ?? 0}
                initialCounts={englishResume?.counts}
                initialWeakIds={englishResume?.weakIds}
                initialDone={englishResume?.done}
                onProgress={handleEnglishProgress}
                favoriteIds={favoriteKeys}
                onToggleFavorite={(item) =>
                  void handleToggleFavorite({
                    type: 'english',
                    targetId: item.id,
                    label: item.term,
                    sub: item.meaning,
                  })
                }
              />
            ) : englishView === 'library' ? (
              <EnglishLibrary
                packs={EN_PACKS}
                currentPack={currentPack.id}
                records={englishRecords}
                userItems={englishUserItems}
                onBack={() => setEnglishView('home')}
                onSelectPack={selectPack}
                onStart={(mode, packId) => void startPackSession(mode, packId)}
                onOpenImport={() => setEnglishImportOpen(true)}
                onDeleteItem={handleEnglishDelete}
                onOpenSidebar={() => setSidebarOpen(true)}
              />
            ) : (
              <EnglishHome
                items={englishItems}
                userItems={englishUserItems}
                records={englishRecords}
                prefs={englishPrefs}
                pack={currentPack}
                loading={englishPackLoading}
                dueCount={englishDueCount}
                weakCount={englishWeakCount}
                onStart={(mode, scope) => void startEnglishSession(mode, scope)}
                onStartItems={startEnglishWithItems}
                onKindChange={handleKindChange}
                onSizeChange={handleSizeChange}
                onOpenLibrary={() => setEnglishView('library')}
                onOpenImport={() => setEnglishImportOpen(true)}
                onOpenSidebar={() => setSidebarOpen(true)}
              />
            )
          ) : homeMode ? (
            <HomeView
              recentNotes={recentNotes}
              courseTitleById={courseTitleById}
              courses={courses}
              notes={notes}
              concepts={concepts}
              relations={relations}
              mistakeCount={mistakes.length}
              mistakeReviewCount={mistakeReviewCount}
              recentNoteVisit={recentNoteVisit}
              recentConceptVisit={recentConceptVisit}
              recentEnglishVisit={recentEnglishVisit}
              favoriteCount={favoriteCount}
              onResumeNote={() => {
                if (!recentNoteVisit) return
                const note = notes.find((item) => item.id === recentNoteVisit.targetId)
                if (!note) {
                  showToast('这篇笔记已删除，可以从最近册页重新开始')
                  return
                }
                openNote(note)
              }}
              onResumeConcept={() => {
                if (!recentConceptVisit) return
                openKnowledgeWeave(
                  recentConceptVisit.subId ?? null,
                  recentConceptVisit.targetId,
                )
              }}
              onResumeEnglish={() => void handleResumeEnglish()}
              onOpenFavorites={openFavorites}
              onOpenFootprint={openFootprint}
              onOpenAbout={openAbout}
              onQuickNote={() => void handleQuickNote()}
              onOpenImport={() => setImportOpen(true)}
              onOpenNote={openNote}
              onOpenSidebar={() => setSidebarOpen(true)}
              onOpenKnowledgeMap={() => openKnowledgeWeave(null)}
              onOpenMistakes={() => setMistakeBookOpen(true)}
              onOpenCourseWeave={(courseId) => openKnowledgeWeave(courseId)}
              onSelectConcept={(conceptId, courseId) =>
                openKnowledgeWeave(courseId, conceptId)
              }
              onOpenSearch={() => openQuickSearch()}
            />
          ) : activeNote && activeCourse ? (
            <NoteEditor
              note={activeNote}
              courseTitle={activeCourse.title}
              courses={courses}
              onAssignCourse={handleAssignNoteCourse}
              onCreateCourseCategory={handleCreateCourseCategory}
              onOpenSidebar={() => setSidebarOpen(true)}
              conceptCount={concepts.length}
              concepts={concepts}
              notes={notes}
              dismissedTargets={dismissedTargets}
              onCreateConcept={handleStartCreateConcept}
              onOpenConcept={handleOpenConceptById}
              onOpenConcepts={handleOpenConceptList}
              onOpenKnowledgeMap={() => openKnowledgeWeave(activeCourse.id)}
              onJumpToNote={handleJumpToNote}
              onIgnoreConnection={handleIgnoreConnection}
              jumpRequest={jumpRequest}
              onOpenNote={openNoteById}
              onOpenSearch={openQuickSearch}
              onOpenKnowledgeSearch={handleOpenKnowledgeSearch}
              onCollectMistake={(text) =>
                openMistakeCapture({
                  text,
                  noteId: activeNote.id,
                  noteTitle: activeNote.title,
                  courseId: activeCourse.id,
                })
              }
              mapOpen={knowledgeMapOpen}
              isFavoriteNote={Boolean(
                activeNote && favoriteKeys.has(favoriteKey('note', activeNote.id)),
              )}
              onToggleNoteFavorite={() => {
                if (!activeNote) return
                void handleToggleFavorite({
                  type: 'note',
                  targetId: activeNote.id,
                  label: activeNote.title.trim() || UNTITLED_NOTE,
                  sub: activeCourse?.title,
                })
              }}
              onFocusChange={setReadingFocus}
            />
          ) : (
            <EmptyEditor
              hasCourses={courses.length > 0}
              canCreateNote={Boolean(activeCourse)}
              onCreateNote={() => void handleCreateNote()}
              onOpenSidebar={() => setSidebarOpen(true)}
            />
          )}
          </Suspense>
        </div>
      </main>

      {/* 对话框首次打开后才加载并保持挂载：既避免首屏请求，又保留关闭前的草稿/状态 */}
      {importMounted && (
        <Suspense fallback={null}>
          <ImportDialog
            open={importOpen}
            onClose={() => setImportOpen(false)}
            onImport={handleImportMarkdown}
          />
        </Suspense>
      )}

      {englishImportMounted && (
        <Suspense fallback={null}>
          <EnglishImportDialog
            open={englishImportOpen}
            items={englishItems}
            onClose={() => setEnglishImportOpen(false)}
            onImported={(count) =>
              showToast(
                count > 0
                  ? `已导入 ${count} 条自定义内容`
                  : '没有新增内容，可能均为重复词条',
              )
            }
          />
        </Suspense>
      )}

      {backupMounted && (
        <Suspense fallback={null}>
          <BackupDialog
            open={backupOpen}
            courses={courses}
            onClose={() => setBackupOpen(false)}
            onDone={showToast}
            onOpenNote={openNoteById}
          />
        </Suspense>
      )}

      <ConfirmDialog
        open={pendingDelete?.kind === 'course'}
        title={
          pendingDelete?.kind === 'course'
            ? `删除课程「${pendingDelete.course.title}」？`
            : ''
        }
        description={
          pendingDelete?.kind === 'course'
            ? pendingCourseNoteCount > 0
              ? `这门课程下的 ${pendingCourseNoteCount} 篇笔记也会一并删除，操作无法撤销。`
              : '这门课程会被删除，操作无法撤销。'
            : ''
        }
        confirmLabel="删除课程"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      <ConfirmDialog
        open={pendingDelete?.kind === 'note'}
        title={
          pendingDelete?.kind === 'note'
            ? `删除笔记「${pendingDelete.note.title.trim() || UNTITLED_NOTE}」？`
            : ''
        }
        description="笔记标题与正文都会被删除，操作无法撤销。"
        confirmLabel="删除笔记"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void handleConfirmDelete()}
      />

      {conceptPanel && (
        <ConceptPanel
          key={
            conceptPanel.mode === 'detail'
              ? `detail-${conceptPanel.conceptId}`
              : 'list'
          }
          view={conceptPanel}
          activeNote={activeNote}
          onClose={() => setConceptPanel(null)}
          onOpenConcept={(conceptId) =>
            setConceptPanel({ mode: 'detail', conceptId })
          }
          onBackToList={() => setConceptPanel({ mode: 'list' })}
          onJumpToNote={handleJumpToNote}
          onCreateConcept={(name) => void handleSetConcept(name)}
        />
      )}

      {conceptPopoverId && (
        <ConceptPopover
          conceptId={conceptPopoverId}
          activeNoteId={activeNote?.id ?? null}
          onClose={() => setConceptPopoverId(null)}
          onOpenFull={(conceptId) => {
            setConceptPopoverId(null)
            setConceptPanel({ mode: 'detail', conceptId })
          }}
          onJumpToNote={handleJumpToNote}
        />
      )}

      {quickSearchOpen && (
        <QuickSearch
          open={quickSearchOpen}
          initialQuery={quickSearchQuery}
          notes={notes}
          courses={courses}
          concepts={concepts}
          mistakes={mistakes}
          onClose={() => setQuickSearchOpen(false)}
          onOpenNote={(noteId, courseId) => openNoteById(noteId, courseId)}
          onOpenCourse={handleSelectCourse}
          onOpenConcept={(conceptId, courseId) => {
            setQuickSearchOpen(false)
            openKnowledgeWeave(courseId, conceptId)
          }}
          onOpenMistake={(mistakeId) => {
            setQuickSearchOpen(false)
            setMistakeBookOpen(true)
            openMistakeDetail(mistakeId, [mistakeId], null, 'search')
          }}
          onOpenPublicConcept={(nodeId, courseId) => {
            setQuickSearchOpen(false)
            openKnowledgeWeave(courseId, nodeId)
          }}
        />
      )}

      {knowledgeMapOpen && (
        <Suspense fallback={null}>
        <KnowledgeMap
          concepts={concepts}
          relations={relations}
          notes={notes}
          courses={courses}
          mistakes={mistakes}
          activeNoteId={activeNote?.id ?? null}
          initialCourseId={knowledgeCourseId}
          initialConceptId={knowledgeConceptId}
          returnTo={knowledgeReturnTo}
          onClose={() => {
            closeKnowledgeWeave()
            const ret = mistakeReturn
            if (ret) {
              setMistakeReturn(null)
              // 返回错题时保证错题本在背后打开，返回入口始终有落点
              setMistakeBookOpen(true)
              setMistakeDetail({
                id: ret.id,
                queue: ret.queue,
                knowledge: ret.knowledge,
                origin: 'book',
              })
            }
          }}
          onOpenConcept={(conceptId) => {
            closeKnowledgeWeave()
            setMistakeReturn(null)
            handleOpenConceptById(conceptId)
          }}
          onOpenNote={(noteId, courseId) => {
            closeKnowledgeWeave()
            setMistakeReturn(null)
            openNoteById(noteId, courseId)
          }}
          onOpenMistake={(mistakeId, queueIds) => {
            setMistakeReturn(null)
            openMistakeDetail(mistakeId, queueIds, null, 'knowledge')
          }}
          favoriteKeys={favoriteKeys}
          onToggleFavorite={(input) => void handleToggleFavorite(input)}
          onVisitConcept={handleVisitAtlasConcept}
        />
        </Suspense>
      )}

      {favoritesOpen && (
        <Suspense fallback={null}>
        <FavoritesPanel
          favorites={favorites}
          invalidKeys={invalidFavoriteKeys}
          onClose={() => setFavoritesOpen(false)}
          onOpenFavorite={(favorite, mode) => void handleOpenFavorite(favorite, mode)}
          onRemoveFavorite={(key) => void handleRemoveFavorite(key)}
          onExplore={() => {
            setFavoritesOpen(false)
            openKnowledgeWeave(null)
          }}
        />
        </Suspense>
      )}

      {footprintOpen && (
        <Suspense fallback={null}>
        <FootprintView
          notes={notes}
          concepts={concepts}
          mistakes={mistakes}
          englishRecords={englishRecords}
          events={learningEvents}
          resolveEntry={resolveFootprintEntry}
          onOpenEntry={handleOpenFootprintEntry}
          onClose={() => setFootprintOpen(false)}
        />
        </Suspense>
      )}

      {aboutOpen && (
        <Suspense fallback={null}>
          <AboutView onClose={() => setAboutOpen(false)} />
        </Suspense>
      )}

      {mistakeBookOpen && (
        <Suspense fallback={null}>
        <MistakeBook
          mistakes={mistakes}
          courses={courses}
          notes={notes}
          returnLabel={homeMode ? '返回首页' : '返回笔记'}
          onClose={() => setMistakeBookOpen(false)}
          onCapture={() =>
            openMistakeCapture({ courseId: activeCourseId ?? undefined })
          }
          onOpenDetail={(mistakeId, queue) =>
            openMistakeDetail(
              mistakeId,
              queue.map((item) => item.id),
              null,
              'book',
            )
          }
        />
        </Suspense>
      )}

      {mistakeDetail && detailMistake && (
        <Suspense fallback={null}>
        <MistakeDetail
          mistake={detailMistake}
          queue={detailQueue}
          courses={courses}
          notes={notes}
          concepts={concepts}
          backLabel={
            mistakeDetail.origin === 'knowledge'
              ? '返回知识图鉴'
              : mistakeDetail.origin === 'book'
                ? '返回错题本'
                : '返回'
          }
          initialKnowledge={mistakeDetail.knowledge ?? undefined}
          onBack={() => setMistakeDetail(null)}
          onOpenNote={handleOpenNoteFromMistake}
          onOpenKnowledgeMap={openKnowledgeFromMistake}
          onStatusChange={(id, status) => void handleMistakeStatusChange(id, status)}
          onDelete={(id) => void handleMistakeDelete(id)}
          onNavigate={(id) =>
            setMistakeDetail((current) =>
              current ? { ...current, id, knowledge: null } : current,
            )
          }
          onRemoveKnowledge={(id, key) =>
            void handleMistakeRemoveKnowledge(id, key)
          }
          onAddKnowledge={(id, ref) => void handleMistakeAddKnowledge(id, ref)}
          onUpdateMistake={(id, patch) => void handleMistakeUpdate(id, patch)}
        />
        </Suspense>
      )}

      <MistakeCapture
        open={mistakeCaptureOpen}
        seed={mistakeSeed}
        courses={courses}
        concepts={concepts}
        onClose={() => {
          setMistakeCaptureOpen(false)
          setMistakeSeed(null)
        }}
        onSaved={handleMistakeSaved}
      />

      {toast && (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-none fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 animate-rise items-center gap-2 border-2 border-paper/20 bg-ink px-4 py-2 text-[12px] text-paper shadow-float"
        >
          <span className="h-2 w-2 bg-yellow" />
          {toast.message}
        </div>
      )}
    </div>
  )
}

/** 页面 chunk 首次加载时的占位，保持版面稳定，不引入新的视觉元素 */
function ViewLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-8 py-16 text-center">
      <span className="label-index">知序 ATLAS</span>
      <p className="text-[13px] text-ink-muted">正在载入…</p>
      <div className="h-1 w-16 bg-klein" />
    </div>
  )
}

interface EmptyEditorProps {
  hasCourses: boolean
  canCreateNote: boolean
  onCreateNote: () => void
  onOpenSidebar: () => void
}

function EmptyEditor({
  hasCourses,
  canCreateNote,
  onCreateNote,
  onOpenSidebar,
}: EmptyEditorProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b-2 border-ink px-4 md:hidden">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="打开课程与笔记列表"
          className="-ml-1 border border-ink/20 p-1.5 text-ink-soft transition-colors hover:bg-yellow"
        >
          <IconMenu size={18} />
        </button>
        <img src={brandMark} alt="" className="h-6 w-6 shrink-0 object-contain" />
        <span className="text-[12.5px] font-semibold text-ink-soft">知序 ATLAS</span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-8 pb-16 text-center">
        <span className="label-index">知序 ATLAS · 空白页</span>
        <div className="mt-4 flex h-12 w-12 items-center justify-center border-2 border-ink bg-yellow text-ink">
          <IconNotebook size={22} />
        </div>
        <p className="editorial-title mt-4 text-[24px] text-ink">
          {hasCourses ? '选择或新建一篇笔记' : '从一门课程开始'}
        </p>
        <p className="mt-2 max-w-[320px] text-[12.5px] leading-relaxed text-ink-muted">
          {hasCourses
            ? '笔记按课程自动归档，标题和正文都可以搜索。'
            : '在左侧课程列表点击 + 创建课程，就会自动打开一篇新笔记。'}
        </p>
        <div className="mt-5 h-1 w-16 bg-klein" />
        {canCreateNote ? (
          <button
            type="button"
            onClick={onCreateNote}
            className="mt-5 bg-ink px-4 py-2 text-[13px] font-medium text-paper transition-colors hover:bg-klein"
          >
            新建笔记
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenSidebar}
            className="mt-5 rounded-none border-2 border-ink/25 bg-surface px-4 py-2 text-[13px] text-ink-soft transition-colors hover:border-ink hover:bg-yellow/40 hover:text-ink md:hidden"
          >
            打开课程列表
          </button>
        )}
      </div>
    </div>
  )
}
