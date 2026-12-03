import { useEffect, useMemo, useState } from 'react'
import type { Concept, Course, Note, RecentVisit, Relation } from '../types/models'
import {
  KNOWLEDGE_PLATES,
  courseTone,
  matchPlate,
  type PlateId,
} from '../lib/knowledgePlates'
import {
  localDateKey,
  msUntilNextLocalMidnight,
  pickDailyConcept,
} from '../lib/daily'
import {
  BUILT_IN_TOTAL,
  builtInCourseId,
  builtInNodeId,
  findBuiltInNode,
  findBuiltInNodeByName,
} from '../lib/atlas'
import brandMark from '../assets/brand/zhixu-atlas-mark.png'
import { cn, formatRelativeTime, makeSnippet } from '../lib/utils'
import { KnowledgePlate } from './KnowledgePlate'
import { MathText } from './MathText'
import {
  IconArchive,
  IconGraph,
  IconImport,
  IconMenu,
  IconSearch,
  IconShuffle,
  IconStar,
  IconStarFilled,
} from './icons'

interface HomeViewProps {
  recentNotes: Note[]
  courseTitleById: Map<string, string>
  courses: Course[]
  notes: Note[]
  concepts: Concept[]
  relations: Relation[]
  mistakeCount: number
  mistakeReviewCount: number
  recentNoteVisit: RecentVisit | null
  recentConceptVisit: RecentVisit | null
  recentEnglishVisit: RecentVisit | null
  favoriteCount: number
  onResumeNote: () => void
  onResumeConcept: () => void
  onResumeEnglish: () => void
  onOpenFavorites: () => void
  onOpenFootprint: () => void
  onOpenAbout: () => void
  onQuickNote: () => void
  onOpenImport: () => void
  onOpenNote: (note: Note) => void
  onOpenSidebar: () => void
  onOpenKnowledgeMap: () => void
  onOpenMistakes: () => void
  onOpenCourseWeave: (courseId: string) => void
  onSelectConcept: (conceptId: string, courseId: string | null) => void
  onOpenSearch: () => void
}

interface PlateEntry {
  key: string
  plateId: PlateId
  courseTitle: string
  tone: string
  name: string
  concept?: Concept
  note?: Note
}

