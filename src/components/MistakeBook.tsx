import { useEffect, useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { Course, Mistake, MistakeImage, Note } from '../types/models'
import { cn } from '../lib/utils'
import {
  IconArrowLeft,
  IconArchive,
  IconPlus,
  IconSearch,
} from './icons'

type StatusFilter = 'all' | 'review' | 'mastered'

interface MistakeBookProps {
  mistakes: Mistake[]
  courses: Course[]
  notes: Note[]
  returnLabel: string
  onClose: () => void
  onOpenDetail: (id: string, queue: Mistake[]) => void
  onCapture: () => void
}

export function MistakeBook({
  mistakes,
  courses,
  notes,
  returnLabel,
  onClose,
  onOpenDetail,
  onCapture,
}: MistakeBookProps) {
  const [status, setStatus] = useState<StatusFilter>('all')
  const [courseId, setCourseId] = useState('all')
  const [query, setQuery] = useState('')
  const images = useLiveQuery(() => db.mistakeImages.toArray(), [], [] as MistakeImage[])
  const [thumbUrls, setThumbUrls] = useState<Record<string, string>>({})

  const firstImages = useMemo(() => {
    const map = new Map<string, MistakeImage>()
    for (const image of images) {
      if (!map.has(image.mistakeId)) map.set(image.mistakeId, image)
    }
    return map
  }, [images])

  useEffect(() => {
    const next: Record<string, string> = {}
    for (const [mistakeId, image] of firstImages) {
      next[mistakeId] = URL.createObjectURL(image.blob)
    }
    setThumbUrls(next)
    return () => {
      Object.values(next).forEach((url) => URL.revokeObjectURL(url))
    }
  }, [firstImages])

  const courseTitle = (id: string | null) =>
    courses.find((course) => course.id === id)?.title ?? '未归档'

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase()
    return mistakes
      .filter((item) => (status === 'all' ? true : item.status === status))
      .filter((item) => {
        if (courseId === 'all') return true
        if (courseId === 'none') return !item.courseId
        return item.courseId === courseId
      })
      .filter((item) => {
        if (!needle) return true
        const haystack = [
          item.title,
          item.question,
          item.answer,
          item.analysis,
          item.reason,
          courseTitle(item.courseId),
          ...item.knowledge.map((ref) => ref.name),
        ]
          .join('\n')
          .toLocaleLowerCase()
        return haystack.includes(needle)
      })
      .sort((a, b) => b.updatedAt - a.updatedAt)
  }, [mistakes, status, courseId, query, courses])

  const reviewQueue = useMemo(
    () => filtered.filter((item) => item.status === 'review'),
    [filtered],
  )
  const reviewCount = mistakes.filter((item) => item.status === 'review').length
  const masteredCount = mistakes.length - reviewCount

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col bg-paper"
      role="dialog"
      aria-modal="true"
      aria-label="错题本"
      data-testid="mistake-book"
    >
      <header className="relative z-10 shrink-0 border-b-2 border-ink bg-paper px-4 py-3 md:px-7">
        <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label={returnLabel}
              className="btn btn-secondary btn-sm shrink-0"
            >
              <IconArrowLeft size={15} />
              {returnLabel}
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 bg-vermilion" />
                <span className="label-index">MISTAKE BOOK</span>
              </div>
              <h1 className="type-page editorial-title mt-1 text-ink">
                错题本
              </h1>
              <p className="mt-1 text-[13px] text-ink-muted">
                {mistakes.length} 道错题 · {reviewCount} 待复习 · {masteredCount} 已掌握
              </p>
            </div>
          </div>
          <div className="flex w-full items-center gap-2 md:w-auto">
            <button
              type="button"
              onClick={onCapture}
              className="btn btn-primary btn-sm"
            >
              <IconPlus size={15} />
              收录错题
            </button>
            <button
              type="button"
              disabled={reviewQueue.length === 0}
              onClick={() => reviewQueue[0] && onOpenDetail(reviewQueue[0].id, reviewQueue)}
              className="btn btn-quiet btn-sm"
            >
              <IconArchive size={14} />
              开始复习
              {reviewQueue.length > 0 ? `（${reviewQueue.length}）` : ''}
            </button>
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-ink/15 bg-paper/95 px-4 py-2.5 backdrop-blur md:px-7">
          <div className="flex items-center gap-1">
            {(
              [
                ['all', '全部'],
                ['review', '待复习'],
                ['mastered', '已掌握'],
              ] as Array<[StatusFilter, string]>
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatus(value)}
                className={cn(
                  'min-h-[36px] border-2 px-3 py-1 text-[13.5px] transition-colors',
                  status === value
                    ? 'border-klein bg-klein-soft/50 text-klein-dark'
                    : 'border-ink/20 text-ink-soft hover:border-klein/60',
                )}
              >
                {label}
                {value === 'review' && reviewCount > 0 ? ` ${reviewCount}` : ''}
              </button>
            ))}
          </div>
          <select
            value={courseId}
            onChange={(event) => setCourseId(event.target.value)}
            aria-label="课程筛选"
            className="h-10 border border-ink/25 bg-surface px-2 text-[14px] text-ink-soft outline-none focus:border-klein max-md:h-11"
          >
            <option value="all">全部课程</option>
            <option value="none">未归档</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
          <div className="relative min-w-[160px] flex-1 md:max-w-[300px]">
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-ink-muted">
              <IconSearch size={12} />
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="搜索错题"
              placeholder="搜索题目、答案或知识点"
              className="h-10 w-full border border-ink/25 bg-surface pl-8 pr-2 text-[14px] text-ink outline-none focus:border-klein max-md:h-11"
            />
          </div>
          <span className="ml-auto font-mono text-[12px] text-ink-muted">
            {filtered.length} 条结果
          </span>
        </div>

        <div className="flex-1 px-4 py-3 md:px-7 md:py-4">
          {filtered.length === 0 ? (
            <div className="border border-dashed border-ink/25 bg-surface/60 px-5 py-10 text-center">
              <p className="text-[16px] font-medium text-ink-soft">
                {mistakes.length === 0 ? '还没有错题。' : '当前筛选下没有错题。'}
              </p>
              <p className="mt-1 text-[14px] text-ink-muted">
                收录一道错题，系统会尝试识别涉及的知识点。
              </p>
              <button
                type="button"
                onClick={onCapture}
                className="btn btn-secondary mt-4 border-yellow bg-yellow"
              >
                <IconPlus size={15} />
                收录第一道错题
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-ink/10 border-t border-ink/10">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(item.id, filtered)}
                    data-testid="mistake-row"
                    className="group flex min-h-[64px] w-full items-start gap-3 border-l-2 border-transparent px-1 py-3 text-left transition-colors hover:border-l-klein hover:bg-klein-soft/20"
                  >
                    {thumbUrls[item.id] ? (
                      <img
                        src={thumbUrls[item.id]}
                        alt=""
                        className="h-[54px] w-[72px] shrink-0 border border-ink/20 object-cover"
                      />
                    ) : (
                      <span className="flex h-[54px] w-[72px] shrink-0 items-center justify-center border border-ink/15 bg-surface font-mono text-[12px] text-ink-muted">
                        TEXT
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="min-w-0 truncate text-[16px] font-medium text-ink">
                          {item.title}
                        </span>
                        <span
                          className={cn(
                            'shrink-0 text-[12.5px] font-medium',
                            item.status === 'mastered'
                              ? 'text-klein-dark'
                              : 'text-vermilion',
                          )}
                        >
                          {item.status === 'mastered' ? '已掌握' : '待复习'}
                        </span>
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-muted">
                        <span>{courseTitle(item.courseId)}</span>
                        <span>·</span>
                        <span>{new Date(item.createdAt).toLocaleDateString('zh-CN')}</span>
                        {item.sourceNoteId && (
                          <>
                            <span>·</span>
                            <span>
                              来源：{notes.find((note) => note.id === item.sourceNoteId)?.title ?? '笔记已删除'}
                            </span>
                          </>
                        )}
                      </span>
                      {item.knowledge.length > 0 && (
                        <span className="mt-1.5 flex flex-wrap gap-1">
                          {item.knowledge.slice(0, 4).map((ref) => (
                            <span
                              key={ref.key}
                              className="border border-ink/20 bg-surface px-1.5 py-0.5 text-[13px] text-ink-soft"
                            >
                              {ref.name}
                            </span>
                          ))}
                          {item.knowledge.length > 4 && (
                            <span className="px-1 py-0.5 font-mono text-[12px] text-ink-muted">
                              +{item.knowledge.length - 4}
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
