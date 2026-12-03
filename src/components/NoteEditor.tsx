import { EditorContent, useEditor, type JSONContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { db } from '../db/db'
import type { Concept, Course, Note } from '../types/models'
import { emptyDoc, isoDateFromTimestamp, UNTITLED_NOTE } from '../lib/content'
import { findTextRange } from '../lib/concepts'
import {
  findConceptCandidates,
  type ConceptCandidate,
} from '../lib/conceptCandidates'
import {
  findNoteConnections,
  matchConceptsInText,
  type NoteConnection,
} from '../lib/discovery'
import { cn } from '../lib/utils'
import {
  addConflictSnapshot,
  clearDraft,
  isSnapshotPreserved,
  readConflictSnapshots,
  readDraft,
  writeDraft,
  type ConflictSnapshot,
  type NoteDraft,
  type SnapshotSaveResult,
} from '../lib/drafts'
import {
  forceSaveNote,
  noteRevision,
  saveNoteIfUnchanged,
} from '../lib/notesRepo'
import { copyText } from '../lib/clipboard'
import { findGlossaryEntry, searchGlossary, type GlossaryEntry } from '../lib/glossary'
import { matchPlate } from '../lib/knowledgePlates'
import { BubbleToolbar } from './BubbleToolbar'
import { ConceptSpotlight, type RecognizedConcept } from './ConceptSpotlight'
import { DiscoveryPanel } from './DiscoveryPanel'
import { FormulaNode } from './FormulaNode'
import { FormulaPicker } from './FormulaPicker'
import { GlossaryCard, type GlossaryCardData } from './GlossaryCard'
import { SlashMenu, type SlashMenuItem } from './SlashMenu'
import { RawSourceDialog } from './RawSourceDialog'
import { NoteSnapshotsDialog } from './NoteSnapshotsDialog'
import {
  CONCEPT_HIGHLIGHT_REFRESH,
  createConceptHighlight,
  type ConceptRef,
} from './conceptHighlight'
import { IconConcept, IconFocus, IconFormula, IconGraph, IconMenu, IconRedo, IconSearch, IconStar, IconStarFilled, IconUndo } from './icons'

export interface JumpRequest {
  noteId: string
  text: string
  nonce: number
}

/** 斜杠快捷菜单的当前上下文：替换范围与屏幕位置 */
interface SlashState {
  from: number
  to: number
  query: string
  left: number
  top: number
}

type AtlasEditor = NonNullable<ReturnType<typeof useEditor>>

interface NoteEditorProps {
  note: Note
  courseTitle: string
  onOpenSidebar: () => void
  conceptCount: number
  concepts: Concept[]
  notes: Note[]
  dismissedTargets: Set<string>
  onCreateConcept: (text: string) => void
  onOpenConcept: (conceptId: string) => void
  onOpenConcepts: () => void
  onOpenKnowledgeMap: () => void
  onJumpToNote: (noteId: string, conceptName: string) => void
  onIgnoreConnection: (noteId: string) => void
  jumpRequest: JumpRequest | null
  onOpenNote?: (noteId: string, courseId: string) => void
  /** 选中文字一键收录为错题，由 App 打开统一收录界面 */
  onCollectMistake: (text: string) => void
  /** 统一快捷搜索（Ctrl+K），由 App 提供 */
  onOpenSearch: (initialQuery?: string) => void
  /** 从斜杠菜单直达知识图鉴，尽量携带概念关键词 */
  onOpenKnowledgeSearch?: (query: string) => void
  /** 知识图鉴覆盖在编辑器上方时，暂停正文浮动工具条，避免遮挡图版 */
  mapOpen?: boolean
  /** 当前笔记是否已收藏 */
  isFavoriteNote: boolean
  onToggleNoteFavorite: () => void
  /** 专注阅读会隐藏全局侧边栏，退出时恢复 */
  onFocusChange?: (focus: boolean) => void
  /** 全部课程即学科分类，供“学科”下拉选择 */
  courses: Course[]
  /** 把当前笔记归入某门课程（分类） */
  onAssignCourse: (courseId: string) => void
  /** 新建课程分类，返回新课程 id；重名或失败返回 null */
  onCreateCourseCategory: (title: string) => Promise<string | null>
}

/**
 * 统一的保存状态
 * - idle：没有未保存修改
 * - saving：数据库事务进行中
 * - saved：正式数据库事务提交成功（唯一可宣称「已保存」的状态）
 * - draft：数据库未成功，但草稿已写入并读回校验
 * - conflict：数据库存在较新版本，当前内容未被覆盖
 * - unsaved：数据库与草稿都没有确认成功，内容只存在于当前页面
 */
type SaveStatus = 'idle' | 'saving' | 'saved' | 'draft' | 'unsaved' | 'conflict'

interface PendingSave {
  noteId: string
  courseId: string
  title: string
  subject: string
  noteDate: string
  content: JSONContent
  text: string
  savedAt: number
  /** 这次写入基于的版本号与时间，切换笔记后仍能保持正确的基线 */
  baseRevision: number
  baseUpdatedAt: number
}

interface ConflictState {
  remote: Note
  local: {
    title: string
    content: JSONContent
    text: string
    savedAt: number
  }
  /** 两侧冲突副本的真实写入结果，用于如实提示「已保留 / 未能保存」 */
  snapshot: {
    local: SnapshotSaveResult
    remote: SnapshotSaveResult
  }
}

/** 停止输入后再计算跨笔记联系，避免阻塞正文 */
const DISCOVERY_DELAY = 600

/** 停止输入后写入 IndexedDB 的延迟；这段时间内由 localStorage 草稿兜底 */
const SAVE_DELAY = 600

function snapshotId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function NoteEditor({
  note,
  courseTitle,
  onOpenSidebar,
  conceptCount,
  concepts,
  notes,
  dismissedTargets,
  onCreateConcept,
  onOpenConcept,
  onOpenConcepts,
  onOpenKnowledgeMap,
  onJumpToNote,
  onIgnoreConnection,
  jumpRequest,
  onOpenNote,
  onCollectMistake,
  onOpenSearch,
  onOpenKnowledgeSearch,
  mapOpen,
  isFavoriteNote,
  onToggleNoteFavorite,
  onFocusChange,
  courses,
  onAssignCourse,
  onCreateCourseCategory,
}: NoteEditorProps) {
  const titleRef = useRef<HTMLInputElement>(null)
  const loadedIdRef = useRef<string | null>(null)
  /** 已载入内容的编辑器实例；TipTap 在首帧可能销毁并重建实例，需据此重新载入 */
  const loadedEditorRef = useRef<AtlasEditor | null>(null)
  const handledJumpRef = useRef<number | null>(null)

  /** 概念标记读取最新概念列表；点击标记的回调也通过 ref 避免编辑器闭包过期 */
  const conceptRefs = useRef<ConceptRef[]>([])
  const openConceptRef = useRef(onOpenConcept)

  const [title, setTitle] = useState(note.title)
  const [subject, setSubject] = useState(note.subject ?? '')
  const [noteDate, setNoteDate] = useState(
    note.noteDate ?? isoDateFromTimestamp(note.createdAt),
  )
  const [subjectMenuPhase, setSubjectMenuPhase] = useState<
    'closed' | 'open' | 'closing'
  >('closed')
  const [subjectMenuOrigin, setSubjectMenuOrigin] = useState('50% 0px')
  const [justCreatedSubjectId, setJustCreatedSubjectId] = useState<string | null>(
    null,
  )
  const [subjectIndicator, setSubjectIndicator] = useState<{
    top: number
    height: number
  } | null>(null)
  const [newSubjectName, setNewSubjectName] = useState('')
  const subjectMenuRef = useRef<HTMLDivElement>(null)
  const subjectTriggerRef = useRef<HTMLButtonElement>(null)
  const subjectListRef = useRef<HTMLDivElement>(null)
  const subjectItemRefs = useRef(new Map<string, HTMLButtonElement>())
  const subjectMenuTimer = useRef<number | null>(null)
  const subjectRevealTimer = useRef<number | null>(null)
  const subjectMenuOpen = subjectMenuPhase === 'open'
  const [charCount, setCharCount] = useState(
    note.text.replace(/\s+/g, '').length,
  )
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [connections, setConnections] = useState<NoteConnection[]>([])
  const [recognizedConcepts, setRecognizedConcepts] = useState<
    RecognizedConcept[]
  >([])
  const [conceptCandidates, setConceptCandidates] = useState<ConceptCandidate[]>(
    [],
  )
  const [spotlightOpen, setSpotlightOpen] = useState(true)
  const [spotlightReady, setSpotlightReady] = useState(false)
  /** 专注阅读：隐藏工具栏、概念侧栏与全局侧边栏 */
  const [focusMode, setFocusMode] = useState(false)

  // 学科下拉：点击外部或 Esc 关闭；关闭动画结束后再卸载
  useEffect(() => {
    if (subjectMenuPhase !== 'open') return
    const handlePointerDown = (event: MouseEvent) => {
      if (!subjectMenuRef.current?.contains(event.target as Node)) {
        closeSubjectMenu()
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSubjectMenu()
    }
    window.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [subjectMenuPhase])

  // 清理弹窗相关定时器
  useEffect(() => {
    return () => {
      if (subjectMenuTimer.current) window.clearTimeout(subjectMenuTimer.current)
      if (subjectRevealTimer.current) {
        window.clearTimeout(subjectRevealTimer.current)
      }
    }
  }, [])

  // 选中背景：测量当前课程条目位置，共享布局滑动
  useLayoutEffect(() => {
    if (subjectMenuPhase === 'closed') return
    const list = subjectListRef.current
    const selected = subjectItemRefs.current.get(note.courseId)
    if (!list || !selected) {
      setSubjectIndicator(null)
      return
    }
    // 用布局位置而非 rect，避免入场缩放/位移动画导致测量偏移
    setSubjectIndicator({
      top: (selected.parentElement?.offsetTop ?? 0) + selected.offsetTop,
      height: selected.offsetHeight,
    })
  }, [subjectMenuPhase, note.courseId, courses, justCreatedSubjectId])
  const dismissedSpotlightRef = useRef<Set<string>>(new Set())
  const discoveryTimer = useRef<number | null>(null)
  const discoveryNoteRef = useRef<string | null>(null)

  const [draftPrompt, setDraftPrompt] = useState<NoteDraft | null>(null)
  const [rawOpen, setRawOpen] = useState(false)
  /** 当前展开的自动识别术语知识卡片 */
  const [glossaryEntry, setGlossaryEntry] = useState<GlossaryEntry | null>(null)
  /** 术语在屏幕上的位置：卡片就近展开，而不是固定角落 */
  const [glossaryAnchor, setGlossaryAnchor] = useState<{
    left: number
    bottom: number
  } | null>(null)
  /** 斜杠快捷菜单：仅在 / 开头的段首片段中出现 */
  const [slash, setSlash] = useState<SlashState | null>(null)
  const [slashIndex, setSlashIndex] = useState(0)
  const slashRef = useRef<SlashState | null>(null)
  const slashItemsRef = useRef<SlashMenuItem[]>([])
  const slashIndexRef = useRef(0)
  const [formulaOpen, setFormulaOpen] = useState(false)
  const [formulaConcept, setFormulaConcept] = useState<{
    key: string
    name: string
  } | null>(null)

  /** 一次性的操作反馈（已复制 / 已核对） */
  const [saveNotice, setSaveNotice] = useState<string | null>(null)
  const noticeTimer = useRef<number | null>(null)
  /** 未解决的并发冲突；存在时停止自动保存，等待用户选择 */
  const [conflict, setConflict] = useState<ConflictState | null>(null)
  const conflictRef = useRef<ConflictState | null>(null)
  /** 冲突期间继续编辑时，保留最新本地内容用于「保留我的修改」 */
  const conflictLocalRef = useRef<ConflictState['local'] | null>(null)
  const [snapshotsOpen, setSnapshotsOpen] = useState(false)
  const [snapshots, setSnapshots] = useState<ConflictSnapshot[]>([])
  /** 查看数据库较新版本的内容；不依赖副本是否写入成功 */
  const [remotePeekOpen, setRemotePeekOpen] = useState(false)
  /** 最近一次草稿写入失败的原因提示 */
  const [draftNotice, setDraftNotice] = useState<string | null>(null)

  /** 标题与正文合并为一次待写入，避免两个计时器交叉导致状态不一致 */
  const pendingSave = useRef<PendingSave | null>(null)
  const saveTimer = useRef<number | null>(null)
  /** 当前正文对应的已保存版本号；保存前用它做乐观并发校验 */
  const baseRevisionRef = useRef(noteRevision(note))
  /** 草稿记录用于兼容旧数据，展示用途，不作为唯一冲突依据 */
  const baseUpdatedAtRef = useRef(note.updatedAt)
  /** 编辑器闭包里的 title 可能过期，草稿与保存统一读这个 ref */
  const titleValueRef = useRef(note.title)
  const subjectValueRef = useRef(note.subject ?? '')
  const noteDateValueRef = useRef(note.noteDate ?? isoDateFromTimestamp(note.createdAt))
  const courseIdRef = useRef(note.courseId)
  /** 最近一次 localStorage 草稿写入是否成功 */
  const lastDraftOkRef = useRef(true)
  /** 同一时间只允许一个保存事务，避免旧版本覆盖新版本 */
  const inFlightRef = useRef(false)
  const rerunRef = useRef(false)
  const flushRef = useRef<() => Promise<void>>(async () => {})

  function showNotice(message: string) {
    setSaveNotice(message)
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
    noticeTimer.current = window.setTimeout(() => setSaveNotice(null), 3200)
  }

  function draftOf(pending: PendingSave): NoteDraft {
    return {
      noteId: pending.noteId,
      title: pending.title,
      subject: pending.subject,
      noteDate: pending.noteDate,
      content: pending.content,
      text: pending.text,
      baseRevision: pending.baseRevision,
      baseUpdatedAt: pending.baseUpdatedAt,
      savedAt: pending.savedAt,
    }
  }

  /**
   * 保存一份冲突副本，并返回真实写入结果。
   * 调用方必须依据返回值决定能否宣称「已保留」。
   */
  function recordSnapshot(
    noteId: string,
    courseId: string,
    side: 'local' | 'remote',
    data: {
      title: string
      content: JSONContent
      text: string
      rawMarkdown?: string
    },
    revision: number,
  ): SnapshotSaveResult {
    return addConflictSnapshot({
      id: snapshotId(),
      noteId,
      courseId,
      title: data.title || UNTITLED_NOTE,
      content: data.content,
      text: data.text,
      ...(data.rawMarkdown ? { rawMarkdown: data.rawMarkdown } : {}),
      side,
      revision,
      savedAt: Date.now(),
    })
  }

  /** 冲突副本未写入时的统一提示语 */
  function snapshotFailureText(result: SnapshotSaveResult): string {
    return result.status === 'limit'
      ? '保留版本已达上限，旧副本不会被自动删除'
      : '浏览器本地存储写入失败'
  }

  /** 把待写入内容落到 IndexedDB，并只在事务真实提交后才显示「已保存」 */
  const flush = useCallback(async (): Promise<void> => {
    if (saveTimer.current !== null) {
      window.clearTimeout(saveTimer.current)
      saveTimer.current = null
    }
    if (inFlightRef.current) {
      rerunRef.current = true
      return
    }
    if (conflictRef.current) return
    const pending = pendingSave.current
    if (!pending) return
    pendingSave.current = null

    const baseRevision = pending.baseRevision
    inFlightRef.current = true
    /** 等待事务期间可能切换笔记，落库后必须重新确认仍在编辑同一篇 */
    const stillEditing = () => loadedIdRef.current === pending.noteId
    if (stillEditing() && lastDraftOkRef.current) setStatus('saving')

    try {
      const result = await saveNoteIfUnchanged(
        {
          noteId: pending.noteId,
          title: pending.title.trim() || UNTITLED_NOTE,
          subject: pending.subject,
          noteDate: pending.noteDate,
          content: pending.content,
          text: pending.text,
        },
        baseRevision,
      )

      if (result.status === 'saved') {
        if (stillEditing()) {
          baseRevisionRef.current = result.revision
          baseUpdatedAtRef.current = result.updatedAt
        } else {
          return
        }

        // flush 开始时把 ref 置空，TS 控制流会把这里收窄成 never；
        // 等待写入期间 onUpdate 可能已重新写入 pendingSave，需要按真实类型读取
        const leftover = pendingSave.current as PendingSave | null
        if (leftover) {
          // 等待写入期间又有新输入：待写入与草稿都必须改挂到刚提交的版本上。
          // 否则下一次 flush 会拿旧基线去比对，把本标签页自己的写入误判为外部冲突。
          pendingSave.current = {
            noteId: leftover.noteId,
            courseId: leftover.courseId,
            title: leftover.title,
            subject: leftover.subject,
            noteDate: leftover.noteDate,
            content: leftover.content,
            text: leftover.text,
            savedAt: leftover.savedAt,
            baseRevision: result.revision,
            baseUpdatedAt: result.updatedAt,
          }
          lastDraftOkRef.current = writeDraft({
            ...draftOf(leftover),
            baseRevision: result.revision,
            baseUpdatedAt: result.updatedAt,
          })
          setStatus(lastDraftOkRef.current ? 'saving' : 'unsaved')
        } else {
          setStatus('saved')
          setDraftNotice(null)
          const draft = readDraft(pending.noteId)
          if (draft && draft.savedAt <= pending.savedAt) {
            clearDraft(pending.noteId)
          }
        }
        return
      }

      if (result.status === 'conflict') {
        const remote = result.current
        const local: ConflictState['local'] = {
          title: pending.title,
          content: pending.content,
          text: pending.text,
          savedAt: pending.savedAt,
        }
        // 两侧副本分别写入、分别校验，不能用「调用了写入」代替「确实保留」
        const localSnapshot = recordSnapshot(
          pending.noteId,
          pending.courseId,
          'local',
          local,
          baseRevision,
        )
        const remoteSnapshot = recordSnapshot(
          pending.noteId,
          pending.courseId,
          'remote',
          {
            title: remote.title,
            content: remote.content,
            text: remote.text,
            rawMarkdown: remote.rawMarkdown,
          },
          noteRevision(remote),
        )
        conflictRef.current = { remote, local, snapshot: { local: localSnapshot, remote: remoteSnapshot } }
        conflictLocalRef.current = local
        if (stillEditing()) {
          setConflict(conflictRef.current)
          setStatus('conflict')
          setDraftNotice(null)
        }
        return
      }

      // 笔记已被删除：保留本地内容，提示用户自行处理
      lastDraftOkRef.current = writeDraft(draftOf(pending))
      pendingSave.current = pendingSave.current ?? pending
      if (stillEditing()) {
        if (!lastDraftOkRef.current) {
          setDraftNotice('草稿写入失败，内容只存在于当前页面')
        }
        setStatus(lastDraftOkRef.current ? 'draft' : 'unsaved')
      }
    } catch (error) {
      console.warn('自动保存失败，技术详情：', error)
      lastDraftOkRef.current = writeDraft(draftOf(pending))
      pendingSave.current = pendingSave.current ?? pending
      if (stillEditing()) {
        if (!lastDraftOkRef.current) {
          setDraftNotice('草稿写入失败，内容只存在于当前页面')
        }
        setStatus(lastDraftOkRef.current ? 'draft' : 'unsaved')
      }
    } finally {
      inFlightRef.current = false
      if (rerunRef.current) {
        rerunRef.current = false
        if (!conflictRef.current && pendingSave.current) {
          saveTimer.current = window.setTimeout(() => {
            void flushRef.current()
          }, 0)
        }
      }
    }
  }, [])

  flushRef.current = flush

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({ placeholder: '从这里开始记录这节课……' }),
      createConceptHighlight(() => conceptRefs.current),
      FormulaNode,
    ],
    content: '',
    autofocus: false,
    editorProps: {
      attributes: {
        class: 'tiptap',
        spellcheck: 'false',
      },
      handleClick: (_view, _pos, event) => {
        const target = event.target as HTMLElement | null
        const hit = target?.closest('[data-concept-id]') as HTMLElement | null
        const conceptId = hit?.getAttribute('data-concept-id')
        if (conceptId) {
          openConceptRef.current(conceptId)
          return false
        }
        const term = target?.closest('[data-glossary-key]') as HTMLElement | null
        const glossaryKey = term?.getAttribute('data-glossary-key')
        if (glossaryKey) {
          const entry = findGlossaryEntry(glossaryKey)
          if (entry) {
            const rect = term?.getBoundingClientRect()
            setGlossaryAnchor(
              rect ? { left: rect.left, bottom: rect.bottom } : null,
            )
            setGlossaryEntry(entry)
          }
        }
        return false
      },
      handleKeyDown: (_view, event) => {
        if (!slashRef.current || event.isComposing) return false
        if (event.key === 'Escape') {
          event.preventDefault()
          closeSlash()
          return true
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault()
          const count = slashItemsRef.current.length
          if (count === 0) return true
          setSlashIndex((current) =>
            (current + (event.key === 'ArrowDown' ? 1 : count - 1)) % count,
          )
          return true
        }
        if (event.key === 'Enter') {
          event.preventDefault()
          const item = slashItemsRef.current[slashIndexRef.current]
          if (item) runSlashItem(item)
          return true
        }
        return false
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      syncSlash(currentEditor)
      const noteId = loadedIdRef.current
      if (!noteId) return
      const text = currentEditor.getText()
      const content = currentEditor.getJSON()
      const savedAt = Date.now()

      setCharCount(text.replace(/\s+/g, '').length)
      setDraftPrompt(null)
      const draft: NoteDraft = {
        noteId,
        title: titleValueRef.current,
        subject: subjectValueRef.current,
        noteDate: noteDateValueRef.current,
        content,
        text,
        baseRevision: baseRevisionRef.current,
        baseUpdatedAt: baseUpdatedAtRef.current,
        savedAt,
      }
      // 同步写入草稿：即使紧接着刷新/关闭，也能在重开后恢复这段输入
      lastDraftOkRef.current = writeDraft(draft)
      if (!lastDraftOkRef.current) {
        // 草稿写入失败必须立即警告，不能等到数据库事务结束后才提示
        setDraftNotice('草稿写入失败，内容只存在于当前页面')
      }

      if (conflictRef.current) {
        // 冲突未解决前不自动保存，只更新本地内容与草稿
        conflictLocalRef.current = {
          title: titleValueRef.current,
          content,
          text,
          savedAt,
        }
        setStatus('conflict')
        return
      }

      pendingSave.current = {
        noteId,
        courseId: courseIdRef.current,
        title: titleValueRef.current,
        subject: subjectValueRef.current,
        noteDate: noteDateValueRef.current,
        content,
        text,
        savedAt,
        baseRevision: baseRevisionRef.current,
        baseUpdatedAt: baseUpdatedAtRef.current,
      }
      setStatus(lastDraftOkRef.current ? 'saving' : 'unsaved')
      if (saveTimer.current !== null) window.clearTimeout(saveTimer.current)
      saveTimer.current = window.setTimeout(() => {
        void flush()
      }, SAVE_DELAY)
    },
  })

  // 切换笔记时载入内容；先同步写草稿，再异步落库，保证切换不丢字
  // 使用 layout effect：在浏览器绘制前完成切换，避免刚切换时的输入落到上一篇笔记
  useLayoutEffect(() => {
    if (!editor || editor.isDestroyed) return
    if (
      loadedIdRef.current === note.id &&
      loadedEditorRef.current === editor
    ) {
      return
    }

    void flush()

    loadedIdRef.current = note.id
    loadedEditorRef.current = editor
    pendingSave.current = null
    setDraftPrompt(null)
    setDraftNotice(null)
    setSaveNotice(null)
    setRemotePeekOpen(false)
    setGlossaryEntry(null)
    setFormulaOpen(false)
    setFormulaConcept(null)
    conflictRef.current = null
    conflictLocalRef.current = null
    setConflict(null)
    setStatus('idle')
    baseRevisionRef.current = noteRevision(note)
    baseUpdatedAtRef.current = note.updatedAt
    titleValueRef.current = note.title
    subjectValueRef.current = note.subject ?? ''
    noteDateValueRef.current = note.noteDate ?? isoDateFromTimestamp(note.createdAt)
    courseIdRef.current = note.courseId
    setTitle(note.title)
    setSubject(note.subject ?? '')
    setNoteDate(note.noteDate ?? isoDateFromTimestamp(note.createdAt))
    setCharCount(note.text.replace(/\s+/g, '').length)

    let content: JSONContent =
      note.content && note.content.type === 'doc' ? note.content : emptyDoc
    let restored = false

    const draft = readDraft(note.id)
    const currentRevision = noteRevision(note)
    const draftBasedOnCurrent = draft
      ? typeof draft.baseRevision === 'number'
        ? draft.baseRevision === currentRevision
        : draft.baseUpdatedAt === note.updatedAt
      : false

    if (draft && draft.title === note.title && draft.text === note.text) {
      // 内容与数据库一致，残留草稿可以安全清理
      clearDraft(note.id)
    } else if (draft && draftBasedOnCurrent) {
      // 草稿基于当前已保存版本，且更新：安全地自动恢复
      if (draft.content && draft.content.type === 'doc') {
        content = draft.content
        titleValueRef.current = draft.title
        setTitle(draft.title)
        subjectValueRef.current = draft.subject ?? note.subject ?? ''
        noteDateValueRef.current =
          draft.noteDate ?? note.noteDate ?? isoDateFromTimestamp(note.createdAt)
        setSubject(subjectValueRef.current)
        setNoteDate(noteDateValueRef.current)
        setCharCount(draft.text.replace(/\s+/g, '').length)
        pendingSave.current = {
          noteId: note.id,
          courseId: note.courseId,
          title: draft.title,
          subject: subjectValueRef.current,
          noteDate: noteDateValueRef.current,
          content: draft.content,
          text: draft.text,
          savedAt: draft.savedAt,
          baseRevision: currentRevision,
          baseUpdatedAt: note.updatedAt,
        }
        restored = true
      }
    } else if (draft) {
      // 草稿与库内版本分叉：不自动覆盖，交给用户决定
      setDraftPrompt(draft)
    }

    editor.commands.setContent(content, false)

    if (restored) {
      setStatus('saving')
      saveTimer.current = window.setTimeout(() => {
        void flush()
      }, 0)
    }

    if (
      !restored &&
      !note.text.trim() &&
      (!note.title.trim() || note.title === UNTITLED_NOTE)
    ) {
      requestAnimationFrame(() => {
        titleRef.current?.focus()
        titleRef.current?.select()
      })
    }
  }, [editor, note, flush])

  // 把当前绑定的笔记 ID 暴露到文档根节点，便于双标签验收断言绑定对象
  useEffect(() => {
    const root = document.documentElement
    root.dataset.noteId = note.id
    return () => {
      if (root.dataset.noteId === note.id) delete root.dataset.noteId
    }
  }, [note.id])

  // 概念列表变化时刷新正文中的概念标记，只触发装饰更新，不改写文档
  useEffect(() => {
    conceptRefs.current = concepts.map((concept) => ({
      id: concept.id,
      name: concept.name,
    }))
    if (!editor) return
    editor.view.dispatch(
      editor.state.tr.setMeta(CONCEPT_HIGHLIGHT_REFRESH, true),
    )
  }, [editor, concepts])

  useEffect(() => {
    openConceptRef.current = (conceptId: string) => {
      setSpotlightOpen(false)
      onOpenConcept(conceptId)
    }
  }, [onOpenConcept])

  // 打开笔记时自动弹出右侧概念选项；本篇手动关闭后不再自动出现
  useEffect(() => {
    setSpotlightReady(false)
    if (!dismissedSpotlightRef.current.has(note.id)) setSpotlightOpen(true)
  }, [note.id])

  // 停止输入后计算与旧笔记的联系：只读本地数据，不写库、不改正文
  useEffect(() => {
    if (!editor) return
    if (discoveryNoteRef.current !== note.id) {
      discoveryNoteRef.current = note.id
      setConnections([])
      setRecognizedConcepts([])
      setConceptCandidates([])
    }
    if (discoveryTimer.current !== null) {
      window.clearTimeout(discoveryTimer.current)
    }
    discoveryTimer.current = window.setTimeout(() => {
      discoveryTimer.current = null
      if (loadedIdRef.current !== note.id) return
      try {
        const text = editor.getText()
        setRecognizedConcepts(
          matchConceptsInText(text, concepts).map((match) => ({
            concept: match.concept,
            count: match.count,
          })),
        )
        setConceptCandidates(findConceptCandidates(text, concepts))
        setConnections(
          findNoteConnections({
            currentNoteId: note.id,
            currentText: text,
            concepts,
            notes,
          }),
        )
      } catch (error) {
        console.warn('发现联系计算失败，已跳过本次推荐', error)
      } finally {
        if (loadedIdRef.current === note.id) setSpotlightReady(true)
      }
    }, DISCOVERY_DELAY)
    return () => {
      if (discoveryTimer.current !== null) {
        window.clearTimeout(discoveryTimer.current)
        discoveryTimer.current = null
      }
    }
  }, [editor, note.id, note.text, concepts, notes])

  // 从概念面板跳回来源笔记时，定位并选中对应文字
  useEffect(() => {
    if (!editor || !jumpRequest) return
    if (jumpRequest.noteId !== note.id) return
    if (loadedIdRef.current !== note.id) return
    if (handledJumpRef.current === jumpRequest.nonce) return
    handledJumpRef.current = jumpRequest.nonce
    const range = findTextRange(editor.state.doc, jumpRequest.text)
    if (!range) return
    requestAnimationFrame(() => {
      editor.chain().focus().setTextSelection(range).scrollIntoView().run()
    })
  }, [editor, note.id, jumpRequest])

  // 离开编辑器（卸载）或页面隐藏时，立即写入未保存的内容
  useEffect(() => {
    return () => {
      void flush()
      if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current)
    }
  }, [flush])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') void flush()
    }
    // pagehide 覆盖「关闭标签页 / 刷新」等不一定触发 visibilitychange 的场景
    const handlePageHide = () => {
      void flush()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('pagehide', handlePageHide)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('pagehide', handlePageHide)
    }
  }, [flush])

  /**
   * 存在尚未安全持久化的修改时，启用浏览器支持的离开提醒。
   * 已保存或没有修改时不注册，避免干扰正常离开。
   * 浏览器不保证一定弹出确认，因此界面文案不能承诺拦截所有刷新/关闭。
   */
  useEffect(() => {
    const needsWarning = status === 'draft' || status === 'unsaved'
    if (!needsWarning) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [status])

  function queueSave(value: string, content: JSONContent, text: string) {
    const noteId = loadedIdRef.current
    if (!noteId) return
    const savedAt = Date.now()
    pendingSave.current = {
      noteId,
      courseId: courseIdRef.current,
      title: value,
      subject: subjectValueRef.current,
      noteDate: noteDateValueRef.current,
      content,
      text,
      savedAt,
      baseRevision: baseRevisionRef.current,
      baseUpdatedAt: baseUpdatedAtRef.current,
    }
    lastDraftOkRef.current = writeDraft({
      noteId,
      title: value,
      subject: subjectValueRef.current,
      noteDate: noteDateValueRef.current,
      content,
      text,
      baseRevision: baseRevisionRef.current,
      baseUpdatedAt: baseUpdatedAtRef.current,
      savedAt,
    })
    if (!lastDraftOkRef.current) {
      setDraftNotice('草稿写入失败，内容只存在于当前页面')
    }
    setStatus(lastDraftOkRef.current ? 'saving' : 'unsaved')
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      void flush()
    }, SAVE_DELAY)
  }

  function handleTitleChange(value: string) {
    setTitle(value)
    titleValueRef.current = value
    setDraftPrompt(null)

    if (!editor) return
    const text = editor.getText()
    const content = editor.getJSON()
    if (conflictRef.current) {
      conflictLocalRef.current = {
        title: value,
        content,
        text,
        savedAt: Date.now(),
      }
      const draftOk = writeDraft({
        noteId: loadedIdRef.current ?? note.id,
        title: value,
        subject: subjectValueRef.current,
        noteDate: noteDateValueRef.current,
        content,
        text,
        baseRevision: baseRevisionRef.current,
        baseUpdatedAt: baseUpdatedAtRef.current,
        savedAt: Date.now(),
      })
      lastDraftOkRef.current = draftOk
      if (!draftOk) setDraftNotice('草稿写入失败，内容只存在于当前页面')
      setStatus('conflict')
      return
    }
    queueSave(value, content, text)
  }

  function handleTitleBlur() {
    if (!title.trim()) {
      setTitle(UNTITLED_NOTE)
      titleValueRef.current = UNTITLED_NOTE
    }
    void flush()
  }

  /** 日期属于笔记元信息，修改后与标题走同一条保存链路 */
  function handleNoteDateChange(value: string) {
    setNoteDate(value)
    noteDateValueRef.current = value
    setDraftPrompt(null)

    if (!editor) return
    const text = editor.getText()
    const content = editor.getJSON()
    if (conflictRef.current) {
      conflictLocalRef.current = {
        title: titleValueRef.current,
        content,
        text,
        savedAt: Date.now(),
      }
      const draftOk = writeDraft({
        noteId: loadedIdRef.current ?? note.id,
        title: titleValueRef.current,
        subject: subjectValueRef.current,
        noteDate: noteDateValueRef.current,
        content,
        text,
        baseRevision: baseRevisionRef.current,
        baseUpdatedAt: baseUpdatedAtRef.current,
        savedAt: Date.now(),
      })
      lastDraftOkRef.current = draftOk
      if (!draftOk) setDraftNotice('草稿写入失败，内容只存在于当前页面')
      setStatus('conflict')
      return
    }
    queueSave(titleValueRef.current, content, text)
  }

  function openSubjectMenu() {
    if (subjectMenuTimer.current) {
      window.clearTimeout(subjectMenuTimer.current)
      subjectMenuTimer.current = null
    }
    if (subjectRevealTimer.current) {
      window.clearTimeout(subjectRevealTimer.current)
      subjectRevealTimer.current = null
      setJustCreatedSubjectId(null)
    }
    const trigger = subjectTriggerRef.current
    const container = subjectMenuRef.current
    if (trigger && container) {
      const triggerRect = trigger.getBoundingClientRect()
      const containerRect = container.getBoundingClientRect()
      setSubjectMenuOrigin(
        `${Math.round(triggerRect.left + triggerRect.width / 2 - containerRect.left)}px 0px`,
      )
    }
    setSubjectMenuPhase('open')
  }

  function closeSubjectMenu() {
    if (subjectMenuPhase !== 'open') return
    setSubjectMenuPhase('closing')
    if (subjectMenuTimer.current) window.clearTimeout(subjectMenuTimer.current)
    subjectMenuTimer.current = window.setTimeout(() => {
      subjectMenuTimer.current = null
      setSubjectMenuPhase('closed')
      setNewSubjectName('')
      setJustCreatedSubjectId(null)
    }, 140)
  }

  /** 选择课程分类：笔记归入该课程，学科显示为课程名 */
  function applyCourse(
    courseId: string,
    title: string,
    options?: { keepOpen?: boolean },
  ) {
    setSubject(title)
    subjectValueRef.current = title
    setDraftPrompt(null)
    if (!options?.keepOpen) closeSubjectMenu()
    onAssignCourse(courseId)
    if (!editor) return
    const text = editor.getText()
    const content = editor.getJSON()
    if (conflictRef.current) {
      conflictLocalRef.current = {
        title: titleValueRef.current,
        content,
        text,
        savedAt: Date.now(),
      }
      const draftOk = writeDraft({
        noteId: loadedIdRef.current ?? note.id,
        title: titleValueRef.current,
        subject: title,
        noteDate: noteDateValueRef.current,
        content,
        text,
        baseRevision: baseRevisionRef.current,
        baseUpdatedAt: baseUpdatedAtRef.current,
        savedAt: Date.now(),
      })
      lastDraftOkRef.current = draftOk
      if (!draftOk) setDraftNotice('草稿写入失败，内容只存在于当前页面')
      setStatus('conflict')
      return
    }
    queueSave(titleValueRef.current, content, text)
  }

  async function handleCreateSubject() {
    const name = newSubjectName.trim()
    if (!name) return
    const courseId = await onCreateCourseCategory(name)
    if (!courseId) {
      showNotice('同名课程已存在，已为你选中')
      const existing = courses.find((course) => course.title === name)
      if (existing) applyCourse(existing.id, existing.title)
      return
    }
    setNewSubjectName('')
    setJustCreatedSubjectId(courseId)
    applyCourse(courseId, name, { keepOpen: true })
    if (subjectRevealTimer.current) window.clearTimeout(subjectRevealTimer.current)
    // 新条目完成“展开 → 黄色高亮 → 蓝色选中”后收束
    subjectRevealTimer.current = window.setTimeout(() => {
      subjectRevealTimer.current = null
      setJustCreatedSubjectId(null)
      closeSubjectMenu()
    }, 920)
  }

  /** 恢复分叉草稿：用户明确选择后才会覆盖库内较新版本，同时保留其可恢复副本 */
  async function handleRestoreDraft() {
    const draft = draftPrompt
    if (!draft || !editor) return

    try {
      const current = await db.notes.get(draft.noteId)
      if (current) {
        // 副本写入并读回校验失败时，不得覆盖数据库里的较新版本
        const preserved = recordSnapshot(
          draft.noteId,
          current.courseId,
          'remote',
          {
            title: current.title,
            content: current.content,
            text: current.text,
            rawMarkdown: current.rawMarkdown,
          },
          noteRevision(current),
        )
        if (!isSnapshotPreserved(preserved)) {
          showNotice(
            `未能保存冲突副本（${snapshotFailureText(preserved)}），已暂停恢复草稿。请先复制当前内容或清理旧副本。`,
          )
          return
        }
      }
    } catch (error) {
      console.warn('保存冲突副本失败，技术详情：', error)
      showNotice('未能保存冲突副本，已暂停恢复草稿。请先复制当前内容。')
      return
    }

    setDraftPrompt(null)
    titleValueRef.current = draft.title
    setTitle(draft.title)
    setCharCount(draft.text.replace(/\s+/g, '').length)
    editor.commands.setContent(draft.content, false)
    pendingSave.current = null
    setStatus('saving')

    try {
      const result = await forceSaveNote({
        noteId: draft.noteId,
        title: draft.title.trim() || UNTITLED_NOTE,
        subject: draft.subject ?? subjectValueRef.current,
        noteDate: draft.noteDate ?? noteDateValueRef.current,
        content: draft.content,
        text: draft.text,
      })
      if (result.status === 'saved') {
        baseRevisionRef.current = result.revision
        baseUpdatedAtRef.current = result.updatedAt
        clearDraft(draft.noteId)
        setStatus('saved')
        setDraftNotice(null)
        showNotice('已恢复草稿，原较新版本已保留为副本')
      } else {
        lastDraftOkRef.current = writeDraft({
          noteId: draft.noteId,
          title: draft.title,
          subject: draft.subject ?? subjectValueRef.current,
          noteDate: draft.noteDate ?? noteDateValueRef.current,
          content: draft.content,
          text: draft.text,
          baseRevision: baseRevisionRef.current,
          baseUpdatedAt: baseUpdatedAtRef.current,
          savedAt: Date.now(),
        })
        setStatus(lastDraftOkRef.current ? 'draft' : 'unsaved')
      }
    } catch (error) {
      console.warn('恢复草稿写入失败，技术详情：', error)
      lastDraftOkRef.current = writeDraft({
        noteId: draft.noteId,
        title: draft.title,
        subject: draft.subject ?? subjectValueRef.current,
        noteDate: draft.noteDate ?? noteDateValueRef.current,
        content: draft.content,
        text: draft.text,
        baseRevision: baseRevisionRef.current,
        baseUpdatedAt: baseUpdatedAtRef.current,
        savedAt: Date.now(),
      })
      setStatus(lastDraftOkRef.current ? 'draft' : 'unsaved')
    }
  }

  function handleDismissDraft() {
    if (draftPrompt) clearDraft(draftPrompt.noteId)
    setDraftPrompt(null)
  }

  /** 冲突处理一：保留我的修改。写入前必须确认数据库较新版本已被真实保留 */
  async function handleKeepMine() {
    if (!conflictRef.current || !editor) return
    const local = conflictLocalRef.current ?? conflictRef.current.local
    let remoteSnapshot = conflictRef.current.snapshot.remote

    try {
      const fresh = await db.notes.get(note.id)
      if (fresh) {
        remoteSnapshot = recordSnapshot(
          note.id,
          note.courseId,
          'remote',
          {
            title: fresh.title,
            content: fresh.content,
            text: fresh.text,
            rawMarkdown: fresh.rawMarkdown,
          },
          noteRevision(fresh),
        )
      }
    } catch (error) {
      console.warn('保存冲突副本失败，技术详情：', error)
      remoteSnapshot = { status: 'storage', count: 0 }
    }

    if (!isSnapshotPreserved(remoteSnapshot)) {
      // 未能保留数据库版本时停止覆盖，避免不可逆地丢失内容
      const current = conflictRef.current
      if (current) {
        conflictRef.current = {
          ...current,
          local,
          snapshot: { ...current.snapshot, remote: remoteSnapshot },
        }
        setConflict(conflictRef.current)
      }
      showNotice(
        `未能保存冲突副本（${snapshotFailureText(remoteSnapshot)}），已暂停覆盖数据库版本。请先复制内容、清理旧副本或查看数据库版本。`,
      )
      return
    }

    const localSnapshot = recordSnapshot(
      note.id,
      note.courseId,
      'local',
      local,
      baseRevisionRef.current,
    )

    conflictRef.current = null
    conflictLocalRef.current = null
    setConflict(null)
    setRemotePeekOpen(false)
    setStatus('saving')

    try {
      const result = await forceSaveNote({
        noteId: note.id,
        title: local.title.trim() || UNTITLED_NOTE,
        subject: subjectValueRef.current,
        noteDate: noteDateValueRef.current,
        content: local.content,
        text: local.text,
      })
      if (result.status === 'saved') {
        baseRevisionRef.current = result.revision
        baseUpdatedAtRef.current = result.updatedAt
        pendingSave.current = null
        clearDraft(note.id)
        setStatus('saved')
        setDraftNotice(null)
        showNotice(
          isSnapshotPreserved(localSnapshot)
            ? '已保存你的修改，另一标签页的内容已保留为副本'
            : '已保存你的修改；数据库版本已保留为副本',
        )
      } else {
        lastDraftOkRef.current = writeDraft({
          noteId: note.id,
          title: local.title,
          subject: subjectValueRef.current,
          noteDate: noteDateValueRef.current,
          content: local.content,
          text: local.text,
          baseRevision: baseRevisionRef.current,
          baseUpdatedAt: baseUpdatedAtRef.current,
          savedAt: Date.now(),
        })
        setStatus(lastDraftOkRef.current ? 'draft' : 'unsaved')
      }
    } catch (error) {
      console.warn('冲突后强制保存失败，技术详情：', error)
      lastDraftOkRef.current = writeDraft({
        noteId: note.id,
        title: local.title,
        subject: subjectValueRef.current,
        noteDate: noteDateValueRef.current,
        content: local.content,
        text: local.text,
        baseRevision: baseRevisionRef.current,
        baseUpdatedAt: baseUpdatedAtRef.current,
        savedAt: Date.now(),
      })
      setStatus(lastDraftOkRef.current ? 'draft' : 'unsaved')
    }
  }

  /** 冲突处理二：使用已保存版本。必须先确认本地未提交内容已被真实保留 */
  function handleUseSaved() {
    const current = conflictRef.current
    if (!current || !editor) return
    const local = conflictLocalRef.current ?? current.local
    const localSnapshot = recordSnapshot(
      note.id,
      note.courseId,
      'local',
      local,
      baseRevisionRef.current,
    )

    if (!isSnapshotPreserved(localSnapshot)) {
      conflictRef.current = {
        ...current,
        local,
        snapshot: { ...current.snapshot, local: localSnapshot },
      }
      setConflict(conflictRef.current)
      showNotice(
        `未能保存冲突副本（${snapshotFailureText(localSnapshot)}），已暂停切换。请先复制当前内容或清理旧副本。`,
      )
      return
    }

    const remote = current.remote
    baseRevisionRef.current = noteRevision(remote)
    baseUpdatedAtRef.current = remote.updatedAt
    titleValueRef.current = remote.title
    setTitle(remote.title)
    setCharCount(remote.text.replace(/\s+/g, '').length)
    editor.commands.setContent(
      remote.content && remote.content.type === 'doc' ? remote.content : emptyDoc,
      false,
    )
    pendingSave.current = null
    clearDraft(note.id)
    conflictRef.current = null
    conflictLocalRef.current = null
    setConflict(null)
    setRemotePeekOpen(false)
    setStatus('saved')
    setDraftNotice(null)
    showNotice('已加载另一标签页保存的版本，你的内容已保留为副本')
  }

  /** 冲突副本写入失败后重试：分别重写未确认的本地/数据库侧副本 */
  function handleRetrySnapshots() {
    const current = conflictRef.current
    if (!current) return
    const local = conflictLocalRef.current ?? current.local
    const snapshot = { ...current.snapshot }

    if (!isSnapshotPreserved(snapshot.local)) {
      snapshot.local = recordSnapshot(
        note.id,
        note.courseId,
        'local',
        local,
        baseRevisionRef.current,
      )
    }
    if (!isSnapshotPreserved(snapshot.remote)) {
      snapshot.remote = recordSnapshot(
        note.id,
        note.courseId,
        'remote',
        {
          title: current.remote.title,
          content: current.remote.content,
          text: current.remote.text,
          rawMarkdown: current.remote.rawMarkdown,
        },
        noteRevision(current.remote),
      )
    }

    conflictRef.current = { ...current, local, snapshot }
    setConflict(conflictRef.current)

    const okLocal = isSnapshotPreserved(snapshot.local)
    const okRemote = isSnapshotPreserved(snapshot.remote)
    if (okLocal && okRemote) {
      showNotice('冲突副本已保存，可以继续处理这篇笔记')
    } else if (okLocal) {
      showNotice(
        `本地内容已保存为副本；数据库版本仍未保存（${snapshotFailureText(snapshot.remote)}）`,
      )
    } else if (okRemote) {
      showNotice(
        `数据库版本已保存为副本；当前内容仍未保存（${snapshotFailureText(snapshot.local)}）`,
      )
    } else {
      showNotice('仍未能保存冲突副本。请先复制当前内容，再清理旧副本后重试。')
    }
  }

  /** 打开保留版本列表，供用户查看或恢复为独立笔记 */
  function handleOpenSnapshots() {
    setSnapshots(readConflictSnapshots(note.id))
    setSnapshotsOpen(true)
  }

  /** 保存失败后重试：先按当前编辑器内容重建待写入，再核对数据库 */
  async function handleRetrySave() {
    if (!editor || conflictRef.current) return
    if (!pendingSave.current) {
      const text = editor.getText()
      pendingSave.current = {
        noteId: note.id,
        courseId: note.courseId,
        title: titleValueRef.current,
        subject: subjectValueRef.current,
        noteDate: noteDateValueRef.current,
        content: editor.getJSON(),
        text,
        savedAt: Date.now(),
        baseRevision: baseRevisionRef.current,
        baseUpdatedAt: baseUpdatedAtRef.current,
      }
    }
    // 重试时同时重新尝试草稿与数据库，只有数据库事务提交成功才清除警告
    lastDraftOkRef.current = writeDraft(draftOf(pendingSave.current))
    if (!lastDraftOkRef.current) {
      setDraftNotice('草稿写入失败，内容只存在于当前页面')
    }
    const targetText = pendingSave.current.text
    await flush()

    if (conflictRef.current) return
    try {
      const saved = await db.notes.get(note.id)
      if (saved && saved.text === targetText) {
        setStatus('saved')
        setDraftNotice(null)
        showNotice('已重新保存，并核对数据库内容')
      } else if (pendingSave.current) {
        setStatus(lastDraftOkRef.current ? 'draft' : 'unsaved')
      }
    } catch (error) {
      console.warn('核对数据库内容失败，技术详情：', error)
      setStatus(lastDraftOkRef.current ? 'draft' : 'unsaved')
    }
  }

  async function handleCopyCurrent() {
    if (!editor) return
    const payload = `${titleValueRef.current.trim() || UNTITLED_NOTE}\n\n${editor.getText()}`
    const ok = await copyText(payload)
    showNotice(ok ? '已复制当前内容' : '复制失败，请手动选择文本')
  }

  async function handleCopyRemote() {
    if (!conflictRef.current) return
    const remote = conflictRef.current.remote
    const payload = `${remote.title.trim() || UNTITLED_NOTE}\n\n${remote.text}`
    const ok = await copyText(payload)
    showNotice(ok ? '已复制数据库版本内容' : '复制失败，请手动选择文本')
  }

  /**
   * 只有用户点击「插入笔记」后才写入正文。
   * 单次 insertContent 事务，可整体撤销，不改动已有内容。
   */
  function handleInsertGlossary(data: GlossaryCardData) {
    if (!editor) return
    const children: JSONContent[] = [
      {
        type: 'paragraph',
        content: [{ type: 'text', text: `${data.name}：${data.definition}` }],
      },
    ]
    if (data.formula) {
      children.push({
        type: 'paragraph',
        content: [{ type: 'text', text: `公式：${data.formula}` }],
      })
    }
    if (data.sourceUrl) {
      children.push({
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: `来源：${data.sourceName ?? '公开百科'} ${data.sourceUrl}`,
          },
        ],
      })
    }

    // 插入到当前段落之后，避免把用户正在阅读的句子从中间截断
    const { $to } = editor.state.selection
    const insertPos = $to.depth >= 1 ? $to.after(1) : $to.pos
    const inserted = editor
      .chain()
      .focus()
      .insertContentAt(insertPos, { type: 'blockquote', content: children })
      .run()

    if (inserted) {
      setGlossaryEntry(null)
      showNotice('已把定义插入笔记，可用撤销恢复')
    } else {
      showNotice('插入失败，请把光标放在正文中再试')
    }
  }

  /**
   * 从术语卡片进入公式库：先把插入点移到本段末尾。
   * 点击术语高亮后光标停在术语内部，直接插入会把术语截断、破坏高亮与识别。
   */
  function handleOpenConceptFormulas(concept: { key: string; name: string }) {
    if (editor) {
      const { $from } = editor.state.selection
      const end = $from.depth >= 1 ? $from.end(1) : $from.pos
      editor.chain().focus().setTextSelection(end).run()
    }
    setGlossaryEntry(null)
    setFormulaConcept(concept)
    setFormulaOpen(true)
  }

  /* ---------- 斜杠快捷菜单：复用已有公式库、词库与统一搜索 ---------- */

  function closeSlash() {
    setSlash(null)
    setSlashIndex(0)
  }

  /**
   * 只在「段首或空白之后输入 / 」时唤起，避免与除法 a/b、网址、
   * 路径和代码冲突；代码块与行内代码中永不触发。
   */
  function syncSlash(currentEditor: AtlasEditor) {
    const { state } = currentEditor
    const { selection } = state
    if (!selection.empty) {
      if (slashRef.current) closeSlash()
      return
    }
    const { $from } = selection
    if ($from.parent.type.name !== 'paragraph') {
      if (slashRef.current) closeSlash()
      return
    }
    if ($from.marks().some((mark) => mark.type.name === 'code')) {
      if (slashRef.current) closeSlash()
      return
    }
    const before = state.doc.textBetween($from.start(), $from.pos, '\n', '\n')
    const token = before.split(/\s/).pop() ?? ''
    if (!token.startsWith('/')) {
      if (slashRef.current) closeSlash()
      return
    }
    const query = token.slice(1)
    if (query.length > 24 || query.includes('/')) {
      if (slashRef.current) closeSlash()
      return
    }
    const slashPos = $from.pos - token.length
    const coords = currentEditor.view.coordsAtPos(slashPos)
    setSlash({
      from: slashPos,
      to: $from.pos,
      query,
      left: coords.left,
      top: coords.bottom,
    })
    setSlashIndex(0)
  }

  function openGlossaryAt(entry: GlossaryEntry, state: SlashState) {
    setGlossaryAnchor({ left: state.left, bottom: state.top })
    setGlossaryEntry(entry)
  }

  function buildSlashItems(state: SlashState): SlashMenuItem[] {
    const query = state.query.trim()
    const matched = query ? (searchGlossary(query, 1)[0] ?? null) : null
    return [
      {
        key: 'formula',
        label: '插入公式',
        hint: '从公式库选择并插入光标处',
        icon: 'formula',
        run: () => {
          setFormulaConcept(null)
          setFormulaOpen(true)
        },
      },
      {
        key: 'concept',
        label: query ? `查询概念「${query}」` : '查询概念',
        hint: matched
          ? `${matched.subject} · 定义、公式与图解`
          : '在统一搜索中查找概念',
        icon: 'concept',
        run: () => {
          if (matched) openGlossaryAt(matched, state)
          else onOpenSearch(query)
        },
      },
      {
        key: 'plate',
        label: query ? `查看知识图解「${query}」` : '查看知识图解',
        hint:
          matched && matchPlate(matched.name)
            ? '打开知识图鉴并定位对应图版'
            : '打开知识图鉴',
        icon: 'graph',
        run: () => {
          if (onOpenKnowledgeSearch) onOpenKnowledgeSearch(query)
          else onOpenKnowledgeMap()
        },
      },
      {
        key: 'notes',
        label: '查找相关笔记',
        hint: '统一搜索笔记、课程与公式 · Ctrl K',
        icon: 'search',
        run: () => onOpenSearch(query),
      },
    ]
  }

  function runSlashItem(item: SlashMenuItem) {
    const current = slashRef.current
    if (current && editor) {
      editor
        .chain()
        .focus()
        .deleteRange({ from: current.from, to: current.to })
        .run()
    }
    closeSlash()
    item.run()
  }

  /** 移动端与鼠标用户：不依赖键盘也能打开快捷菜单 */
  function openSlashMenu() {
    if (!editor) return
    const { from, to } = editor.state.selection
    const coords = editor.view.coordsAtPos(from)
    setSlash({ from, to, query: '', left: coords.left, top: coords.bottom })
    setSlashIndex(0)
    editor.commands.focus()
  }

  /** 公式库插入：在当前光标位置写入公式节点，保留 LaTeX 数据 */
  function handleInsertFormula(latex: string) {
    const inserted = editor?.chain().focus().insertFormula(latex).run()
    if (inserted) {
      showNotice('已插入公式，点击公式可编辑 LaTeX')
    } else {
      showNotice('插入失败，请把光标放在正文中再试')
    }
  }

  const statusLabel =
    status === 'saving'
      ? '保存中'
      : status === 'saved'
        ? '已保存'
        : status === 'conflict'
          ? '保存冲突'
          : status === 'draft'
            ? '草稿已保留'
            : status === 'unsaved'
              ? '内容尚未保存'
              : '本地自动保存'

  const statusDot =
    status === 'saving'
      ? 'animate-pulse bg-klein/40'
      : status === 'saved'
        ? 'bg-klein'
        : status === 'draft' || status === 'unsaved' || status === 'conflict'
          ? 'bg-vermillion'
          : 'bg-ink/25'

  const canUndo = editor?.can().undo() ?? false
  const canRedo = editor?.can().redo() ?? false

  // 斜杠菜单的选项与键盘索引始终与当前输入同步
  const slashItems = slash ? buildSlashItems(slash) : []
  slashRef.current = slash
  slashItemsRef.current = slashItems
  slashIndexRef.current = slashIndex

  // 同一术语在其他笔记中的出现位置，作为「来源与相关笔记入口」
  const glossaryRelatedNotes = glossaryEntry
    ? notes
        .filter(
          (item) =>
            item.id !== note.id &&
            (item.text.includes(glossaryEntry.name) ||
              item.title.includes(glossaryEntry.name)),
        )
        .slice(0, 3)
        .map((item) => ({
          id: item.id,
          title: item.title.trim() || UNTITLED_NOTE,
        }))
    : []

  /** 切换笔记时重新触发纸页入场；不重建编辑器，避免影响保存与撤销 */
  const [pageAnim, setPageAnim] = useState(false)
  useEffect(() => {
    setPageAnim(false)
    const frame = requestAnimationFrame(() => setPageAnim(true))
    return () => cancelAnimationFrame(frame)
  }, [note.id])

  const conflictLocalPreserved = conflict ? isSnapshotPreserved(conflict.snapshot.local) : true
  const conflictRemotePreserved = conflict ? isSnapshotPreserved(conflict.snapshot.remote) : true
  const conflictPreserved = conflictLocalPreserved && conflictRemotePreserved

  function handleCloseSpotlight() {
    dismissedSpotlightRef.current.add(note.id)
    setSpotlightOpen(false)
  }

  /** 专注阅读：只隐藏阅读无关的界面，不重建编辑器，撤销栈保持不变 */
  function setReadingFocus(next: boolean) {
    setFocusMode(next)
    onFocusChange?.(next)
  }

  useEffect(() => {
    if (!focusMode) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      // 上层浮层自己处理 Esc 时不退出专注
      if (
        slashRef.current ||
        formulaOpen ||
        formulaConcept ||
        rawOpen ||
        snapshotsOpen ||
        glossaryEntry ||
        draftPrompt ||
        conflict
      ) {
        return
      }
      event.preventDefault()
      setFocusMode(false)
      onFocusChange?.(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [
    focusMode,
    formulaOpen,
    formulaConcept,
    rawOpen,
    snapshotsOpen,
    glossaryEntry,
    draftPrompt,
    conflict,
    onFocusChange,
  ])

  useEffect(() => {
    if (!focusMode) return
    return () => onFocusChange?.(false)
  }, [focusMode, onFocusChange])

  function handleOpenSpotlightConcept(conceptId: string) {
    setSpotlightOpen(false)
    onOpenConcept(conceptId)
  }

  function handleOpenFullConcepts() {
    setSpotlightOpen(false)
    onOpenConcepts()
  }

  return (
    <div className="flex h-full min-w-0 flex-col">
      {focusMode && (
        <div className="fixed right-3 top-3 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReadingFocus(false)}
            aria-label="退出专注阅读"
            title="退出专注（Esc）"
            className="flex min-h-[38px] items-center gap-1 border-2 border-ink bg-paper px-2.5 py-1.5 text-[12px] font-medium text-ink shadow-card transition-colors hover:bg-yellow"
          >
            <IconFocus size={13} />
            退出专注 · Esc
          </button>
          <button
            type="button"
            onClick={onToggleNoteFavorite}
            aria-pressed={isFavoriteNote}
            aria-label={isFavoriteNote ? '取消收藏这篇笔记' : '收藏这篇笔记'}
            title={isFavoriteNote ? '已收藏，点击取消' : '收藏这篇笔记'}
            className={cn(
              'flex min-h-[38px] items-center justify-center border-2 border-ink p-1.5 transition-colors',
              isFavoriteNote
                ? 'bg-yellow text-ink'
                : 'bg-paper text-ink-soft hover:bg-yellow/40 hover:text-ink',
            )}
          >
            {isFavoriteNote ? <IconStarFilled size={14} /> : <IconStar size={14} />}
          </button>
        </div>
      )}

      <div
        className={cn(
          focusMode ? 'hidden' : 'flex h-12 shrink-0 items-center gap-2.5 border-b-2 border-ink px-4 lg:hidden',
        )}
      >
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="打开课程与笔记列表"
          className="-ml-1 rounded-md p-1.5 text-ink-soft transition-colors hover:bg-yellow/40"
        >
          <IconMenu size={18} />
        </button>
        <span className="truncate text-[12.5px] text-ink-soft">
          {courseTitle}
          <span className="mx-1.5 text-ink-muted">/</span>
          <span className="text-ink">{title.trim() || UNTITLED_NOTE}</span>
        </span>
        <button
          type="button"
          onClick={() => onOpenSearch()}
          aria-label="统一搜索"
          title="搜索笔记、课程、概念与公式"
          className="ml-auto shrink-0 rounded-md p-1.5 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink"
        >
          <IconSearch size={16} />
        </button>
        <button
          type="button"
          onClick={onOpenConcepts}
          aria-label="查看概念"
          title="查看概念"
          className="shrink-0 rounded-md p-1.5 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink"
        >
          <IconConcept size={16} />
        </button>
        <span className="flex shrink-0 items-center gap-1.5 text-[12.5px] text-ink-muted">
          <span className={cn('h-1.5 w-1.5 rounded-full transition-colors', statusDot)} />
          {statusLabel}
        </span>
      </div>

      <div
        className={cn(
          'flex-1 overflow-y-auto transition-[padding] duration-200',
          spotlightOpen && spotlightReady && !focusMode && 'lg:pr-[300px]',
          pageAnim && 'page-enter',
        )}
      >
        <div
          className={cn(
            'mx-auto w-full px-6 pb-28 pt-3 md:px-10 md:pt-5',
            focusMode ? 'max-w-[760px] md:pt-10' : 'max-w-[720px]',
          )}
        >
          <div
            className={cn(
              'sticky top-0 z-20 -mx-6 mb-2 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-ink/25 bg-paper px-6 py-2 md:-mx-10 md:px-10',
              focusMode && 'hidden',
            )}
          >
            <div className="flex min-w-0 flex-wrap items-center gap-2 text-[13px] text-ink-muted">
              <span className="h-2 w-2 bg-vermillion" />
              <span className="font-mono text-[12px] tracking-[0.16em] text-ink">
                NOTE
              </span>
              <span className="h-3 w-px bg-ink/25" />
              <span className="truncate" aria-label="所属课程">
                {courseTitle}
              </span>
              <span className="text-ink-muted">/</span>
              <span className="max-w-[160px] truncate text-ink-soft">
                {title.trim() || UNTITLED_NOTE}
              </span>
              {note.source === 'sample' && (
                <span className="shrink-0 bg-yellow/50 px-1.5 py-px font-mono text-[12px] text-ink">
                  示例
                </span>
              )}
            </div>
            <div className="ml-auto flex min-w-0 flex-wrap items-center gap-1.5 max-md:w-full">
              <span className="flex min-w-0 flex-wrap items-center gap-0.5 border border-ink/25 bg-transparent p-0.5">
                <button
                  type="button"
                  onClick={onOpenConcepts}
                  title="查看概念"
                  className="flex min-h-[36px] shrink-0 items-center gap-1 px-2.5 py-1 text-[13px] text-ink-soft transition-colors hover:bg-yellow/50 hover:text-ink"
                >
                  <IconConcept size={12} />
                  概念
                  {conceptCount > 0 && (
                    <span className="tabular-nums text-ink-muted">{conceptCount}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormulaConcept(null)
                    setFormulaOpen(true)
                  }}
                  aria-label="公式库"
                  title="搜索并插入公式"
                  className="flex min-h-[36px] shrink-0 items-center gap-1 px-2.5 py-1 text-[13px] text-ink-soft transition-colors hover:bg-vermillion-soft/70 hover:text-vermillion-dark"
                >
                  <IconFormula size={12} />
                  公式
                </button>
                <button
                  type="button"
                  onClick={openSlashMenu}
                  aria-label="快捷插入"
                  title="快捷插入（输入 / 唤起，也可点此打开）"
                  className="flex min-h-[36px] shrink-0 items-center gap-1 px-2.5 py-1 text-[13px] text-ink-soft transition-colors hover:bg-yellow/50 hover:text-ink"
                >
                  <span className="font-mono text-[12px] leading-none">/</span>
                  快捷
                </button>
                <button
                  type="button"
                  onClick={onOpenKnowledgeMap}
                  aria-label="知识脉络"
                  title="查看知识脉络"
                  className="flex min-h-[36px] shrink-0 items-center gap-1 px-2.5 py-1 text-[13px] text-klein transition-colors hover:bg-klein-soft/70"
                >
                  <IconGraph size={12} />
                  脉络
                </button>
                <button
                  type="button"
                  onClick={onToggleNoteFavorite}
                  aria-pressed={isFavoriteNote}
                  aria-label={isFavoriteNote ? '取消收藏这篇笔记' : '收藏这篇笔记'}
                  title={isFavoriteNote ? '已收藏，点击取消' : '收藏这篇笔记'}
                  className={cn(
                    'flex min-h-[36px] shrink-0 items-center gap-1 px-2.5 py-1 text-[13px] transition-colors',
                    isFavoriteNote
                      ? 'bg-yellow/60 text-ink'
                      : 'text-ink-soft hover:bg-yellow/50 hover:text-ink',
                  )}
                >
                  {isFavoriteNote ? <IconStarFilled size={12} /> : <IconStar size={12} />}
                  收藏
                </button>
                <button
                  type="button"
                  onClick={() => setReadingFocus(true)}
                  aria-label="进入专注阅读"
                  title="专注阅读（隐藏工具栏与侧栏，Esc 退出）"
                  className="flex min-h-[36px] shrink-0 items-center gap-1 px-2.5 py-1 text-[13px] text-ink-soft transition-colors hover:bg-klein-soft/70 hover:text-klein-dark"
                >
                  <IconFocus size={12} />
                  专注
                </button>
              </span>
              {note.rawMarkdown && (
                <button
                  type="button"
                  onClick={() => setRawOpen(true)}
                  title="查看导入时保存的原始 Markdown"
                  className="flex min-h-[34px] shrink-0 items-center gap-1 border border-ink/30 bg-transparent px-2 py-1 text-[12.5px] text-ink-soft transition-colors hover:border-ink/60 hover:text-ink"
                >
                  原文
                </button>
              )}
              <span className="flex items-center gap-0.5 border border-ink/20 p-0.5">
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().undo().run()}
                  disabled={!canUndo}
                  aria-label="撤销"
                  title="撤销（Ctrl/⌘ + Z）"
                  className="p-1.5 text-ink-muted transition-colors hover:bg-yellow/50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <IconUndo size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().redo().run()}
                  disabled={!canRedo}
                  aria-label="重做"
                  title="重做（Ctrl/⌘ + Shift + Z）"
                  className="p-1.5 text-ink-muted transition-colors hover:bg-yellow/50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <IconRedo size={15} />
                </button>
              </span>
            </div>
          </div>

          {draftPrompt && (
            <div
              role="status"
              className="mt-4 flex flex-wrap items-center gap-2 rounded-none border-2 border-vermillion/30 bg-vermillion/[0.06] px-3 py-2 text-[13px] leading-relaxed text-clay-dark"
            >
              <span className="min-w-0 flex-1">
                检测到上次未保存的草稿（基于较早的已保存版本）。恢复会覆盖当前正文，
                当前较新版本会先保留为副本。
              </span>
              <button
                type="button"
                onClick={() => void handleRestoreDraft()}
                className="border-2 border-ink bg-vermillion px-2.5 py-1 text-[11px] font-medium text-paper transition-all hover:bg-vermillion-dark active:translate-x-[1px] active:translate-y-[1px]"
              >
                恢复草稿
              </button>
              <button
                type="button"
                onClick={handleDismissDraft}
                className="rounded-md px-2 py-1 text-[11px] text-ink-soft transition-colors hover:bg-yellow/40"
              >
                忽略
              </button>
            </div>
          )}

          {conflict && (
            <div
              role="alert"
              data-testid="conflict-alert"
              className="mt-4 rounded-none border-2 border-vermillion/35 bg-vermillion/[0.06] px-3 py-2.5 text-[13px] leading-relaxed text-clay-dark"
            >
              <p>
                这篇笔记在另一个标签页中被更新。为避免覆盖，自动保存已暂停；
                {conflictPreserved
                  ? '你的未提交内容和数据库较新版本都已保留为副本。'
                  : '未能保存冲突副本，你的修改仍保留在当前页面中，数据库较新版本也尚未被覆盖。'}
              </p>
              {!conflictLocalPreserved && (
                <p className="mt-1" data-testid="conflict-local-failed">
                  当前内容未能保存为副本：{snapshotFailureText(conflict.snapshot.local)}。
                </p>
              )}
              {!conflictRemotePreserved && (
                <p className="mt-1" data-testid="conflict-remote-failed">
                  数据库较新版本未能保存为副本：{snapshotFailureText(conflict.snapshot.remote)}。
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleKeepMine()}
                  disabled={!conflictRemotePreserved}
                  title={
                    conflictRemotePreserved
                      ? undefined
                      : '数据库较新版本尚未安全保留，暂不允许覆盖'
                  }
                  className="border-2 border-ink bg-vermillion px-2.5 py-1 text-[11px] font-medium text-paper transition-all hover:bg-vermillion-dark active:translate-x-[1px] active:translate-y-[1px] disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-ink/25"
                >
                  保留我的修改
                </button>
                <button
                  type="button"
                  onClick={handleUseSaved}
                  disabled={!conflictLocalPreserved}
                  title={
                    conflictLocalPreserved
                      ? undefined
                      : '当前内容尚未安全保留，暂不允许切换'
                  }
                  className="rounded-none border-2 border-vermillion/40 bg-surface px-2.5 py-1 text-[11px] text-clay-dark transition-colors hover:bg-clay/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  使用已保存版本
                </button>
                <button
                  type="button"
                  onClick={handleOpenSnapshots}
                  className="rounded-md px-2 py-1 text-[11px] text-ink-soft transition-colors hover:bg-yellow/40"
                >
                  查看保留版本
                </button>
                <button
                  type="button"
                  onClick={() => setRemotePeekOpen((value) => !value)}
                  className="rounded-md px-2 py-1 text-[11px] text-ink-soft transition-colors hover:bg-yellow/40"
                >
                  {remotePeekOpen ? '收起数据库版本' : '查看数据库版本'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyCurrent()}
                  className="rounded-md px-2 py-1 text-[11px] text-ink-soft transition-colors hover:bg-yellow/40"
                >
                  复制当前内容
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyRemote()}
                  className="rounded-md px-2 py-1 text-[11px] text-ink-soft transition-colors hover:bg-yellow/40"
                >
                  复制数据库版本
                </button>
                {!conflictPreserved && (
                  <button
                    type="button"
                    onClick={handleRetrySnapshots}
                    className="rounded-none border-2 border-vermillion/40 bg-surface px-2.5 py-1 text-[11px] text-clay-dark transition-colors hover:bg-clay/[0.08]"
                  >
                    重试保存副本
                  </button>
                )}
              </div>
              {remotePeekOpen && (
                <div
                  data-testid="remote-version"
                  className="mt-2 rounded-none border-2 border-vermillion/25 bg-surface/80 px-2.5 py-2"
                >
                  <p className="text-[12.5px] uppercase tracking-[0.12em] text-ink-muted">
                    数据库较新版本（版本 {noteRevision(conflict.remote)}）
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-ink">
                    {conflict.remote.title.trim() || UNTITLED_NOTE}
                  </p>
                  <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap text-[13px] text-ink-soft">
                    {conflict.remote.text || '（正文为空）'}
                  </p>
                </div>
              )}
            </div>
          )}

          {(status === 'draft' || status === 'unsaved') && (
            <div
              role="alert"
              data-testid="persist-warning"
              className="mt-4 rounded-none border-2 border-vermillion/35 bg-vermillion/[0.06] px-3 py-2.5 text-[13px] leading-relaxed text-clay-dark"
            >
              <p>
                {status === 'unsaved'
                  ? '内容尚未保存：浏览器数据库和本地草稿都没有写入成功。当前内容只存在于这个页面中，请先复制当前内容，或稍后重试。'
                  : '保存遇到问题，但草稿已保留在本地。恢复存储后可以重试保存。'}
              </p>
              <p className="mt-1 text-[12.5px] text-clay-dark/80">
                浏览器可能会在刷新或关闭页面时提示离开确认，但不能保证拦截所有操作，请在离开前确认这里的状态。
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleRetrySave()}
                  className="border-2 border-ink bg-vermillion px-2.5 py-1 text-[11px] font-medium text-paper transition-all hover:bg-vermillion-dark active:translate-x-[1px] active:translate-y-[1px]"
                >
                  重试保存
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyCurrent()}
                  className="rounded-none border-2 border-vermillion/40 bg-surface px-2.5 py-1 text-[11px] text-clay-dark transition-colors hover:bg-clay/[0.08]"
                >
                  复制当前内容
                </button>
              </div>
            </div>
          )}

          {draftNotice && status === 'conflict' && (
            <p role="status" className="mt-2 text-[11px] leading-relaxed text-clay-dark">
              {draftNotice}；请先复制内容，避免离开页面后丢失。
            </p>
          )}

          {saveNotice && (
            <p role="status" className="mt-2 text-[11px] leading-relaxed text-klein">
              {saveNotice}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-ink/15 pb-2.5 font-mono text-[12px] text-ink-muted">
            <div ref={subjectMenuRef} className="relative flex items-center gap-2">
              <span className="tracking-[0.12em]">学科</span>
              <button
                ref={subjectTriggerRef}
                type="button"
                aria-label="选择学科"
                aria-haspopup="menu"
                aria-expanded={subjectMenuOpen}
                onClick={() => (subjectMenuOpen ? closeSubjectMenu() : openSubjectMenu())}
                className="flex min-w-24 items-center gap-1 bg-transparent text-left tracking-normal text-ink transition-colors hover:text-klein"
              >
                <span className="max-w-52 truncate">{subject || '选择学科'}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-block text-[10px] text-ink-muted transition-transform duration-200',
                    subjectMenuOpen && 'rotate-180',
                  )}
                >
                  ▾
                </span>
              </button>

              {subjectMenuPhase !== 'closed' && (
                <div
                  role="menu"
                  aria-label="学科课程分类"
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      event.stopPropagation()
                      closeSubjectMenu()
                    }
                  }}
                  style={{ transformOrigin: subjectMenuOrigin }}
                  className={cn(
                    'absolute left-0 top-full z-30 mt-1.5 w-64 border-2 border-ink bg-surface p-2 shadow-float',
                    subjectMenuPhase === 'open' ? 'course-menu-in' : 'course-menu-out',
                  )}
                >
                  <div className="flex items-baseline justify-between border-b-2 border-ink pb-1.5">
                    <p className="text-[10px] tracking-[0.16em] text-ink-muted">
                      课程分类
                    </p>
                    <p className="font-mono text-[10px] leading-none text-ink-muted">
                      <span
                        key={courses.length}
                        className="count-swap inline-block text-ink"
                      >
                        {String(courses.length).padStart(2, '0')}
                      </span>
                      <span className="ml-1 tracking-[0.08em]">门</span>
                    </p>
                  </div>

                  {courses.length === 0 ? (
                    <p className="px-1 pb-2 pt-2.5 text-[11px] leading-relaxed text-ink-muted">
                      还没有课程，在下方输入名称新建。
                    </p>
                  ) : (
                    <div
                      ref={subjectListRef}
                      className="relative mt-1 max-h-60 overflow-y-auto overscroll-contain"
                    >
                      {subjectIndicator && (
                        <span
                          aria-hidden="true"
                          className="course-indicator"
                          style={{
                            height: `${subjectIndicator.height}px`,
                            transform: `translateY(${subjectIndicator.top}px)`,
                          }}
                        />
                      )}
                      {courses.map((course, index) => {
                        const selected = course.id === note.courseId
                        const isNew = course.id === justCreatedSubjectId
                        return (
                          <div
                            key={course.id}
                            className={cn(
                              'course-item-wrap',
                              isNew && 'course-item-wrap-new',
                            )}
                            style={
                              isNew
                                ? undefined
                                : {
                                    animationDelay: `${Math.min(index, 9) * 28}ms`,
                                  }
                            }
                          >
                            <button
                              ref={(element) => {
                                if (element) {
                                  subjectItemRefs.current.set(course.id, element)
                                } else {
                                  subjectItemRefs.current.delete(course.id)
                                }
                              }}
                              type="button"
                              role="menuitemradio"
                              aria-checked={selected}
                              onClick={() => applyCourse(course.id, course.title)}
                              className={cn(
                                'course-option group relative z-10 flex h-8 w-full items-center gap-2 px-1.5 text-left text-[12px] transition-colors duration-150',
                                selected
                                  ? 'is-selected text-white'
                                  : 'text-ink',
                                isNew && 'course-item-new',
                              )}
                            >
                              <span
                                aria-hidden="true"
                                className="w-4 shrink-0 font-mono text-[10px] opacity-60"
                              >
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span className="course-option-label min-w-0 flex-1 truncate">
                                {course.title}
                              </span>
                              {selected ? (
                                <svg
                                  viewBox="0 0 16 16"
                                  aria-hidden="true"
                                  className="h-3 w-3 shrink-0"
                                >
                                  <path
                                    d="M2.5 8.5l3.4 3.4L13.5 4.5"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="square"
                                  />
                                </svg>
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="course-option-arrow shrink-0 font-mono text-[11px] opacity-40"
                                >
                                  →
                                </span>
                              )}
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  <div className="mt-2 border-t-2 border-ink pt-2">
                    <div className="flex items-center gap-1.5 border-2 border-transparent bg-paper-deep/40 px-1 transition-[border-color,background-color,box-shadow] duration-150 focus-within:border-ink focus-within:bg-surface focus-within:shadow-[inset_0_-3px_0_0_#F2C62E]">
                      <input
                        value={newSubjectName}
                        onChange={(event) => setNewSubjectName(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            void handleCreateSubject()
                          }
                        }}
                        placeholder="新建课程分类"
                        aria-label="新建课程分类"
                        className="min-w-0 flex-1 bg-transparent px-1 py-1.5 text-[12px] tracking-normal text-ink outline-none placeholder:text-ink-muted/60"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCreateSubject()}
                        className="course-add-btn border-2 border-ink bg-yellow px-2.5 py-1 text-[11px] font-semibold text-ink shadow-[2px_2px_0_0_#191919] transition-[transform,box-shadow,background-color] duration-100 hover:bg-yellow-soft active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_0_#191919]"
                      >
                        添加
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <label className="flex items-center gap-2">
              <span className="tracking-[0.12em]">日期</span>
              <input
                type="date"
                value={noteDate}
                onChange={(event) => handleNoteDateChange(event.target.value)}
                aria-label="笔记日期"
                className="bg-transparent tracking-normal text-ink outline-none"
              />
            </label>
          </div>

          <input
            ref={titleRef}
            value={title}
            onChange={(event) => handleTitleChange(event.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                editor?.commands.focus('start')
              }
            }}
            placeholder={UNTITLED_NOTE}
            aria-label="笔记标题"
            className="editorial-title mt-4 w-full bg-transparent text-[28px] leading-[1.24] text-ink outline-none placeholder:text-ink-muted/40 md:text-[38px]"
          />

          <div className="mt-3 flex items-center justify-between border-b border-ink/20 pb-2.5 font-mono text-[12px] tracking-[0.12em] text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className={cn('h-1.5 w-1.5 rounded-full transition-colors', statusDot)} />
              {statusLabel}
            </span>
            <span className="flex items-center gap-3 tabular-nums">
              <span>{charCount} 字</span>
              <span className="text-line">/</span>
              <span>LOCAL</span>
            </span>
          </div>

          <div
            className="mt-5"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                editor?.commands.focus('end')
              }
            }}
          >
            {editor && !mapOpen && (
              <BubbleToolbar
                editor={editor}
                onCreateConcept={onCreateConcept}
                onCollectMistake={onCollectMistake}
              />
            )}
            <EditorContent editor={editor} />
          </div>

          <DiscoveryPanel
            connections={connections.filter(
              (item) => !dismissedTargets.has(item.note.id),
            )}
            onOpenNote={onJumpToNote}
            onIgnore={onIgnoreConnection}
          />
        </div>
      </div>

      {spotlightOpen && spotlightReady && !focusMode && (
        <ConceptSpotlight
          recognized={recognizedConcepts}
          candidates={conceptCandidates}
          onOpenConcept={handleOpenSpotlightConcept}
          onCreateConcept={onCreateConcept}
          onOpenAll={handleOpenFullConcepts}
          onOpenMap={onOpenKnowledgeMap}
          onClose={handleCloseSpotlight}
        />
      )}

      {note.rawMarkdown && (
        <RawSourceDialog
          open={rawOpen}
          markdown={note.rawMarkdown}
          onClose={() => setRawOpen(false)}
        />
      )}

      {slash && (
        <SlashMenu
          items={slashItems}
          activeIndex={slashIndex}
          position={{ left: slash.left, top: slash.top }}
          query={slash.query}
          onHover={setSlashIndex}
          onPick={runSlashItem}
        />
      )}

      {glossaryEntry && (
        <GlossaryCard
          key={glossaryEntry.key}
          entry={glossaryEntry}
          anchor={glossaryAnchor}
          relatedNotes={glossaryRelatedNotes}
          onClose={() => {
            setGlossaryEntry(null)
            setGlossaryAnchor(null)
          }}
          onSelectRelated={setGlossaryEntry}
          onInsert={handleInsertGlossary}
          onOpenFormulas={handleOpenConceptFormulas}
          onJumpToNote={(noteId, term) => {
            setGlossaryEntry(null)
            setGlossaryAnchor(null)
            onJumpToNote(noteId, term)
          }}
        />
      )}

      {formulaOpen && (
        <FormulaPicker
          initialConcept={formulaConcept}
          onClose={() => {
            setFormulaOpen(false)
            setFormulaConcept(null)
          }}
          onInsert={handleInsertFormula}
        />
      )}

      <NoteSnapshotsDialog
        open={snapshotsOpen}
        snapshots={snapshots}
        courseTitleById={new Map([[note.courseId, courseTitle]])}
        onClose={() => setSnapshotsOpen(false)}
        onChanged={() => setSnapshots(readConflictSnapshots(note.id))}
        onCreated={(noteId, courseId) => {
          setSnapshotsOpen(false)
          onOpenNote?.(noteId, courseId)
        }}
      />
    </div>
  )
}