function formatDay(timestamp: number): string {
  const date = new Date(timestamp)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${month}.${day}`
}

function indexLabel(value: number): string {
  return String(value).padStart(2, '0')
}

/**
 * 首页：知序 ATLAS 的海报式卷首。
 *
 * 构图由粗黑标题、非对称网格、几何色块与真实学科图版组成；
 * 随手记与导入始终是第一入口，最近册页与课程卷宗保持清晰可读。
 */
export function HomeView({
  recentNotes,
  courseTitleById,
  courses,
  notes,
  concepts,
  relations,
  mistakeCount,
  mistakeReviewCount,
  recentNoteVisit,
  recentConceptVisit,
  recentEnglishVisit,
  favoriteCount,
  onResumeNote,
  onResumeConcept,
  onResumeEnglish,
  onOpenFavorites,
  onOpenFootprint,
  onOpenAbout,
  onQuickNote,
  onOpenImport,
  onOpenNote,
  onOpenSidebar,
  onOpenKnowledgeMap,
  onOpenMistakes,
  onOpenCourseWeave,
  onSelectConcept,
  onOpenSearch,
}: HomeViewProps) {
  const courseIndex = useMemo(() => {
    const map = new Map<string, number>()
    courses.forEach((course, index) => map.set(course.id, index))
    return map
  }, [courses])

  /** 每张图版只出现一次：概念优先，其次按真实笔记标题匹配主题 */
  const plateEntries = useMemo<PlateEntry[]>(() => {
    const used = new Set<PlateId>()
    const result: PlateEntry[] = []

    const orderedConcepts = [...concepts].sort((a, b) => {
      const courseA = courseIndex.get(a.courseId ?? '') ?? 99
      const courseB = courseIndex.get(b.courseId ?? '') ?? 99
      return (
        courseA - courseB ||
        b.noteIds.length - a.noteIds.length ||
        b.updatedAt - a.updatedAt
      )
    })
    orderedConcepts.forEach((concept) => {
      const courseTitle = courseTitleById.get(concept.courseId ?? '') ?? '未分类'
      const plateId = matchPlate(concept.name, courseTitle)
      if (!plateId || used.has(plateId)) return
      used.add(plateId)
      result.push({
        key: `concept-${concept.id}`,
        plateId,
        courseTitle,
        tone: courseTone(courseIndex.get(concept.courseId ?? '') ?? 0),
        name: concept.name,
        concept,
      })
    })

    // 还没有概念时，用真实笔记标题匹配主题，让第一屏也有可核对的知识图形。
    const orderedNotes = [...notes].sort((a, b) => b.updatedAt - a.updatedAt)
    orderedNotes.forEach((note) => {
      const title = note.title.trim()
      if (!title) return
      const courseTitle = courseTitleById.get(note.courseId) ?? '未分类'
      const plateId = matchPlate(title, courseTitle)
      if (!plateId || used.has(plateId)) return
      used.add(plateId)
      result.push({
        key: `note-${note.id}`,
        plateId,
        courseTitle,
        tone: courseTone(courseIndex.get(note.courseId) ?? 0),
        name: title,
        note,
      })
    })

    return result
  }, [concepts, notes, courseIndex, courseTitleById])

  const volumes = courses
    .map((course, index) => {
      const courseNotes = notes
        .filter((note) => note.courseId === course.id)
        .sort((a, b) => b.updatedAt - a.updatedAt)
      const courseConcepts = concepts.filter(
        (concept) => concept.courseId === course.id,
      )
      const firstPlate = courseConcepts
        .map((concept) => matchPlate(concept.name, course.title))
        .find((plateId): plateId is PlateId => Boolean(plateId))
      return {
        course,
        folio: indexLabel(index + 1),
        tone: courseTone(index),
        noteCount: courseNotes.length,
        conceptCount: courseConcepts.length,
        plateId: firstPlate ?? null,
        latest: courseNotes[0] ?? null,
      }
    })
    .filter((volume) => volume.noteCount > 0 || volume.conceptCount > 0)

  const visibleVolumes = volumes.slice(0, 6)
  const hiddenVolumes = volumes.length - visibleVolumes.length

  const [feature, ...restPlates] = plateEntries
  const secondary = restPlates.slice(0, 2)
  const featureDef = feature ? KNOWLEDGE_PLATES[feature.plateId] : null

  const openEntry = (entry: PlateEntry) => {
    if (entry.note) {
      onOpenNote(entry.note)
      return
    }
    if (entry.concept) {
      onSelectConcept(entry.concept.id, entry.concept.courseId)
    }
  }

  const userConcepts = useMemo(
    () => concepts.filter((concept) => !concept.id.startsWith('sample-')),
    [concepts],
  )
  const userPlates = useMemo(
    () =>
      plateEntries.filter((entry) =>
        entry.concept
          ? !entry.concept.id.startsWith('sample-')
          : entry.note
            ? entry.note.source !== 'sample' && !entry.note.id.startsWith('sample-')
            : false,
      ),
    [plateEntries],
  )

  /** 统计口径：我的内容、内置示例与系统知识分开，避免把示例当成个人成果 */
  const userRelations = relations.filter(
    (relation) =>
      !relation.fromConceptId.startsWith('sample-') &&
      !relation.toConceptId.startsWith('sample-'),
  )
  const userCourseCount = courses.filter((course) => course.source !== 'sample').length
  const sampleCourseCount = courses.length - userCourseCount

  const counts = [
    {
      label: '我的概念',
      value: userConcepts.length,
      hint: '只统计你创建的概念，内置示例不计入',
    },
    {
      label: '我的图版',
      value: userPlates.length,
      hint: '由你的概念或笔记匹配出的图版',
    },
    {
      label: '内置知识',
      value: BUILT_IN_TOTAL,
      hint: '已核对来源的内置条目，按学科门类统一组织',
    },
    { label: '关联', value: userRelations.length, hint: '你建立的概念关联，示例关联不计入' },
    {
      label: '课程',
      value: courses.length,
      hint: `你的课程 ${userCourseCount} 门，内置示例 ${sampleCourseCount} 门`,
    },
  ]

  // 每日一瞥：按本地日期稳定推荐；「换一个」只在本次浏览中切换
  const [todayKey, setTodayKey] = useState(() => localDateKey())
  const [dailyOffset, setDailyOffset] = useState(0)
  useEffect(() => {
    const timer = window.setTimeout(
      () => setTodayKey(localDateKey()),
      msUntilNextLocalMidnight(),
    )
    return () => window.clearTimeout(timer)
  }, [todayKey])
  useEffect(() => {
    setDailyOffset(0)
  }, [todayKey])
  const daily = useMemo(
    () => pickDailyConcept(todayKey, dailyOffset),
    [todayKey, dailyOffset],
  )

  const resumeEntries = [
    {
      key: 'note' as const,
      tag: '笔记',
      visit: recentNoteVisit,
      onClick: onResumeNote,
    },
    {
      key: 'concept' as const,
      tag: '知识点',
      visit: recentConceptVisit,
      onClick: onResumeConcept,
    },
    {
      key: 'english' as const,
      tag: '英语',
      visit: recentEnglishVisit,
      onClick: onResumeEnglish,
    },
  ].filter((entry) => entry.visit)

  /** 卡片上的类型、所属课程与说明都来自真实位置记录 */
  function resumeMeta(entry: (typeof resumeEntries)[number]) {
    const visit = entry.visit!
    if (entry.key === 'english') {
      return {
        tag: '英语',
        course:
          visit.subId === 'flow' ? '语境英语 · 快速判断' : '语境英语 · 逐字输入',
        hint: '上一次的练习位置',
      }
    }
    if (entry.key === 'concept') {
      // 归属解析只用稳定 ID 与真实数据：内置概念按学科，个人概念按课程。
      const builtIn =
        (visit.targetId.startsWith('kb-') ? findBuiltInNode(visit.targetId) : null) ??
        findBuiltInNodeByName(visit.label)
      if (builtIn) {
        return {
          tag: '知识点',
          course: builtIn.subject.trim() || '未分类',
          hint: '上一次查看的概念',
        }
      }
      const concept = concepts.find((item) => item.id === visit.targetId)
      if (concept) {
        const course = concept.courseId
          ? courseTitleById.get(concept.courseId)
          : null
        return {
          tag: '知识点',
          course: course?.trim() || '未分类',
          hint: '上一次查看的概念',
        }
      }
      // 兼容旧记录：曾把内置学科写成 builtin:学科
      if (visit.subId?.startsWith('builtin:')) {
        return {
          tag: '知识点',
          course: visit.subId.slice('builtin:'.length).trim() || '未分类',
          hint: '上一次查看的概念',
        }
      }
      const course = visit.subId ? courseTitleById.get(visit.subId) : null
      return {
        tag: '知识点',
        course: course?.trim() || '未分类',
        hint: '上一次查看的概念',
      }
    }
    const course = visit.subId
      ? courseTitleById.get(visit.subId) ?? '未分类'
      : '未分类'
    return { tag: '笔记', course, hint: '上一次打开的笔记' }
  }

  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b-2 border-ink px-4 lg:hidden">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="打开课程与笔记列表"
          className="btn-icon -ml-1"
        >
          <IconMenu size={20} />
        </button>
        <img src={brandMark} alt="" className="h-6 w-6 shrink-0 object-contain" />
        <span className="font-display text-[16px] font-black tracking-[-0.02em]">知序 ATLAS</span>
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="统一搜索"
          title="搜索笔记、课程、概念与公式"
          className="btn-icon ml-auto"
        >
          <IconSearch size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1280px] pb-24">
          {/* 报头 */}
          <div className="hidden items-center justify-between gap-4 border-b-2 border-ink px-4 py-2.5 lg:flex lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src={brandMark}
                alt=""
                className="h-8 w-8 shrink-0 object-contain md:h-9 md:w-9"
              />
              <span className="font-display text-[27px] font-black leading-none tracking-[-0.05em] md:text-[31px]">
                知序
              </span>
              <span className="bg-ink px-1.5 py-1 font-mono text-[12px] tracking-[0.12em] text-paper">
                ATLAS
              </span>
              <span className="hidden text-[13px] text-ink-muted sm:inline">
                学习图鉴 · 本地优先
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-[13px] text-ink-muted">
              <button
                type="button"
                onClick={onOpenSearch}
                className="btn btn-quiet btn-sm"
              >
                <IconSearch size={14} />
                搜索
                <span className="font-mono text-[12px] text-ink-muted">Ctrl K</span>
              </button>
              <span className="hidden md:inline">
                我的概念 {indexLabel(userConcepts.length)}
              </span>
              <span className="hidden md:inline">内置 {indexLabel(BUILT_IN_TOTAL)}</span>
              <span className="bg-yellow px-1.5 py-1 font-mono text-[12px] text-ink">FIG. 00</span>
            </div>
          </div>

          {/* 卷首：非对称海报构图 */}
          <section aria-label="知识图版封面" className="relative border-b-2 border-ink">
            <div className="grid lg:grid-cols-12">
              <div className="relative overflow-hidden border-b-2 border-ink p-4 md:px-6 md:py-5 lg:col-span-8 lg:flex lg:flex-col lg:border-b-0 lg:border-r-2">
                {/* 几何构成：圆、圆弧与色块参与版面组织 */}
                <span
                  aria-hidden="true"
                  className="block-in pointer-events-none absolute -right-14 top-8 hidden h-[176px] w-[176px] rounded-full border-2 border-ink bg-yellow sm:block"
                  style={{ animationDelay: '120ms' }}
                />
                <span
                  aria-hidden="true"
                  className="block-rise pointer-events-none absolute -bottom-24 right-[48px] hidden h-[176px] w-[176px] rounded-full border-2 border-ink bg-klein lg:block"
                  style={{ animationDelay: '260ms' }}
                />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 120"
                  className="pointer-events-none absolute right-[24px] top-[196px] hidden h-[68px] w-[68px] text-ink sm:block"
                >
                  <path
                    d="M10 110 A100 100 0 0 1 110 10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path d="M10 110 H110" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" />
                </svg>

                <div className="relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 bg-vermillion" />
                    <span className="text-[13px] font-medium text-ink-soft">
                      01 / 图鉴卷首
                    </span>
                  </div>

                  <h1 className="type-hero mt-1.5 font-display text-ink">
                    把知识
                    <br />
                    画成
                    <span className="ml-[0.18em] inline-block whitespace-nowrap text-klein">
                      图版
                    </span>
                  </h1>

                  <p className="mt-2 max-w-[480px] text-balance text-[15.5px] leading-[1.65] text-ink-soft">
                    每门学科有自己的图形语言：切线、椭圆、分布、电路与数据流。
                    知序只画你真实记录的概念，不推断、不装饰无关的数据。
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-stretch gap-2.5">
                    <button
                      type="button"
                      onClick={onQuickNote}
                      aria-label="随手记"
                      className="group inline-flex min-h-[44px] items-center gap-5 border-2 border-ink bg-ink pl-5 pr-1 text-paper transition-all hover:bg-klein active:translate-x-[2px] active:translate-y-[2px]"
                    >
                      <span className="py-2 text-[16px] font-semibold">
                        随手记
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center bg-yellow text-[18px] text-ink transition-transform duration-200 group-hover:translate-x-1">
                        →
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenImport}
                      aria-label="导入并整理"
                      className="btn btn-secondary min-h-[44px]"
                    >
                      <IconImport size={16} />
                      导入并整理
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-1.5 border-t border-ink/20 pt-2.5 text-[13px] text-ink-muted">
                    {counts.map((stat) => (
                      <span
                        key={stat.label}
                        title={stat.hint}
                        className="flex cursor-help items-baseline gap-1.5"
                      >
                        <span className="text-[18px] font-semibold tabular-nums text-ink">
                          {indexLabel(stat.value)}
                        </span>
                        <span>{stat.label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="plate-ground relative flex flex-col p-3.5 md:p-4 lg:col-span-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-[13px] font-medium text-ink">
                    <span className="h-2.5 w-2.5 bg-klein" />
                    {featureDef ? `PLATE ${featureDef.folio}` : 'ATLAS 00'}
                  </span>
                  <span className="text-[12px] text-ink-muted">
                    {featureDef ? '真实内容 × 已核对图解' : '学科门类 × 知识概念'}
                  </span>
                </div>

                {feature && featureDef ? (
                  <>
                    <button
                      type="button"
                      onClick={() => openEntry(feature)}
                      className="group mt-2.5 block w-full text-left"
                    >
                      <span className="block border-2 border-ink bg-surface p-1.5 shadow-sheet transition-transform duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
                        <span className="block aspect-[21/9]">
                          <KnowledgePlate plateId={feature.plateId} />
                        </span>
                      </span>
                      <span className="mt-2 flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block text-[12px] text-ink-muted">
                            图版 · {featureDef.title} / {feature.courseTitle}
                            {feature.note ? ' · 按笔记主题' : ''}
                          </span>
                          <span className="mt-0.5 block truncate font-display text-[21px] font-black leading-tight tracking-[-0.03em] text-ink transition-colors group-hover:text-klein">
                            {feature.name}
                          </span>
                          <span className="mt-0.5 block truncate font-mono text-[12.5px] text-ink-soft">
                            图版关系 · {featureDef.formula}
                          </span>
                        </span>
                        <span className="mt-0.5 flex shrink-0 items-center gap-1 border-2 border-ink px-2 py-1.5 text-[13px] font-medium text-ink transition-colors group-hover:bg-klein group-hover:text-paper">
                          查看图解
                          <span aria-hidden>→</span>
                        </span>
                      </span>
                      <span className="mt-2 block line-clamp-2 text-[12.5px] leading-[1.65] text-ink-soft">
                        {featureDef.caption}
                      </span>
                    </button>

                    {secondary.length > 0 && (
                      <div className="mt-2 border-t border-ink/20 pt-1.5">
                        {secondary.map((entry) => {
                          const def = KNOWLEDGE_PLATES[entry.plateId]
                          return (
                            <button
                              key={entry.key}
                              type="button"
                              onClick={() => openEntry(entry)}
                              className="group flex w-full min-w-0 items-center gap-2.5 border-b border-ink/15 py-1 text-left last:border-b-0"
                            >
                              <span className="w-[60px] shrink-0 border border-ink/30 bg-surface">
                                <span className="block aspect-[16/10] overflow-hidden">
                                  <KnowledgePlate plateId={entry.plateId} detail={false} />
                                </span>
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-baseline gap-1.5">
                                  <span
                                    className="font-mono text-[12px]"
                                    style={{ color: def.accent }}
                                  >
                                    PLATE {def.folio}
                                  </span>
                                  <span className="truncate text-[12px] text-ink-muted">
                                    {def.family}
                                  </span>
                                </span>
                                <span className="mt-0.5 block truncate font-display text-[15px] font-bold text-ink transition-colors group-hover:text-klein">
                                  {entry.name}
                                </span>
                              </span>
                              <span className="shrink-0 text-[13px] font-medium text-ink-muted transition-colors group-hover:text-klein">
                                查看 →
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenKnowledgeMap}
                    className="group mt-2.5 flex min-h-[180px] w-full flex-col justify-between border-2 border-ink bg-surface p-4 text-left shadow-sheet transition-colors hover:bg-yellow/20"
                  >
                    <span className="font-mono text-[11.5px] tracking-[0.1em] text-ink-muted">
                      ATLAS · 知识图鉴
                    </span>
                    <span className="block">
                      <span className="block font-display text-[22px] font-black leading-tight tracking-[-0.03em] text-ink">
                        按学科浏览全部知识
                      </span>
                      <span className="mt-1 block text-[13px] leading-relaxed text-ink-soft">
                        内置知识与个人笔记概念统一组织；没有图解的内容以完整阅读页呈现。
                      </span>
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium text-klein">
                      打开知识脉络
                      <span aria-hidden="true">→</span>
                    </span>
                  </button>
                )}

              </div>
            </div>
          </section>

          {/* 继续学习：只显示真实访问过的位置，不占用主入口 */}
          <section aria-label="继续学习" className="border-b-2 border-ink">
            <div className="flex items-center gap-3 px-5 pt-4 md:px-7">
              <h2 className="label-index">CONTINUE / 继续学习</h2>
              <span className="h-px flex-1 bg-ink/20" />
              <span className="text-[12px] text-ink-muted">从上次的位置继续</span>
            </div>
            {resumeEntries.length === 0 ? (
              <p className="px-5 pb-4 pt-2 text-[13px] leading-relaxed text-ink-muted md:px-7">
                打开一篇笔记、查看一个概念，或开始一次英语练习后，
                这里会记住你的位置，不用重新寻找。
              </p>
            ) : (
              <div
                className={cn(
                  'mx-5 my-3.5 grid gap-px border-2 border-ink bg-ink/20 md:mx-7',
                  resumeEntries.length === 1
                    ? 'grid-cols-1'
                    : resumeEntries.length === 2
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-1 sm:grid-cols-3',
                )}
              >
                {resumeEntries.map((entry) => {
                  const meta = resumeMeta(entry)
                  const visit = entry.visit!
                  // 笔记标题可能已在其他页面修改，展示时以当前笔记为准
                  const label =
                    entry.key === 'note'
                      ? notes.find((note) => note.id === visit.targetId)?.title ||
                        visit.label
                      : visit.label
                  return (
                    <button
                      key={entry.key}
                      type="button"
                      onClick={entry.onClick}
                      aria-label={`继续学习：${meta.tag}「${label}」`}
                      className="group flex min-h-[86px] w-full items-center gap-3 bg-surface px-3.5 py-3 text-left transition-colors hover:bg-yellow/25"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex w-full items-center gap-1.5">
                          <span className="shrink-0 border border-ink/30 px-1.5 py-0.5 font-mono text-[10.5px] tracking-[0.08em] text-ink-soft">
                            {meta.tag}
                          </span>
                          <span className="truncate text-[11.5px] text-ink-soft">
                            {meta.course}
                          </span>
                          <span className="ml-auto shrink-0 text-[11px] text-ink-muted">
                            {formatRelativeTime(entry.visit!.updatedAt)}
                          </span>
                        </span>
                        <span className="mt-1 block w-full truncate text-[15px] font-semibold text-ink transition-colors group-hover:text-klein">
                          {label}
                        </span>
                        <span className="mt-0.5 block w-full truncate text-[12px] text-ink-muted">
                          {meta.hint}
                        </span>
                      </span>
                      <span className="flex min-h-[40px] shrink-0 items-center gap-1 border-2 border-ink bg-ink px-2.5 py-1 text-[12px] font-medium text-paper transition-colors group-hover:bg-klein">
                        继续学习
                        <span aria-hidden="true">→</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          <div className="grid lg:grid-cols-12">
            <div className="min-w-0 p-5 md:p-7 lg:col-span-8 lg:border-r-2 lg:border-ink">
              <section aria-label="最近的笔记">
                <div className="flex items-center gap-3">
                  <h2 className="label-index">02 / 最近册页</h2>
                  <span className="h-px flex-1 bg-ink/20" />
                  <span className="text-[13px] text-ink-muted">
                    {indexLabel(recentNotes.length)} 篇
                  </span>
                </div>

                {recentNotes.length === 0 ? (
                  <div className="mt-4 border-2 border-dashed border-ink/25 px-5 py-8">
                    <p className="font-display text-[40px] font-black leading-none tracking-[-0.05em] text-ink/20">
                      00
                    </p>
                    <p className="mt-3 text-[16px] leading-[1.7] text-ink-soft">
                      还没有笔记。随手记会替你打开第一张空白纸，第一张图版会从第一条概念开始。
                    </p>
                    <button
                      type="button"
                      onClick={onQuickNote}
                      className="btn btn-secondary mt-4 border-yellow bg-yellow"
                    >
                      写第一条笔记 →
                    </button>
                  </div>
                ) : (
                  <div>
                    {recentNotes.map((note, index) => {
                      const title = note.title.trim() || '未命名笔记'
                      return (
                        <button
                          key={note.id}
                          type="button"
                          onClick={() => onOpenNote(note)}
                          className={cn(
                            'group stagger-item row-link grid w-full grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-3 border-b border-ink/15 py-3 text-left hover:bg-yellow/[0.18]',
                            `stagger-${Math.min(index + 1, 6)}`,
                          )}
                        >
                          <span className="font-mono text-[13px] tabular-nums text-ink-muted group-hover:text-ink">
                            {indexLabel(index + 1)}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[16px] font-semibold text-ink">
                              {title}
                            </span>
                            <span className="mt-1 flex min-w-0 items-center gap-1.5 text-[13px] text-ink-muted">
                              <span
                                className="h-2 w-2 shrink-0"
                                style={{
                                  background: courseTone(
                                    courseIndex.get(note.courseId) ?? 0,
                                  ),
                                }}
                              />
                              <span className="shrink-0 text-ink-soft">
                                {courseTitleById.get(note.courseId) ?? '未分类'}
                              </span>
                              <span className="shrink-0 text-ink/30">/</span>
                              <span className="truncate">
                                {makeSnippet(note.text, 44) || '空白笔记'}
                              </span>
                            </span>
                          </span>
                          <span className="flex shrink-0 items-center gap-2 text-[13px] tabular-nums text-ink-muted">
                            {formatDay(note.updatedAt)}
                            <span className="text-klein">
                              →
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </section>

              <p className="mt-6 text-[12px] leading-relaxed text-ink-muted">
                所有内容保存在本机浏览器，不会上传服务器。
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px]">
                <button
                  type="button"
                  onClick={onOpenFavorites}
                  className="flex min-h-[32px] items-center gap-1 border-b border-ink/25 pb-0.5 text-ink-soft transition-colors hover:border-klein hover:text-klein"
                >
                  {favoriteCount > 0 ? <IconStarFilled size={12} /> : <IconStar size={12} />}
                  我的收藏{favoriteCount > 0 ? ` · ${favoriteCount}` : ''}
                </button>
                <button
                  type="button"
                  onClick={onOpenFootprint}
                  className="inline-flex min-h-[32px] items-center border-b border-ink/25 pb-0.5 text-ink-soft transition-colors hover:border-klein hover:text-klein"
                >
                  知识足迹
                </button>
                <button
                  type="button"
                  onClick={onOpenAbout}
                  className="inline-flex min-h-[32px] items-center border-b border-ink/25 pb-0.5 text-ink-soft transition-colors hover:border-klein hover:text-klein"
                >
                  关于知序
                </button>
              </div>
            </div>

            <aside className="min-w-0 border-t-2 border-ink p-5 md:p-7 lg:col-span-4 lg:border-t-0">
              <section
                aria-label="每日知识一瞥"
                className="mb-4 border-2 border-ink bg-surface shadow-card"
              >
                <div className="flex flex-wrap items-center gap-2 border-b-2 border-ink px-3 py-2">
                  <span className="h-2 w-2 bg-yellow" />
                  <h2 className="label-index">01 / 每日知识一瞥</h2>
                </div>
                <div className="p-2.5">
                  <p className="font-display text-[19px] font-black leading-tight tracking-[-0.03em] text-ink">
                    {daily.concept.name}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="truncate font-mono text-[11.5px] italic text-ink-muted">
                      {daily.concept.english}
                    </span>
                    <span className="border border-ink/25 px-1 py-0.5 text-[10.5px] text-ink-soft">
                      {daily.concept.subject}
                    </span>
                    {daily.modelTitle && (
                      <span className="border border-klein/40 px-1 py-0.5 font-mono text-[10px] text-klein">
                        动态模型
                      </span>
                    )}
                  </div>
                  {daily.concept.definition.trim() ? (
                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-ink-soft">
                      <MathText text={daily.concept.definition} />
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">
                      打开图鉴查看定义、公式与来源
                    </p>
                  )}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectConcept(
                          builtInNodeId(daily.concept.key),
                          builtInCourseId(daily.concept.subject),
                        )
                      }
                      className="inline-flex min-h-[36px] items-center border-2 border-ink bg-ink px-2.5 text-[12px] font-medium text-paper transition-colors hover:bg-klein"
                    >
                      探索图鉴 →
                    </button>
                    <button
                      type="button"
                      onClick={() => setDailyOffset((value) => value + 1)}
                      className="inline-flex min-h-[36px] items-center gap-1 border border-ink/40 px-2 text-[11.5px] text-ink-soft transition-colors hover:border-ink hover:bg-yellow/30 hover:text-ink"
                    >
                      <IconShuffle size={12} /> 换一个
                    </button>
                    {dailyOffset > 0 && (
                      <button
                        type="button"
                        onClick={() => setDailyOffset(0)}
                        className="inline-flex min-h-[36px] items-center px-1 text-[11.5px] text-ink-muted underline decoration-ink/30 underline-offset-2 hover:text-ink"
                      >
                        回到今日推荐
                      </button>
                    )}
                  </div>
                </div>
              </section>

              <div className="flex items-center gap-3">
                <h2 className="label-index">03 / 课程卷宗</h2>
                <span className="h-px flex-1 bg-ink/20" />
                <span className="text-[13px] tabular-nums text-ink-muted">
                  {indexLabel(volumes.length)}
                </span>
              </div>

              {visibleVolumes.length === 0 ? (
                <p className="mt-4 border border-dashed border-ink/25 px-4 py-4 text-[14px] leading-relaxed text-ink-muted">
                  还没有课程。侧栏新建课程后，它会成为一卷可以展开的图鉴。
                </p>
              ) : (
                <div>
                  {visibleVolumes.map((volume) => (
                    <button
                      key={volume.course.id}
                      type="button"
                      onClick={() => onOpenCourseWeave(volume.course.id)}
                      className="group flex w-full items-start gap-3 border-b border-ink/15 py-3 text-left transition-colors hover:bg-yellow/20"
                    >
                      <span
                        className="mt-0.5 h-4 w-4 shrink-0 border border-ink/40 transition-transform duration-200 group-hover:scale-110"
                        style={{ background: volume.tone }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-2">
                          <span className="shrink-0 font-mono text-[12px] tabular-nums text-ink-muted">
                            {volume.folio}
                          </span>
                          <span className="truncate font-display text-[16px] font-bold tracking-[-0.02em] text-ink">
                            {volume.course.title || '未命名课程'}
                          </span>
                        </span>
                        <span className="mt-1 block truncate text-[12px] text-ink-muted">
                          {volume.noteCount} 册页 · {volume.conceptCount} 概念
                          {volume.plateId ? (
                            <span style={{ color: KNOWLEDGE_PLATES[volume.plateId].accent }}>
                              {' '}
                              · PLATE {KNOWLEDGE_PLATES[volume.plateId].folio}
                            </span>
                          ) : null}
                          {volume.latest
                            ? ` · ${volume.latest.title.trim() || '未命名笔记'}`
                            : ''}
                        </span>
                      </span>
                      <span className="shrink-0 text-[13px] font-medium text-ink-muted transition-colors group-hover:text-klein">
                        展开 →
                      </span>
                    </button>
                  ))}
                  {hiddenVolumes > 0 && (
                    <p className="px-1 py-2 text-[12px] text-ink-muted">
                      另有 {hiddenVolumes} 门课程在侧栏
                    </p>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={onOpenKnowledgeMap}
                className="btn btn-primary mt-5 w-full justify-between px-4"
              >
                <span className="flex items-center gap-2 text-[15px] font-semibold">
                  <IconGraph size={16} />
                  打开知识脉络
                </span>
                <span className="text-[12px] font-normal text-yellow">
                  图版视图 →
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenMistakes}
                aria-label="打开错题本"
                className="btn btn-quiet mt-2 w-full justify-between px-4"
              >
                <span className="flex items-center gap-2 text-[14px] font-medium">
                  <IconArchive size={15} />
                  错题本
                </span>
                <span className="text-[12px] font-normal text-ink-muted">
                  {mistakeCount > 0
                    ? `${mistakeCount} 道 · ${mistakeReviewCount} 待复习 →`
                    : '收录第一道错题 →'}
                </span>
              </button>

              <p className="mt-3 px-1 text-[12px] leading-relaxed text-ink-muted">
                图版来自真实概念与已验证的学科图解。没有匹配时，只保留定义、公式与来源笔记。
              </p>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}
