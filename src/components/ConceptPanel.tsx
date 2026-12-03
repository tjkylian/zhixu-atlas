import { useEffect, useMemo, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { Concept, Course, Note, Relation } from '../types/models'
import { findRelatedSuggestions } from '../lib/concepts'
import { findConceptCandidates } from '../lib/conceptCandidates'
import { linkConcepts } from '../lib/relations'
import { formatRelativeTime, makeSnippet } from '../lib/utils'
import { ConfirmDialog } from './ConfirmDialog'
import {
  IconArrowLeft,
  IconClose,
  IconConcept,
  IconLink,
  IconPlus,
  IconSearch,
  IconTrash,
} from './icons'

export type ConceptPanelView =
  | { mode: 'list' }
  | { mode: 'detail'; conceptId: string }

interface ConceptPanelProps {
  view: ConceptPanelView
  activeNote: Note | null
  onClose: () => void
  onOpenConcept: (conceptId: string) => void
  onBackToList: () => void
  onJumpToNote: (noteId: string, conceptName: string) => void
  onCreateConcept: (name: string) => void
}

/** 轻量概念面板：概念列表 / 概念详情，不做独立首页 */
export function ConceptPanel({
  view,
  activeNote,
  onClose,
  onOpenConcept,
  onBackToList,
  onJumpToNote,
  onCreateConcept,
}: ConceptPanelProps) {
  const conceptId = view.mode === 'detail' ? view.conceptId : null

  const concepts = useLiveQuery(() => db.concepts.orderBy('createdAt').toArray(), [])
  const notes = useLiveQuery(() => db.notes.toArray(), [], [] as Note[]) ?? []
  const courses = useLiveQuery(() => db.courses.toArray(), [], [] as Course[]) ?? []
  const relations =
    useLiveQuery(
      () =>
        conceptId
          ? db.relations
              .where('fromConceptId')
              .equals(conceptId)
              .or('toConceptId')
              .equals(conceptId)
              .toArray()
          : Promise.resolve([] as Relation[]),
      [conceptId],
      [] as Relation[],
    ) ?? []

  const [search, setSearch] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerSearch, setPickerSearch] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [undoRelation, setUndoRelation] = useState<Relation | null>(null)
  const undoTimer = useRef<number | null>(null)

  useEffect(() => {
    setSearch('')
    setPickerOpen(false)
    setPickerSearch('')
    setConfirmDelete(false)
    setUndoRelation(null)
  }, [conceptId])

  // 删除关联后提供 6 秒撤销，避免误删
  useEffect(() => {
    if (!undoRelation) return
    undoTimer.current = window.setTimeout(() => setUndoRelation(null), 6000)
    return () => {
      if (undoTimer.current) window.clearTimeout(undoTimer.current)
    }
  }, [undoRelation])

  const conceptList = concepts ?? []
  const concept = conceptId
    ? conceptList.find((item) => item.id === conceptId) ?? null
    : null

  const courseTitleById = useMemo(() => {
    const map = new Map<string, string>()
    courses.forEach((course) => map.set(course.id, course.title))
    return map
  }, [courses])

  const filteredConcepts = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return conceptList
      .filter((item) => !keyword || item.name.toLowerCase().includes(keyword))
      .sort((a, b) => b.updatedAt - a.updatedAt)
  }, [conceptList, search])

  /** 当前笔记的候选新概念：只读计算，点击前不写入数据库 */
  const activeNoteText = activeNote?.text ?? ''
  const newCandidates = useMemo(
    () =>
      activeNoteText
        ? findConceptCandidates(activeNoteText, conceptList)
        : [],
    [activeNoteText, conceptList],
  )

  const sourceNotes = useMemo(() => {
    if (!concept) return []
    return concept.noteIds
      .map((id) => notes.find((note) => note.id === id))
      .filter((note): note is Note => Boolean(note))
  }, [concept, notes])

  const missingSourceCount = concept
    ? concept.noteIds.length - sourceNotes.length
    : 0

  const relatedItems = useMemo(() => {
    if (!concept) return []
    return relations
      .map((relation) => {
        const otherId =
          relation.fromConceptId === concept.id
            ? relation.toConceptId
            : relation.fromConceptId
        const other = conceptList.find((item) => item.id === otherId)
        return other ? { relation, concept: other } : null
      })
      .filter(
        (item): item is { relation: Relation; concept: Concept } => Boolean(item),
      )
  }, [concept, relations, conceptList])

  const relatedIds = new Set(relatedItems.map((item) => item.concept.id))
  const candidates = useMemo(() => {
    if (!concept) return []
    const keyword = pickerSearch.trim().toLowerCase()
    return conceptList
      .filter(
        (item) =>
          item.id !== concept.id &&
          !relatedIds.has(item.id) &&
          (!keyword || item.name.toLowerCase().includes(keyword)),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [concept, conceptList, pickerSearch, relatedIds])

  const undoOtherId = undoRelation
    ? undoRelation.fromConceptId === concept?.id
      ? undoRelation.toConceptId
      : undoRelation.fromConceptId
    : null

  const suggestions = useMemo(() => {
    if (!concept) return []
    return findRelatedSuggestions(concept, conceptList, notes, relatedIds)
      .filter((item) => item.concept.id !== undoOtherId)
      .slice(0, 4)
  }, [concept, conceptList, notes, relatedItems, undoOtherId])

  async function linkConcept(targetId: string) {
    if (!concept) return
    await linkConcepts(concept.id, targetId)
    setPickerOpen(false)
    setPickerSearch('')
  }

  async function removeRelation(relation: Relation) {
    await db.relations.delete(relation.id)
    setUndoRelation(relation)
  }

  async function undoRemoveRelation() {
    if (!undoRelation) return
    await db.relations.add(undoRelation)
    setUndoRelation(null)
  }

  async function deleteConcept() {
    if (!concept) return
    await db.transaction('rw', db.concepts, db.relations, async () => {
      const linked = await db.relations
        .where('fromConceptId')
        .equals(concept.id)
        .or('toConceptId')
        .equals(concept.id)
        .toArray()
      if (linked.length > 0) {
        await db.relations.bulkDelete(linked.map((relation) => relation.id))
      }
      await db.concepts.delete(concept.id)
    })
    setConfirmDelete(false)
    onBackToList()
  }

  return (
    <>
      <div
        className="fixed inset-0 z-30 animate-fade bg-ink/20 md:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="fixed inset-y-0 right-0 z-40 flex w-full max-w-[380px] animate-slide-in flex-col border-l-2 border-ink bg-surface shadow-float md:w-[356px]"
        aria-label="概念面板"
      >
        <div className="flex h-14 shrink-0 items-center gap-2 border-b-2 border-ink px-4">
          {view.mode === 'detail' ? (
            <button
              type="button"
              onClick={onBackToList}
              aria-label="返回概念列表"
              title="返回概念列表"
              className="-ml-1 rounded-none p-1.5 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink"
            >
              <IconArrowLeft size={16} />
            </button>
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-none bg-klein text-paper">
              <IconConcept size={14} />
            </span>
          )}
          <span className="text-[13px] font-medium text-ink">
            {view.mode === 'detail' ? '概念详情' : '概念'}
          </span>
          {view.mode === 'list' && concepts !== undefined && (
            <span className="text-[11px] tabular-nums text-ink-muted">
              {conceptList.length}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭概念面板"
            title="关闭"
            className="ml-auto rounded-none p-1.5 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink"
          >
            <IconClose size={16} />
          </button>
        </div>

        {view.mode === 'list' ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="px-4 pt-4">
              <div className="relative">
                <IconSearch
                  size={13}
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="搜索概念"
                  aria-label="搜索概念"
                  className="h-10 w-full rounded-none border-2 border-ink/25 bg-paper/40 pl-7 pr-7 text-[13.5px] text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-klein focus:bg-surface max-md:h-11 max-md:text-[16px]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="清空概念搜索"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-none p-1 text-ink-muted hover:bg-yellow/40 hover:text-ink"
                  >
                    <IconClose size={11} />
                  </button>
                )}
              </div>
            </div>

            {!search && newCandidates.length > 0 && (
              <section
                aria-label="候选新概念"
                className="mx-4 mt-3 rounded-none border-2 border-dashed border-klein/30 bg-klein-soft/30 px-3 py-2.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-medium text-ink-soft">
                    可能的新概念
                  </span>
                  <span className="text-[12.5px] text-ink-muted">
                    本地规则推断 · 点击才创建
                  </span>
                </div>
                <div className="mt-1.5 space-y-1">
                  {newCandidates.map((candidate) => (
                    <div key={candidate.name} className="flex items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink-soft">
                        {candidate.name}
                      </span>
                      <span className="shrink-0 text-[12.5px] tabular-nums text-ink-muted">
                        出现 {candidate.count} 次
                      </span>
                      <button
                        type="button"
                        onClick={() => onCreateConcept(candidate.name)}
                        aria-label={`将「${candidate.name}」设为概念`}
                        className="shrink-0 rounded-none border-2 border-klein/35 px-1.5 py-0.5 text-[12.5px] text-klein-dark transition-colors hover:bg-yellow/50"
                      >
                        设为概念
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="mt-3 flex-1 overflow-y-auto px-2 pb-6">
              {concepts === undefined ? null : filteredConcepts.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-none bg-klein-soft text-klein">
                    <IconConcept size={18} />
                  </div>
                  <p className="mt-3 text-[12.5px] font-medium text-ink">
                    {search ? '没有匹配的概念' : '还没有概念'}
                  </p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">
                    {search
                      ? '换个关键词试试。'
                      : '在笔记里选中一段文字，点击浮动工具栏中的「设为概念」即可。'}
                  </p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  {filteredConcepts.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenConcept(item.id)}
                      className="flex w-full items-center gap-2 rounded-none border-l-2 border-transparent px-3 py-2.5 text-left transition-colors hover:border-vermillion hover:bg-yellow/40"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-klein/60" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-ink">
                          {item.name}
                        </span>
                        <span className="mt-0.5 block text-[13px] text-ink-muted">
                          {item.noteIds.length} 篇来源笔记
                        </span>
                      </span>
                      <IconConcept size={13} className="shrink-0 text-ink-muted" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <p className="border-t-2 border-ink px-4 py-3 text-[13px] leading-relaxed text-ink-muted">
              概念来自笔记中的选中文字，可与你手动建立的关联组成知识网络。
            </p>
          </div>
        ) : concept ? (
          <>
            <div className="flex-1 overflow-y-auto px-5 pb-8 pt-5">
              <p className="text-[12.5px] font-medium tracking-[0.04em] text-ink-soft">
                CONCEPT
              </p>
              <h2 className="mt-1.5 break-words text-[21px] font-semibold leading-snug text-ink">
                {concept.name}
              </h2>
              <p className="mt-1.5 text-[11px] text-ink-muted">
                创建于 {formatRelativeTime(concept.createdAt)} ·{' '}
                {concept.noteIds.length} 篇来源笔记
              </p>

              <section className="mt-7">
                <h3 className="flex items-baseline justify-between text-[11px] font-medium tracking-[0.08em] text-ink-muted">
                  <span>来源笔记</span>
                  <span className="tabular-nums text-ink-muted">
                    {sourceNotes.length}
                  </span>
                </h3>
                <div className="mt-2 space-y-1.5">
                  {sourceNotes.map((note) => (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => onJumpToNote(note.id, concept.name)}
                      title="跳转到这篇笔记"
                      className="group flex w-full flex-col rounded-none border border-ink/20 bg-paper/50 px-3 py-2 text-left transition-colors hover:border-klein hover:bg-klein-soft/40"
                    >
                      <span className="truncate text-[12.5px] font-medium text-ink">
                        {note.title.trim() || '未命名笔记'}
                      </span>
                      <span className="mt-0.5 truncate text-[13px] text-ink-muted">
                        {courseTitleById.get(note.courseId) ?? '未知课程'}
                        <span className="mx-1 text-line">·</span>
                        {makeSnippet(note.text, 30) || '空白笔记'}
                      </span>
                    </button>
                  ))}
                  {sourceNotes.length === 0 && (
                    <p className="rounded-none border border-ink/10 bg-yellow/25 px-3 py-2 text-[11.5px] leading-relaxed text-ink-muted">
                      来源笔记已删除，概念本身仍保留。
                    </p>
                  )}
                  {missingSourceCount > 0 && sourceNotes.length > 0 && (
                    <p className="px-1 text-[13px] text-ink-muted">
                      另有 {missingSourceCount} 篇来源笔记已被删除。
                    </p>
                  )}
                </div>
              </section>

              <section className="mt-7">
                <h3 className="flex items-baseline justify-between text-[11px] font-medium tracking-[0.08em] text-ink-muted">
                  <span>已关联概念</span>
                  <span className="tabular-nums text-ink-muted">
                    {relatedItems.length}
                  </span>
                </h3>
                <div className="mt-2 space-y-0.5">
                  {relatedItems.map(({ relation, concept: related }) => (
                    <div
                      key={relation.id}
                      className="group flex items-center rounded-none border-l-2 border-transparent pr-1 transition-colors hover:border-vermillion hover:bg-yellow/40"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenConcept(related.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 px-2 py-2 text-left"
                        title={`查看概念「${related.name}」`}
                      >
                        <span className="h-1 w-1 shrink-0 rounded-full bg-klein/70" />
                        <span className="truncate text-[12.5px] text-ink">
                          {related.name}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void removeRelation(relation)}
                        aria-label={`删除与「${related.name}」的关联`}
                        title="删除关联（可撤销）"
                        className="rounded-none p-1 text-ink-muted transition-colors hover:bg-yellow/50 hover:text-vermillion md:opacity-0 md:group-hover:opacity-100"
                      >
                        <IconClose size={12} />
                      </button>
                    </div>
                  ))}
                  {relatedItems.length === 0 && (
                    <p className="rounded-none border-2 border-dashed border-ink/20 px-3 py-3 text-[11.5px] leading-relaxed text-ink-muted">
                      还没有关联概念，可以把它和另一条知识连起来。
                    </p>
                  )}
                </div>
              </section>

              {suggestions.length > 0 && (
                <section className="mt-7">
                  <h3 className="flex items-baseline justify-between text-[11px] font-medium tracking-[0.08em] text-ink-muted">
                    <span>可能相关</span>
                    <span className="text-[12.5px] font-normal text-ink-muted">
                      出现在同一篇笔记
                    </span>
                  </h3>
                  <div className="mt-2 space-y-1">
                    {suggestions.map((item) => (
                      <div
                        key={item.concept.id}
                        className="flex items-center gap-2 rounded-none border-l-2 border-vermillion/40 bg-yellow/30 px-2.5 py-1.5"
                      >
                        <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink-soft">
                          {item.concept.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => void linkConcept(item.concept.id)}
                          aria-label={`关联「${item.concept.name}」`}
                          className="flex shrink-0 items-center gap-1 rounded-none border-2 border-klein/30 px-1.5 py-0.5 text-[13px] text-klein-dark transition-colors hover:bg-yellow/50"
                        >
                          <IconLink size={11} />
                          关联
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <div className="mt-3">
                {pickerOpen ? (
                    <div className="rounded-none border-2 border-ink/15 bg-paper/40 p-2.5">
                      <div className="relative">
                        <IconSearch
                          size={13}
                          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
                        />
                        <input
                          autoFocus
                          value={pickerSearch}
                          onChange={(event) => setPickerSearch(event.target.value)}
                          placeholder="搜索已有概念"
                          aria-label="搜索可关联的概念"
                          className="h-8 w-full rounded-none border-2 border-ink/25 bg-surface pl-7 pr-2 text-[13.5px] text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-klein max-md:text-[16px]"
                        />
                      </div>
                      <div className="mt-1.5 max-h-44 space-y-0.5 overflow-y-auto">
                        {candidates.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => void linkConcept(item.id)}
                            className="flex w-full items-center justify-between gap-2 rounded-none px-2 py-1.5 text-left text-[13.5px] text-ink transition-colors hover:bg-yellow/40"
                          >
                            <span className="truncate">{item.name}</span>
                            <IconLink
                              size={12}
                              className="shrink-0 text-ink-muted"
                            />
                          </button>
                        ))}
                        {candidates.length === 0 && (
                          <p className="px-2 py-2 text-[11.5px] leading-relaxed text-ink-muted">
                            {conceptList.length <= 1
                              ? '还没有其他概念，先在笔记中创建第二条。'
                              : '没有可关联的概念。'}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPickerOpen(false)
                          setPickerSearch('')
                        }}
                        className="mt-1.5 px-1 text-[11px] text-ink-muted transition-colors hover:text-ink"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPickerOpen(true)}
                      className="flex items-center gap-1 rounded-md px-1 py-1 text-[11px] text-ink-muted transition-colors hover:text-ink"
                    >
                      <IconPlus size={12} />
                      手动关联其他概念…
                    </button>
                  )}
                </div>

              <div className="mt-9 border-t-2 border-ink pt-4">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="flex items-center gap-1.5 text-[11.5px] text-ink-muted transition-colors hover:text-clay"
                >
                  <IconTrash size={13} />
                  删除概念
                </button>
              </div>
            </div>

            {undoRelation && (
              <div className="flex shrink-0 items-center justify-between gap-2 border-t-2 border-ink bg-yellow/25 px-4 py-2.5">
                <span className="text-[11.5px] text-ink-muted">已删除关联</span>
                <button
                  type="button"
                  onClick={() => void undoRemoveRelation()}
                  className="rounded-none border-2 border-ink/25 px-2 py-1 text-[11.5px] font-medium text-klein-dark transition-colors hover:bg-yellow/50"
                >
                  撤销
                </button>
              </div>
            )}

            <ConfirmDialog
              open={confirmDelete}
              title={`删除概念「${concept.name}」？`}
              description="概念与它的全部关联会被移除，笔记正文不会受到影响。"
              confirmLabel="删除概念"
              onCancel={() => setConfirmDelete(false)}
              onConfirm={() => void deleteConcept()}
            />
          </>
        ) : (
          <div className="px-5 py-10">
            {concepts === undefined ? (
              <p className="text-[13.5px] text-ink-muted">加载中……</p>
            ) : (
              <>
                <p className="text-[12.5px] font-medium text-ink">概念不存在</p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">
                  它可能已经被删除。请返回概念列表。
                </p>
                <button
                  type="button"
                  onClick={onBackToList}
                  className="mt-3 rounded-none border-2 border-ink/20 bg-surface px-3 py-1.5 text-[13.5px] text-ink-soft transition-colors hover:border-ink hover:bg-yellow/40 hover:text-ink"
                >
                  返回概念列表
                </button>
              </>
            )}
          </div>
        )}
      </aside>
    </>
  )
}
