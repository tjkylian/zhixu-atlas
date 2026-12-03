import { useEffect, useMemo, useRef, useState } from 'react'
import brandMark from '../assets/brand/zhixu-atlas-mark.png'
import type { Course, Note } from '../types/models'
import { cn, makeSnippet } from '../lib/utils'
import {
  IconArchive,
  IconChevron,
  IconClose,
  IconFootprint,
  IconGraph,
  IconHome,
  IconInfo,
  IconKeyboard,
  IconPanelLeft,
  IconPencil,
  IconPlus,
  IconSearch,
  IconStar,
  IconTrash,
} from './icons'

interface SidebarProps {
  courses: Course[]
  notes: Note[]
  activeCourseId: string | null
  activeNoteId: string | null
  query: string
  open: boolean
  homeActive: boolean
  /** 语境英语模块是否正在展示 */
  englishActive: boolean
  /** 语境待复习数量（真实学习记录） */
  englishDueCount: number
  /** 错题本待复习数量（真实数据） */
  mistakeReviewCount: number
  /** 收藏数量（真实数据） */
  favoriteCount: number
  onGoHome: () => void
  onOpenEnglish: () => void
  onOpenFavorites: () => void
  onOpenFootprint: () => void
  onOpenAbout: () => void
  onQueryChange: (value: string) => void
  onSelectCourse: (courseId: string) => void
  onCreateCourse: (title: string) => void
  onRenameCourse: (courseId: string, title: string) => void
  onRequestDeleteCourse: (course: Course) => void
  onSelectNote: (note: Note) => void
  onCreateNote: () => void
  onRequestDeleteNote: (note: Note) => void
  onOpenMistakes: () => void
  onOpenBackup: () => void
  onOpenKnowledgeMap: () => void
  onClose: () => void
}

const RAIL_STORAGE_KEY = 'zhixu-atlas:rail'
const COURSES_COLLAPSED_KEY = 'zhixu-atlas:sidebar-courses-collapsed'
const NOTES_COLLAPSED_KEY = 'zhixu-atlas:sidebar-notes-collapsed'

