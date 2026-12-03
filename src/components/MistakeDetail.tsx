import { useEffect, useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { docToPlainText } from '../lib/content'
import { formulasForConcept } from '../lib/formulaLibrary'
import { findGlossaryEntry, findGlossaryEntryByName, searchGlossary } from '../lib/glossary'
import { searchPublicIndex } from '../data/knowledge/public'
import { KNOWLEDGE_PLATES, matchPlate } from '../lib/knowledgePlates'
import { renderLatexToHtml } from '../lib/katex'
import { MathFormula } from './MathText'
import type {
  Concept,
  Course,
  Mistake,
  MistakeImage,
  MistakeKnowledgeRef,
  MistakeStatus,
  Note,
} from '../types/models'
import { cn } from '../lib/utils'
import { PlateFigure } from './PlateFigure'
import { MistakeMarkdown } from './MistakeMarkdown'
import {
  IconArrowLeft,
  IconClose,
  IconFormula,
  IconLink,
  IconNotebook,
  IconSearch,
  IconTrash,
} from './icons'

interface MistakeDetailProps {
  mistake: Mistake
  queue: Mistake[]
  courses: Course[]
  notes: Note[]
  concepts: Concept[]
  backLabel: string
  initialKnowledge?: string | null
  onBack: () => void
  onOpenNote: (noteId: string) => void
  onOpenKnowledgeMap: (conceptName: string, conceptKey?: string) => void
  onStatusChange: (id: string, status: MistakeStatus) => void
  onDelete: (id: string) => void
  onNavigate: (id: string) => void
  onRemoveKnowledge: (id: string, key: string) => void
  onAddKnowledge: (id: string, ref: MistakeKnowledgeRef) => void
  onUpdateMistake: (
    id: string,
    patch: {
      question: string
      answer: string
      analysis: string
      courseId: string
    },
  ) => void
}

const STATUS_LABEL: Record<MistakeStatus, string> = {
  review: '待复习',
  mastered: '已掌握',
}

export function MistakeDetail({
  mistake,
  queue,
  courses,
  notes,
  concepts,
  backLabel,
  initialKnowledge,
  onBack,
  onOpenNote,
  onOpenKnowledgeMap,
  onStatusChange,
  onDelete,
  onNavigate,
  onRemoveKnowledge,
  onAddKnowledge,
  onUpdateMistake,
}: MistakeDetailProps) {
  const storedImages = useLiveQuery(
    () => db.mistakeImages.where('mistakeId').equals(mistake.id).toArray(),
    [mistake.id],
    [] as MistakeImage[],
  )
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [answersOpen, setAnswersOpen] = useState(false)
  const [activeName, setActiveName] = useState(
    initialKnowledge ?? mistake.knowledge[0]?.name ?? '',
  )
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(false)
  const [draftQuestion, setDraftQuestion] = useState(mistake.question ?? '')
  const [draftAnswer, setDraftAnswer] = useState(mistake.answer ?? '')
  const [draftAnalysis, setDraftAnalysis] = useState(mistake.analysis ?? '')
  const [draftCourseId, setDraftCourseId] = useState(mistake.courseId ?? '')

  useEffect(() => {
    setActiveName(initialKnowledge ?? mistake.knowledge[0]?.name ?? '')
    setAnswersOpen(false)
    setConfirmDelete(false)
    setQuery('')
    setEditing(false)
    setDraftQuestion(mistake.question ?? '')
    setDraftAnswer(mistake.answer ?? '')
    setDraftAnalysis(mistake.analysis ?? '')
    setDraftCourseId(mistake.courseId ?? '')
  }, [mistake.id, initialKnowledge, mistake.knowledge, mistake.question, mistake.answer, mistake.analysis, mistake.courseId])

  const images = useMemo(() => {
    const map = new Map(storedImages.map((item) => [item.id, item]))
    return mistake.questionImages
      .map((id) => map.get(id))
      .filter((item): item is MistakeImage => Boolean(item))
  }, [storedImages, mistake.questionImages])

  useEffect(() => {
    const next: Record<string, string> = {}
    for (const image of images) {
      next[image.id] = URL.createObjectURL(image.blob)
    }
    setUrls(next)
    return () => {
      Object.values(next).forEach((url) => URL.revokeObjectURL(url))
    }
  }, [images])

  const course = courses.find((item) => item.id === mistake.courseId) ?? null
  const sourceNote = mistake.sourceNoteId
    ? notes.find((note) => note.id === mistake.sourceNoteId) ?? null
    : null
  const active =
    mistake.knowledge.find((item) => item.name === activeName) ??
    mistake.knowledge[0] ??
    null
  const entry = active
    ? (findGlossaryEntry(active.key) ?? findGlossaryEntryByName(active.name))
    : null
  const plateId =
    active?.plateId && active.plateId in KNOWLEDGE_PLATES
      ? (active.plateId as keyof typeof KNOWLEDGE_PLATES)
      : active
        ? matchPlate(active.name)
        : null
  const formulas = active
    ? formulasForConcept(entry?.key ?? active.key, active.name).slice(0, 3)
    : []
  const relatedNotes = useMemo(() => {
    if (!active) return []
    return notes
      .filter((note) => note.id !== mistake.sourceNoteId)
      .filter((note) => docToPlainText(note.content).includes(active.name))
      .slice(0, 3)
  }, [notes, active, mistake.sourceNoteId])
  const queueIndex = queue.findIndex((item) => item.id === mistake.id)
  const prev = queueIndex > 0 ? queue[queueIndex - 1] : null
  const next =
    queueIndex >= 0 && queueIndex < queue.length - 1
      ? queue[queueIndex + 1]
      : null

  const suggestions = useMemo(() => {
    const needle = query.trim()
    if (!needle) return []
    const glossary = searchGlossary(needle, 4).map((item) => ({
      key: item.key,
      name: item.name,
      plateId: matchPlate(item.name) ?? undefined,
    }))
    // 公共知识图鉴：跨学科同名术语由用户主动选择，不做自动归属
    const publicHits = searchPublicIndex(needle, 4).map((hit) => ({
      key: `kb-${hit.entry.k}`,
      name: hit.entry.n,
      plateId: undefined,
    }))
    const conceptHits = concepts
      .filter((concept) => concept.name.includes(needle))
      .slice(0, 3)
      .map((concept) => ({
        key: `concept:${concept.id}`,
        name: concept.name,
        plateId: matchPlate(concept.name) ?? undefined,
      }))
    const existing = new Set(mistake.knowledge.map((item) => item.key))
    const seen = new Set<string>()
    return [...glossary, ...publicHits, ...conceptHits].filter((item) => {
      if (existing.has(item.key) || seen.has(item.key)) return false
      seen.add(item.key)
      return true
    })
  }, [query, concepts, mistake.knowledge])

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-paper"
      role="dialog"
      aria-modal="true"
      aria-label="错题详情"
      data-testid="mistake-detail"
    >
      <header className="relative z-10 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b-2 border-ink bg-paper px-4 py-3 md:px-7">
        <button
          type="button"
          onClick={onBack}
          aria-label={backLabel}
          className="btn btn-secondary btn-sm shrink-0"
        >
          <IconArrowLeft size={15} />
          {backLabel}
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 bg-vermilion" />
          <span className="label-index hidden shrink-0 sm:inline">MISTAKE · 错题</span>
          <span className="min-w-0 truncate text-[14px] text-ink-soft">
            {mistake.title}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setEditing((value) => !value)}
          aria-pressed={editing}
          className={cn(
            'btn btn-sm shrink-0',
            editing ? 'btn-primary' : 'btn-secondary',
          )}
        >
          {editing ? '退出编辑' : '编辑错题'}
        </button>
        <span
          className={cn(
            'shrink-0 border px-2 py-1 text-[12.5px] font-medium',
            mistake.status === 'mastered'
              ? 'border-klein/40 bg-klein-soft/40 text-klein-dark'
              : 'border-vermilion/40 bg-vermilion/10 text-vermilion',
          )}
        >
          {STATUS_LABEL[mistake.status]}
        </span>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto grid max-w-[1180px] gap-6 px-4 py-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:px-7 md:py-7">
          <div className="min-w-0 space-y-5">
            {editing && (
              <section className="border-2 border-ink bg-surface p-3 md:p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[14px] font-semibold tracking-[0.04em] text-ink">
                    编辑错题
                  </h2>
                  <span className="text-[11.5px] text-ink-muted">
                    保留原错题 ID、复习状态与创建时间
                  </span>
                </div>
                <div className="mt-3 space-y-3">
                  <label className="block">
                    <span className="text-[12px] text-ink-soft">题目</span>
                    <textarea
                      value={draftQuestion}
                      onChange={(event) => setDraftQuestion(event.target.value)}
                      rows={4}
                      className="mt-1 w-full border-2 border-ink/20 bg-paper px-2.5 py-2 text-[13.5px] leading-relaxed text-ink outline-none focus:border-ink"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] text-ink-soft">正确答案</span>
                    <textarea
                      value={draftAnswer}
                      onChange={(event) => setDraftAnswer(event.target.value)}
                      rows={2}
                      className="mt-1 w-full border-2 border-ink/20 bg-paper px-2.5 py-2 text-[13.5px] leading-relaxed text-ink outline-none focus:border-ink"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] text-ink-soft">解析</span>
                    <textarea
                      value={draftAnalysis}
                      onChange={(event) => setDraftAnalysis(event.target.value)}
                      rows={4}
                      className="mt-1 w-full border-2 border-ink/20 bg-paper px-2.5 py-2 text-[13.5px] leading-relaxed text-ink outline-none focus:border-ink"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] text-ink-soft">所属课程</span>
                    <select
                      value={draftCourseId}
                      onChange={(event) => setDraftCourseId(event.target.value)}
                      className="mt-1 min-h-[38px] w-full border-2 border-ink/20 bg-paper px-2 text-[13px] text-ink outline-none focus:border-ink"
                    >
                      {!courses.some((item) => item.id === draftCourseId) && (
                        <option value={draftCourseId}>未归档</option>
                      )}
                      {courses.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateMistake(mistake.id, {
                          question: draftQuestion,
                          answer: draftAnswer,
                          analysis: draftAnalysis,
                          courseId: draftCourseId,
                        })
                        setEditing(false)
                      }}
                      className="btn btn-primary btn-sm"
                    >
                      保存修改
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="btn btn-secondary btn-sm"
                    >
                      取消
                    </button>
                  </div>
                </div>
              </section>
            )}

            <section>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[14px] font-semibold tracking-[0.04em] text-ink">
                  题目
                </h2>
                <span className="font-mono text-[12px] text-ink-muted">
                  {course?.title ?? '未归档'}
                </span>
              </div>
              <div className="mt-2 border-2 border-ink/15 border-l-[3px] border-l-klein bg-surface px-3 py-3 md:px-4">
                {images.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {images.map((image) => (
                      <a
                        key={image.id}
                        href={urls[image.id]}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="block w-[150px] border border-ink/20 bg-paper p-1"
                      >
                        <img
                          src={urls[image.id]}
                          alt={image.name}
                          className="h-[110px] w-full object-cover"
                        />
                      </a>
                    ))}
                  </div>
                )}
                {mistake.question.trim() ? (
                  <MistakeMarkdown text={mistake.question} />
                ) : (
                  <p className="text-[13.5px] text-ink-muted">
                    这是一道图片错题；可稍后补充文字题目。
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setAnswersOpen((value) => !value)}
                aria-expanded={answersOpen}
                className="btn btn-secondary mt-3 w-full justify-between border-ink bg-surface px-3 text-left"
              >
                <span>{answersOpen ? '收起答案与解析' : '查看答案与解析'}</span>
                <span className="text-[15px] font-semibold text-klein">
                  {answersOpen ? '−' : '+'}
                </span>
              </button>
              {answersOpen && (
                <div className="mt-2 space-y-4 border-l-2 border-klein/40 pl-3.5 text-[15.5px] leading-[1.75] text-ink-soft">
                  {mistake.wrongAnswer && (
                    <div>
                      <p className="text-[12.5px] font-semibold tracking-[0.04em] text-vermilion">
                        我的错误答案
                      </p>
                      <MistakeMarkdown text={mistake.wrongAnswer} className="mt-0.5" />
                    </div>
                  )}
                  {mistake.answer && (
                    <div>
                      <p className="text-[12.5px] font-semibold tracking-[0.04em] text-klein-dark">
                        正确答案
                      </p>
                      <MistakeMarkdown text={mistake.answer} className="mt-0.5" />
                    </div>
                  )}
                  {mistake.analysis && (
                    <div>
                      <p className="text-[12.5px] font-semibold tracking-[0.04em] text-ink-muted">
                        解题过程
                      </p>
                      <MistakeMarkdown text={mistake.analysis} className="mt-0.5" />
                    </div>
                  )}
                  {mistake.reason && (
                    <div>
                      <p className="text-[12.5px] font-semibold tracking-[0.04em] text-ink-muted">
                        错误原因
                      </p>
                      <p className="mt-0.5 text-[15px] leading-[1.75]">{mistake.reason}</p>
                    </div>
                  )}
                  {!mistake.wrongAnswer &&
                    !mistake.answer &&
                    !mistake.analysis &&
                    !mistake.reason && (
                      <p className="text-[13.5px] text-ink-muted">
                        还没有补充答案与解析，可在收录时或之后补充。
                      </p>
                    )}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-3">
                {mistake.sourceNoteId && (
                  sourceNote ? (
                    <button
                      type="button"
                      onClick={() => onOpenNote(sourceNote.id)}
                      className="flex min-h-[38px] items-center gap-1.5 border border-ink/30 px-2.5 py-1 text-[13.5px] text-ink-soft transition-colors hover:border-klein hover:text-klein"
                    >
                      <IconNotebook size={14} />
                      来源笔记：{sourceNote.title}
                    </button>
                  ) : (
                    <span className="border border-ink/20 px-2 py-1 font-mono text-[12px] text-ink-muted">
                      来源笔记已删除（错题内容已保留）
                    </span>
                  )
                )}
                {mistake.rawText && (
                  <details className="w-full">
                    <summary className="min-h-[36px] cursor-pointer py-1.5 text-[13px] text-ink-soft underline underline-offset-2 hover:text-ink">
                      查看收录原文
                    </summary>
                    <pre className="mt-1.5 max-h-[220px] overflow-auto whitespace-pre-wrap border border-ink/15 bg-surface px-2.5 py-2 text-[13px] leading-relaxed text-ink-soft">
                      {mistake.rawText}
                    </pre>
                  </details>
                )}
              </div>
            </section>

            <section className="border-t-2 border-ink/15 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onStatusChange(mistake.id, 'review')}
                    className={cn(
                      'min-h-[44px] border-2 px-4 py-2 text-[14px] font-medium transition-colors md:min-h-[40px]',
                      mistake.status === 'review'
                        ? 'border-vermilion bg-vermilion/10 text-vermilion'
                        : 'border-ink/25 text-ink-soft hover:border-vermilion hover:text-vermilion',
                    )}
                  >
                    仍需复习
                  </button>
                  <button
                    type="button"
                    onClick={() => onStatusChange(mistake.id, 'mastered')}
                    className={cn(
                      'min-h-[44px] border-2 px-4 py-2 text-[14px] font-medium transition-colors md:min-h-[40px]',
                      mistake.status === 'mastered'
                        ? 'border-klein bg-klein-soft/45 text-klein-dark'
                        : 'border-ink/25 text-ink-soft hover:border-klein hover:text-klein',
                    )}
                  >
                    已掌握
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!prev}
                    onClick={() => prev && onNavigate(prev.id)}
                    className="min-h-[44px] border border-ink/30 px-2.5 py-1 text-[13px] text-ink-soft transition-colors enabled:hover:border-klein enabled:hover:text-klein disabled:cursor-not-allowed disabled:opacity-40 md:min-h-[36px]"
                  >
                    ‹ 上一题
                  </button>
                  <button
                    type="button"
                    disabled={!next}
                    onClick={() => next && onNavigate(next.id)}
                    className="min-h-[44px] border border-ink/30 px-2.5 py-1 text-[13px] font-medium text-ink transition-colors enabled:hover:border-klein enabled:hover:text-klein disabled:cursor-not-allowed disabled:opacity-40 md:min-h-[36px]"
                  >
                    下一题 ›
                  </button>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!confirmDelete) {
                      setConfirmDelete(true)
                      window.setTimeout(() => setConfirmDelete(false), 4000)
                      return
                    }
                    onDelete(mistake.id)
                  }}
                  className={cn(
                    'flex min-h-[36px] items-center gap-1.5 px-1 py-1 text-[12.5px] underline underline-offset-2 transition-colors',
                    confirmDelete
                      ? 'text-vermilion'
                      : 'text-ink-muted hover:text-vermilion',
                  )}
                >
                  <IconTrash size={13} />
                  {confirmDelete ? '再次点击确认删除' : '删除错题'}
                </button>
                <span className="text-[12px] text-ink-muted">
                  更新于 {new Date(mistake.updatedAt).toLocaleString('zh-CN')}
                </span>
              </div>
            </section>
          </div>

          <aside className="min-w-0">
            <div className="md:sticky md:top-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[14px] font-semibold tracking-[0.04em] text-ink">
                  涉及知识
                </h2>
                <span className="font-mono text-[12px] text-ink-muted">
                  {mistake.knowledge.length} 个
                </span>
              </div>

              {mistake.knowledge.length === 0 ? (
                <div className="mt-2 border border-dashed border-ink/25 bg-surface px-3 py-3">
                  <p className="text-[13.5px] leading-relaxed text-ink-muted">
                    未识别到可靠知识点，未生成任何推断。可搜索并手动添加。
                  </p>
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {mistake.knowledge.map((ref) => (
                    <button
                      key={ref.key}
                      type="button"
                      onClick={() => setActiveName(ref.name)}
                      className={cn(
                        'flex min-h-[34px] items-center gap-1.5 border px-2.5 py-1 text-[13.5px] transition-colors',
                        ref.name === active?.name
                          ? 'border-klein bg-klein-soft/50 text-klein-dark'
                          : 'border-ink/20 bg-paper text-ink-soft hover:border-klein/60',
                        ref.source === 'recommended' && ref.name !== active?.name
                          ? 'border-dashed'
                          : '',
                      )}
                      title={ref.reason ?? ''}
                    >
                      {ref.name}
                      <span className="font-mono text-[12px] text-ink-muted">
                        {ref.source === 'question'
                          ? '题目'
                          : ref.source === 'analysis'
                            ? '解析'
                            : '推荐'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {active && (
                <div className="mt-3 border-2 border-ink/15 border-l-[3px] border-l-vermilion bg-surface px-3 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[18px] font-semibold leading-tight text-ink">
                        {active.name}
                      </h3>
                      <p className="mt-0.5 font-mono text-[12px] text-ink-muted">
                        {active.source === 'question'
                          ? '题目直接涉及'
                          : active.source === 'analysis'
                            ? '解析中使用'
                            : '系统推荐'}
                        {active.reason ? ` · ${active.reason}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveKnowledge(mistake.id, active.key)}
                      aria-label={`移除关联 ${active.name}`}
                      className="btn-icon h-8 w-8 shrink-0 border-ink/30 text-ink-muted transition-colors hover:border-vermilion hover:bg-vermilion/10 hover:text-vermilion"
                      title="移除这条关联"
                    >
                      <IconClose size={13} />
                    </button>
                  </div>

                  {entry?.definition ? (
                    <p className="mt-2 text-[16px] leading-[1.75] text-ink-soft">
                      {entry.definition}
                    </p>
                  ) : active.key.startsWith('kb-') ? (
                    <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
                      已收录该概念，完整定义与来源将在打开图鉴后加载。
                    </p>
                  ) : (
                    <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
                      本地术语库暂未收录该知识点的定义。
                    </p>
                  )}

                  {entry?.formula && (
                    <div className="mt-2.5 border-l-2 border-vermilion bg-paper/70 px-2.5 py-2">
                      <p className="text-[12.5px] tracking-[0.04em] text-ink-muted">
                        核心公式
                      </p>
                      <MathFormula latex={entry.formula} className="is-compact mt-1" />
                    </div>
                  )}

                  {formulas.length > 0 && (
                    <div className="mt-2.5 space-y-1.5">
                      <p className="text-[12.5px] tracking-[0.04em] text-ink-muted">
                        公式库
                      </p>
                      {formulas.map((formula) => (
                        <div
                          key={formula.id}
                          className="border border-ink/15 bg-paper/70 px-2.5 py-2"
                        >
                          <p className="text-[13.5px] font-medium text-ink">{formula.name}</p>
                          <div
                            className="formula-preview is-compact mt-0.5 overflow-x-auto text-ink"
                            dangerouslySetInnerHTML={{
                              __html: renderLatexToHtml(formula.latex),
                            }}
                          />
                          {formula.conditions && (
                            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                              适用条件：{formula.conditions}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {plateId && (
                    <div className="mt-2.5">
                      <p className="mb-1 text-[12.5px] tracking-[0.04em] text-ink-muted">
                        通用知识图解
                      </p>
                      <PlateFigure plateId={plateId} compact />
                      <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
                        下图是学科通用图解，不随本题数据变化 ·{' '}
                        {KNOWLEDGE_PLATES[plateId].caption}
                      </p>
                    </div>
                  )}

                  {relatedNotes.length > 0 && (
                    <div className="mt-2.5">
                      <p className="text-[12.5px] tracking-[0.04em] text-ink-muted">
                        相关笔记
                      </p>
                      <div className="mt-1 space-y-1">
                        {relatedNotes.map((note) => (
                          <button
                            key={note.id}
                            type="button"
                            onClick={() => onOpenNote(note.id)}
                            className="flex min-h-[38px] w-full items-center gap-1.5 border border-ink/20 bg-paper/70 px-2.5 py-1.5 text-left text-[13.5px] text-ink-soft transition-colors hover:border-klein hover:text-klein"
                          >
                            <IconNotebook size={14} />
                            <span className="truncate">{note.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {entry?.sourceUrl && (
                    <a
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-2.5 flex min-h-[36px] items-center gap-1.5 break-all border-t border-ink/15 pt-2 text-[13px] text-klein-dark underline decoration-klein/40 underline-offset-2"
                    >
                      <IconLink size={10} />
                      {entry.sourceName ?? '公开百科'}
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenKnowledgeMap(active.name, active.key)}
                    className="btn btn-secondary mt-3 w-full border-klein bg-klein-soft/45 text-klein-dark hover:bg-klein-soft"
                  >
                    <IconFormula size={15} />
                    在知识图鉴中查看
                  </button>
                </div>
              )}

              <div className="relative mt-3">
                <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-ink-muted">
                  <IconSearch size={12} />
                </span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && suggestions[0]) {
                      event.preventDefault()
                      onAddKnowledge(mistake.id, {
                        key: suggestions[0].key,
                        name: suggestions[0].name,
                        source: 'recommended',
                        plateId: suggestions[0].plateId,
                        reason: '手动添加',
                      })
                      setQuery('')
                    }
                  }}
                  aria-label="添加知识点"
                  placeholder="添加知识点"
                  className="h-10 w-full border border-ink/30 bg-surface pl-8 pr-2 text-[14px] text-ink outline-none focus:border-klein max-md:h-11"
                />
                {query && (
                  <div className="absolute left-0 top-full z-20 mt-1 w-full border-2 border-ink bg-surface shadow-sheet">
                    {suggestions.length === 0 ? (
                      <p className="px-3 py-2.5 text-[13.5px] text-ink-muted">
                        没有匹配项
                      </p>
                    ) : (
                      suggestions.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            onAddKnowledge(mistake.id, {
                              key: item.key,
                              name: item.name,
                              source: 'recommended',
                              plateId: item.plateId,
                              reason: '手动添加',
                            })
                            setQuery('')
                          }}
                          className="block min-h-[40px] w-full truncate border-b border-ink/10 px-3 py-2 text-left text-[14px] text-ink last:border-b-0 hover:bg-klein-soft/40"
                        >
                          {item.name}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