function readRailPreference(): boolean {
  try {
    return window.localStorage.getItem(RAIL_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function readCollapsedPreference(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function persistCollapsed(key: string, collapsed: boolean) {
  try {
    window.localStorage.setItem(key, collapsed ? '1' : '0')
  } catch {
    // 本地存储不可用时只影响本次会话
  }
}

function indexLabel(value: number): string {
  return String(value).padStart(2, '0')
}

export function Sidebar({
  courses,
  notes,
  activeCourseId,
  activeNoteId,
  query,
  open,
  homeActive,
  englishActive,
  englishDueCount,
  mistakeReviewCount,
  favoriteCount,
  onGoHome,
  onOpenEnglish,
  onOpenFavorites,
  onOpenFootprint,
  onOpenAbout,
  onQueryChange,
  onSelectCourse,
  onCreateCourse,
  onRenameCourse,
  onRequestDeleteCourse,
  onSelectNote,
  onCreateNote,
  onRequestDeleteNote,
  onOpenMistakes,
  onOpenBackup,
  onOpenKnowledgeMap,
  onClose,
}: SidebarProps) {
  const [creating, setCreating] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [rail, setRail] = useState(readRailPreference)
  /** 课程与笔记列表可独立折叠，状态写入本机，刷新后保持 */
  const [coursesCollapsed, setCoursesCollapsed] = useState(() =>
    readCollapsedPreference(COURSES_COLLAPSED_KEY),
  )
  const [notesCollapsed, setNotesCollapsed] = useState(() =>
    readCollapsedPreference(NOTES_COLLAPSED_KEY),
  )
  const asideRef = useRef<HTMLElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  // 收起时把侧栏移出键盘焦点顺序，避免 Tab 落入屏幕外的导航
  useEffect(() => {
    const aside = asideRef.current
    if (!aside) return
    const media = window.matchMedia('(max-width: 1023px)')
    const syncInert = () => {
      if (media.matches && !open) {
        aside.setAttribute('inert', '')
      } else {
        aside.removeAttribute('inert')
      }
    }
    syncInert()
    media.addEventListener('change', syncInert)
    return () => media.removeEventListener('change', syncInert)
  }, [open])

  // 打开时焦点移入侧栏，关闭时还给触发按钮
  useEffect(() => {
    const aside = asideRef.current
    if (!aside) return
    if (!window.matchMedia('(max-width: 1023px)').matches) return
    if (open) {
      returnFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      const frame = requestAnimationFrame(() => {
        const focusables = Array.from(
          aside.querySelectorAll<HTMLElement>(
            'button, input, a[href], [tabindex]',
          ),
        )
        focusables
          .find(
            (element) =>
              element.offsetParent !== null &&
              !element.hasAttribute('disabled'),
          )
          ?.focus()
      })
      return () => cancelAnimationFrame(frame)
    }
    returnFocusRef.current?.focus()
    returnFocusRef.current = null
  }, [open])

  // 抽屉打开时把键盘焦点限制在侧栏内，并支持 Esc 关闭
  useEffect(() => {
    if (!open) return
    const aside = asideRef.current
    if (!aside) return
    if (!window.matchMedia('(max-width: 1023px)').matches) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const focusables = Array.from(
        aside.querySelectorAll<HTMLElement>(
          'button, input, a[href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter(
        (element) =>
          element.offsetParent !== null &&
          !element.hasAttribute('disabled') &&
          element.getAttribute('aria-hidden') !== 'true',
      )
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null
      if (!active || !aside.contains(active)) {
        event.preventDefault()
        first.focus()
        return
      }
      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown, true)
    return () => document.removeEventListener('keydown', handleKeyDown, true)
  }, [open, onClose])

  const newInputRef = useRef<HTMLInputElement>(null)
  const editInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (creating) newInputRef.current?.focus()
  }, [creating])

  useEffect(() => {
    if (editingCourseId) {
      editInputRef.current?.focus()
      editInputRef.current?.select()
    }
  }, [editingCourseId])

  function toggleRail() {
    setRail((value) => {
      const next = !value
      try {
        window.localStorage.setItem(RAIL_STORAGE_KEY, next ? '1' : '0')
      } catch {
        // 本地存储不可用时只影响本次会话
      }
      return next
    })
  }

  const courseTitleById = useMemo(() => {
    const map = new Map<string, string>()
    courses.forEach((course) => map.set(course.id, course.title))
    return map
  }, [courses])

  const activeNotes = useMemo(
    () =>
      notes
        .filter((note) => note.courseId === activeCourseId)
        .sort((a, b) => a.createdAt - b.createdAt),
    [notes, activeCourseId],
  )

  const trimmedQuery = query.trim().toLowerCase()
  const searchResults = useMemo(() => {
    if (!trimmedQuery) return []
    return notes
      .filter((note) =>
        `${note.title}\n${note.text}`.toLowerCase().includes(trimmedQuery),
      )
      .sort((a, b) => b.updatedAt - a.updatedAt)
  }, [notes, trimmedQuery])

  const activeCourse = courses.find((course) => course.id === activeCourseId) ?? null

  function toggleCourses() {
    setCoursesCollapsed((value) => {
      const next = !value
      persistCollapsed(COURSES_COLLAPSED_KEY, next)
      return next
    })
  }

  function toggleNotes() {
    setNotesCollapsed((value) => {
      const next = !value
      persistCollapsed(NOTES_COLLAPSED_KEY, next)
      return next
    })
  }

  function startCreating() {
    setCoursesCollapsed((value) => {
      if (!value) return value
      persistCollapsed(COURSES_COLLAPSED_KEY, false)
      return false
    })
    setNewTitle('')
    setCreating(true)
  }

  function submitNewCourse() {
    const title = newTitle.trim()
    if (!title) {
      newInputRef.current?.focus()
      return
    }
    onCreateCourse(title)
    setNewTitle('')
    setCreating(false)
  }

  function beginRename(course: Course) {
    setDraftTitle(course.title)
    setEditingCourseId(course.id)
  }

  function commitRename() {
    if (!editingCourseId) return
    const title = draftTitle.trim()
    if (title) onRenameCourse(editingCourseId, title)
    setEditingCourseId(null)
    setDraftTitle('')
  }

  return (
    <aside
      ref={asideRef}
      className={cn(
        'fixed inset-y-0 left-0 z-30 flex w-[288px] shrink-0 flex-col border-r-2 border-ink bg-sidebar transition-[transform,width] duration-300 ease-out lg:static lg:z-auto lg:translate-x-0',
        rail ? 'lg:w-[68px]' : 'lg:w-[272px]',
        open ? 'translate-x-0 shadow-float lg:shadow-none' : '-translate-x-full',
      )}
      aria-label="课程与笔记侧栏"
    >
      <div
        className={cn(
          'flex items-start gap-3 px-4 pb-4 pt-5',
          rail && 'lg:flex-col lg:items-center lg:gap-2 lg:px-0',
        )}
      >
        <img
          src={brandMark}
          alt=""
          title="知序 ATLAS"
          className="h-10 w-10 shrink-0 object-contain"
        />
        <div className={cn('min-w-0 flex-1', rail && 'lg:hidden')}>
          <div className="flex items-baseline gap-2">
            <span className="editorial-title text-[18px] text-ink">知序</span>
            <span className="bg-yellow px-1 py-px font-mono text-[12px] tracking-[0.2em] text-ink">
              ATLAS
            </span>
          </div>
          <p className="mt-1 font-mono text-[12px] tracking-[0.06em] text-ink-muted">
            课程 · 笔记 · 图版
          </p>
        </div>
        <button
          type="button"
          onClick={toggleRail}
          aria-label={rail ? '展开侧栏' : '收起侧栏'}
          title={rail ? '展开侧栏' : '收起侧栏'}
          className="-mr-1 hidden rounded-md p-1.5 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink lg:block"
        >
          <IconPanelLeft size={15} className={rail ? 'rotate-180' : undefined} />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭侧栏"
          className="-mr-1 rounded-md p-1.5 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink lg:hidden"
        >
          <IconClose size={16} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
      <nav className="px-3 pb-2">
        <button
          type="button"
          onClick={onGoHome}
          aria-current={homeActive ? 'page' : undefined}
          className={cn(
            'group flex w-full items-center gap-2.5 rounded-none min-h-[42px] px-2.5 py-2.5 text-[14px] transition-colors',
            rail && 'lg:justify-center lg:px-0',
            homeActive
              ? 'bg-ink text-paper'
              : 'text-ink-soft hover:bg-yellow/30',
          )}
        >
          <IconHome size={14} />
          <span className={cn(rail && 'lg:hidden')}>首页</span>
          <span
            className={cn(
              'ml-auto font-mono text-[12.5px] tracking-[0.14em]',
              homeActive ? 'text-yellow' : 'text-ink-muted/70',
              rail && 'lg:hidden',
            )}
          >
            01
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenKnowledgeMap}
          className={cn(
            'group mt-0.5 flex w-full items-center gap-2.5 rounded-none min-h-[42px] px-2.5 py-2.5 text-[14px] text-ink-soft transition-colors hover:bg-yellow/30',
            rail && 'lg:justify-center lg:px-0',
          )}
        >
          <IconGraph size={14} />
          <span className={cn(rail && 'lg:hidden')}>知识脉络</span>
          <span
            className={cn(
              'ml-auto font-mono text-[12.5px] tracking-[0.14em] text-klein',
              rail && 'lg:hidden',
            )}
          >
            02
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenMistakes}
          className={cn(
            'group mt-0.5 flex w-full items-center gap-2.5 rounded-none min-h-[42px] px-2.5 py-2.5 text-[14px] text-ink-soft transition-colors hover:bg-yellow/30',
            rail && 'lg:justify-center lg:px-0',
          )}
        >
          <IconArchive size={14} />
          <span className={cn(rail && 'lg:hidden')}>错题本</span>
          <span
            className={cn(
              'ml-auto font-mono text-[12.5px] tracking-[0.14em]',
              mistakeReviewCount > 0 ? 'text-vermilion' : 'text-ink-muted/70',
              rail && 'lg:hidden',
            )}
          >
            {mistakeReviewCount > 0 ? mistakeReviewCount : '03'}
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenEnglish}
          aria-current={englishActive ? 'page' : undefined}
          className={cn(
            'group mt-0.5 flex w-full items-center gap-2.5 rounded-none min-h-[42px] px-2.5 py-2.5 text-[14px] transition-colors',
            rail && 'lg:justify-center lg:px-0',
            englishActive ? 'bg-klein text-paper' : 'text-ink-soft hover:bg-yellow/30',
          )}
        >
          <IconKeyboard size={14} />
          <span className={cn(rail && 'lg:hidden')}>语境英语</span>
          <span
            className={cn(
              'ml-auto font-mono text-[12.5px] tracking-[0.14em]',
              englishActive
                ? 'text-yellow'
                : englishDueCount > 0
                  ? 'text-vermilion'
                  : 'text-ink-muted/70',
              rail && 'lg:hidden',
            )}
          >
            {englishDueCount > 0 ? englishDueCount : '04'}
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenFavorites}
          className={cn(
            'group mt-0.5 flex w-full items-center gap-2.5 rounded-none min-h-[42px] px-2.5 py-2.5 text-[14px] text-ink-soft transition-colors hover:bg-yellow/30',
            rail && 'lg:justify-center lg:px-0',
          )}
        >
          <IconStar size={14} />
          <span className={cn(rail && 'lg:hidden')}>收藏</span>
          <span
            className={cn(
              'ml-auto font-mono text-[12.5px] tracking-[0.14em]',
              favoriteCount > 0 ? 'text-vermilion' : 'text-ink-muted/70',
              rail && 'lg:hidden',
            )}
          >
            {favoriteCount > 0 ? favoriteCount : '05'}
          </span>
        </button>
      </nav>

      <div className={cn('px-3 pb-3', rail && 'lg:hidden')}>
        <div className="relative">
          <IconSearch
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="搜索笔记标题与正文"
            aria-label="搜索笔记"
            className="h-10 w-full border-2 border-ink/70 bg-transparent pl-8 pr-8 text-[14px] text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-klein focus:bg-surface max-lg:h-11 max-lg:text-[16px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="清空搜索"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink"
            >
              <IconClose size={12} />
            </button>
          )}
        </div>
      </div>

      <div
        className={cn(
          'px-1.5 pb-4',
          rail && 'lg:hidden',
        )}
      >
        {trimmedQuery ? (
          <>
            <div className="flex items-center justify-between px-3 pb-1.5 pt-1">
              <span className="label-index">搜索结果</span>
              <span className="font-mono text-[12.5px] tabular-nums text-ink-muted">
                {indexLabel(searchResults.length)}
              </span>
            </div>
            {searchResults.length === 0 ? (
              <p className="px-3 py-3 text-[13px] leading-relaxed text-ink-muted">
                没有匹配「{query.trim()}」的笔记。
              </p>
            ) : (
              <div className="space-y-0.5">
                {searchResults.map((note, index) => (
                  <div
                    key={note.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectNote(note)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') onSelectNote(note)
                    }}
                    className={cn(
                      'stagger-item group cursor-pointer rounded-none px-3 py-2 transition-colors',
                      `stagger-${Math.min(index + 1, 6)}`,
                      note.id === activeNoteId
                        ? 'bg-yellow/35'
                        : 'hover:bg-yellow/25',
                    )}
                  >
                    <p className="truncate text-[14.5px] font-medium text-ink">
                      {note.title.trim() || '未命名笔记'}
                    </p>
                    <p className="mt-0.5 truncate text-[12.5px] text-ink-muted">
                      <span className="text-klein/90">
                        {courseTitleById.get(note.courseId) ?? '未知课程'}
                      </span>
                      <span className="mx-1 text-line">·</span>
                      {makeSnippet(note.text, 34) || '空白笔记'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 px-3 pb-1.5 pt-1">
              <button
                type="button"
                onClick={toggleCourses}
                aria-expanded={!coursesCollapsed}
                aria-controls="sidebar-courses"
                title={coursesCollapsed ? '展开课程列表' : '折叠课程列表'}
                className="flex min-h-[36px] flex-1 items-center gap-1.5 text-left text-ink-muted transition-colors hover:text-ink"
              >
                <IconChevron
                  size={13}
                  className={cn(
                    'shrink-0 transition-transform duration-200',
                    coursesCollapsed ? '-rotate-90' : 'rotate-0',
                  )}
                />
                <span className="label-index">
                  课程{courses.length > 0 ? ` · ${courses.length}` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={startCreating}
                aria-label="新建课程"
                title="新建课程"
                className="rounded-md p-1 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink"
              >
                <IconPlus size={14} />
              </button>
            </div>

            <div id="sidebar-courses">
              {!coursesCollapsed && (
                <>

            {creating && (
              <form
                className="px-2 pb-1"
                onSubmit={(event) => {
                  event.preventDefault()
                  submitNewCourse()
                }}
              >
                <input
                  ref={newInputRef}
                  value={newTitle}
                  onChange={(event) => setNewTitle(event.target.value)}
                  onBlur={() => {
                    if (!newTitle.trim()) setCreating(false)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      setNewTitle('')
                      setCreating(false)
                    }
                  }}
                  placeholder="课程名称，回车创建"
                  aria-label="新课程名称"
                  className="h-10 w-full rounded-md border border-ink/60 bg-surface px-2 text-[14px] text-ink outline-none placeholder:text-ink-muted max-lg:h-11 max-lg:text-[16px]"
                />
              </form>
            )}

            {courses.length === 0 && !creating && (
              <div className="px-3 py-3">
                <p className="text-[13px] leading-relaxed text-ink-muted">
                  还没有课程。点击右上角 + 创建你的第一门课。
                </p>
              </div>
            )}

            <div className="space-y-0.5">
              {courses.map((course, index) => {
                const isActive = course.id === activeCourseId
                const isEditing = editingCourseId === course.id
                return (
                  <div
                    key={course.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (!isEditing) onSelectCourse(course.id)
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !isEditing) onSelectCourse(course.id)
                    }}
                    className={cn(
                      'group relative flex cursor-pointer items-center gap-2 rounded-none py-2 pl-2.5 pr-1.5 transition-colors',
                      isActive ? 'bg-yellow/35' : 'hover:bg-yellow/25',
                    )}
                  >
                    {isActive && (
                      <span className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-klein" />
                    )}
                    <span
                      className={cn(
                        'w-5 shrink-0 font-mono text-[12.5px] tabular-nums transition-colors',
                        isActive ? 'text-ink' : 'text-ink-muted/60',
                      )}
                    >
                      {indexLabel(index + 1)}
                    </span>
                    <span
                      className={cn(
                        'h-1 w-1 shrink-0 rounded-full transition-colors',
                        isActive ? 'bg-klein-dark' : 'bg-line',
                      )}
                    />
                    {isEditing ? (
                      <input
                        ref={editInputRef}
                        value={draftTitle}
                        onChange={(event) => setDraftTitle(event.target.value)}
                        onClick={(event) => event.stopPropagation()}
                        onBlur={commitRename}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            event.currentTarget.blur()
                          }
                          if (event.key === 'Escape') {
                            setDraftTitle(course.title)
                            event.currentTarget.blur()
                          }
                        }}
                        aria-label="课程名称"
                        className="min-w-0 flex-1 rounded border border-klein/70 bg-surface px-1.5 py-0.5 text-[14.5px] text-ink outline-none max-lg:text-[16px]"
                      />
                    ) : (
                      <span className="min-w-0 flex-1 truncate text-[14.5px] text-ink">
                        {course.title}
                      </span>
                    )}
                    {course.source === 'sample' && !isEditing && (
                      <span className="shrink-0 rounded bg-surface/70 px-1 py-px font-mono text-[12px] text-ink ring-1 ring-inset ring-ink/20">
                        示例
                      </span>
                    )}
                    <div
                      className={cn(
                        'shrink-0 items-center gap-0.5',
                        isActive ? 'flex lg:hidden' : 'hidden',
                        'lg:group-hover:flex',
                      )}
                    >
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          beginRename(course)
                        }}
                        aria-label={`重命名课程 ${course.title}`}
                        title="重命名"
                        className="rounded p-1 text-ink-muted transition-colors hover:bg-surface hover:text-ink"
                      >
                        <IconPencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onRequestDeleteCourse(course)
                        }}
                        aria-label={`删除课程 ${course.title}`}
                        title="删除课程"
                        className="rounded p-1 text-ink-muted transition-colors hover:bg-surface hover:text-vermillion"
                      >
                        <IconTrash size={13} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

                </>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 px-3 pb-1.5">
              <button
                type="button"
                onClick={toggleNotes}
                aria-expanded={!notesCollapsed}
                aria-controls="sidebar-notes"
                title={notesCollapsed ? '展开笔记列表' : '折叠笔记列表'}
                className="flex min-h-[36px] flex-1 items-center gap-1.5 text-left text-ink-muted transition-colors hover:text-ink"
              >
                <IconChevron
                  size={13}
                  className={cn(
                    'shrink-0 transition-transform duration-200',
                    notesCollapsed ? '-rotate-90' : 'rotate-0',
                  )}
                />
                <span className="label-index">
                  笔记{activeCourse ? ` · ${activeNotes.length}` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={onCreateNote}
                disabled={!activeCourse}
                aria-label="新建笔记"
                title={activeCourse ? '新建笔记' : '请先创建课程'}
                className="rounded-md p-1 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <IconPlus size={14} />
              </button>
            </div>

            <div id="sidebar-notes">
              {!notesCollapsed && (
                <>

            {activeCourse && activeNotes.length === 0 && (
              <div className="px-3 py-2">
                <p className="text-[13px] leading-relaxed text-ink-muted">
                  这门课还没有笔记。
                </p>
                <button
                  type="button"
                  onClick={onCreateNote}
                  className="mt-2 rounded-md bg-surface px-2.5 py-1 text-[13px] text-ink-soft ring-1 ring-inset ring-line transition-colors hover:ring-ink/40"
                >
                  写第一篇笔记
                </button>
              </div>
            )}

            <div className="space-y-0.5">
              {activeNotes.map((note, index) => {
                const isActive = note.id === activeNoteId
                return (
                  <div
                    key={note.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectNote(note)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') onSelectNote(note)
                    }}
                    className={cn(
                      'group relative cursor-pointer rounded-none py-2 pl-2.5 pr-9 transition-colors',
                      isActive ? 'bg-yellow/35' : 'hover:bg-yellow/25',
                    )}
                  >
                    {isActive && (
                      <span className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-klein" />
                    )}
                    <p className="flex items-baseline gap-2 text-[14.5px] font-medium text-ink">
                      <span
                        className={cn(
                          'shrink-0 font-mono text-[12px] tabular-nums',
                          isActive ? 'text-ink/80' : 'text-ink-muted/55',
                        )}
                      >
                        {indexLabel(index + 1)}
                      </span>
                      <span className="truncate">
                        {note.title.trim() || '未命名笔记'}
                      </span>
                    </p>
                    <p className="mt-0.5 truncate pl-5 text-[12.5px] text-ink-muted">
                      {makeSnippet(note.text, 40) || '空白笔记'}
                    </p>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        onRequestDeleteNote(note)
                      }}
                      aria-label={`删除笔记 ${note.title || '未命名笔记'}`}
                      title="删除笔记"
                      className={cn(
                        'absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-muted transition-colors hover:bg-surface hover:text-vermillion',
                        isActive
                          ? 'opacity-100 lg:pointer-events-none lg:opacity-0 lg:group-hover:pointer-events-auto lg:group-hover:opacity-100'
                          : 'pointer-events-none opacity-0 lg:group-hover:pointer-events-auto lg:group-hover:opacity-100',
                      )}
                    >
                      <IconTrash size={13} />
                    </button>
                  </div>
                )
              })}
            </div>
              </>
            )}
            </div>
          </>
        )}
      </div>
      </div>

      <div className="border-t-2 border-ink px-3 pb-2 pt-2">
        <button
          type="button"
          onClick={onOpenFootprint}
          className={cn(
            'flex w-full items-center gap-2 rounded-none min-h-[38px] px-2.5 py-2 text-[13px] text-ink-muted transition-colors hover:bg-yellow/25 hover:text-ink',
            rail && 'lg:justify-center lg:px-0',
          )}
        >
          <IconFootprint size={13} />
          <span className={cn(rail && 'lg:hidden')}>知识足迹</span>
          <span className={cn('ml-auto text-[11.5px]', rail && 'lg:hidden')}>
            真实记录
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenAbout}
          className={cn(
            'mt-0.5 flex w-full items-center gap-2 rounded-none min-h-[38px] px-2.5 py-2 text-[13px] text-ink-muted transition-colors hover:bg-yellow/25 hover:text-ink',
            rail && 'lg:justify-center lg:px-0',
          )}
        >
          <IconInfo size={13} />
          <span className={cn(rail && 'lg:hidden')}>关于知序</span>
          <span className={cn('ml-auto text-[11.5px]', rail && 'lg:hidden')}>
            v0.1.0
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenBackup}
          aria-label="数据备份"
          className={cn(
            'flex w-full items-center gap-2 rounded-none min-h-[42px] px-2.5 py-2.5 text-[14px] text-ink-soft transition-colors hover:bg-yellow/25',
            rail && 'lg:justify-center lg:px-0',
          )}
        >
          <IconArchive size={14} />
          <span className={cn(rail && 'lg:hidden')}>数据备份</span>
          <span
            className={cn(
              'ml-auto font-mono text-[12.5px] tracking-[0.06em] text-ink-muted',
              rail && 'lg:hidden',
            )}
          >
            导出 · 恢复
          </span>
        </button>
      </div>

      <div
        className={cn(
          'px-4 pb-3 text-[12.5px] leading-relaxed text-ink-muted',
          rail && 'lg:hidden',
        )}
      >
        内容保存在本机浏览器，不会上传。本地存储不等于云同步，建议定期导出备份。
      </div>
    </aside>
  )
}

