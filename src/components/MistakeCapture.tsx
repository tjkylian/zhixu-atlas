import { useEffect, useMemo, useRef, useState } from 'react'
import { db } from '../db/db'
import { searchPublicIndex } from '../data/knowledge/public'
import { searchGlossary } from '../lib/glossary'
import { matchPlate } from '../lib/knowledgePlates'
import { recognizeMistakeKnowledge } from '../lib/mistakeKnowledge'
import { MAX_IMAGE_BYTES, newId } from '../lib/mistakeImages'
import { parseMistakeText } from '../lib/mistakeParse'
import type {
  Concept,
  Course,
  Mistake,
  MistakeImage,
  MistakeKnowledgeRef,
} from '../types/models'
import { cn } from '../lib/utils'
import { IconClose, IconPlus, IconSearch, IconTrash } from './icons'

export interface MistakeDraftSeed {
  text?: string
  noteId?: string | null
  noteTitle?: string | null
  courseId?: string | null
}

interface MistakeCaptureProps {
  open: boolean
  seed: MistakeDraftSeed | null
  courses: Course[]
  concepts: Concept[]
  onClose: () => void
  onSaved: (id: string) => void
}

interface PickedImage {
  key: string
  file: File
  url: string
}

function makeTitle(question: string): string {
  const line = question
    .split(/\r?\n/)
    .map((item) => item.replace(/^[\s>#*_\-+•·]+/, '').trim())
    .find(Boolean)
  if (!line) return '未命名错题'
  return line.length > 42 ? `${line.slice(0, 42)}…` : line
}

export function MistakeCapture({
  open,
  seed,
  courses,
  concepts,
  onClose,
  onSaved,
}: MistakeCaptureProps) {
  const [raw, setRaw] = useState('')
  const [question, setQuestion] = useState('')
  const [wrongAnswer, setWrongAnswer] = useState('')
  const [answer, setAnswer] = useState('')
  const [analysis, setAnalysis] = useState('')
  const [reason, setReason] = useState('')
  const [hint, setHint] = useState('')
  const [courseId, setCourseId] = useState('')
  const [images, setImages] = useState<PickedImage[]>([])
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const [manual, setManual] = useState<MistakeKnowledgeRef[]>([])
  const [query, setQuery] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const rawRef = useRef<HTMLTextAreaElement | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const cameraRef = useRef<HTMLInputElement | null>(null)
  const imagesRef = useRef<PickedImage[]>([])

  imagesRef.current = images

  useEffect(() => {
    if (!open) return
    const parsed = parseMistakeText(seed?.text ?? '')
    setRaw(parsed.rawText)
    setQuestion(parsed.question)
    setWrongAnswer(parsed.wrongAnswer)
    setAnswer(parsed.answer)
    setAnalysis(parsed.analysis)
    setReason(parsed.reason)
    setHint(parsed.hint)
    setCourseId(seed?.courseId ?? '')
    setDismissed(new Set())
    setManual([])
    setQuery('')
    setError('')
    setSaving(false)
    setImages((current) => {
      current.forEach((item) => URL.revokeObjectURL(item.url))
      return []
    })
  }, [open, seed])

  // 关闭后释放预览地址
  useEffect(() => {
    if (open) return
    setImages((current) => {
      current.forEach((item) => URL.revokeObjectURL(item.url))
      return []
    })
  }, [open])

  useEffect(() => {
    if (!open) return
    function handlePaste(event: ClipboardEvent) {
      const files = Array.from(event.clipboardData?.files ?? []).filter((file) =>
        file.type.startsWith('image/'),
      )
      if (!files.length) return
      event.preventDefault()
      addFiles(files)
    }
    document.addEventListener('paste', handlePaste)
    return () => document.removeEventListener('paste', handlePaste)
    // addFiles 使用函数内的状态更新，无需依赖
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const courseTitle = courses.find((course) => course.id === courseId)?.title ?? null
  const detected = useMemo(() => {
    const questionScope = hint ? `${question}\n${hint}` : question
    return recognizeMistakeKnowledge({
      question: questionScope,
      wrongAnswer,
      answer,
      analysis,
      reason,
      courseTitle,
      concepts,
    }).filter((ref) => !dismissed.has(ref.key))
  }, [
    question,
    hint,
    wrongAnswer,
    answer,
    analysis,
    reason,
    courseTitle,
    concepts,
    dismissed,
  ])

  const knowledge = useMemo(() => {
    const map = new Map<string, MistakeKnowledgeRef>()
    for (const ref of detected) map.set(ref.key, ref)
    for (const ref of manual) {
      if (dismissed.has(ref.key)) continue
      if (!map.has(ref.key)) map.set(ref.key, ref)
    }
    return [...map.values()]
  }, [detected, manual, dismissed])

  const suggestions = useMemo(() => {
    const needle = query.trim()
    if (!needle) return []
    const glossary = searchGlossary(needle, 5).map((entry) => ({
      key: entry.key,
      name: entry.name,
      plateId: matchPlate(entry.name, courseTitle ?? undefined) ?? undefined,
    }))
    // 公共知识图鉴：按名称/别名/英文检索，用户可主动为跨学科术语建立关联
    const publicHits = searchPublicIndex(needle, 5).map((hit) => ({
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
        plateId: matchPlate(concept.name, courseTitle ?? undefined) ?? undefined,
      }))
    const seen = new Set<string>()
    return [...glossary, ...publicHits, ...conceptHits].filter((item) => {
      if (seen.has(item.key)) return false
      seen.add(item.key)
      return true
    })
  }, [query, concepts, courseTitle])

  function applyParsed(text: string) {
    const parsed = parseMistakeText(text)
    setQuestion(parsed.question)
    setWrongAnswer(parsed.wrongAnswer)
    setAnswer(parsed.answer)
    setAnalysis(parsed.analysis)
    setReason(parsed.reason)
    setHint(parsed.hint)
  }

  function addFiles(files: File[]) {
    const accepted = files.filter((file) => file.type.startsWith('image/'))
    if (!accepted.length) return
    const oversize = accepted.find((file) => file.size > MAX_IMAGE_BYTES)
    if (oversize) {
      setError(`「${oversize.name}」超过 8MB，请压缩后再收录。`)
    }
    const next = accepted
      .filter((file) => file.size <= MAX_IMAGE_BYTES)
      .map((file) => ({
        key: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        url: URL.createObjectURL(file),
      }))
    if (next.length) {
      setError('')
      setImages((current) => [...current, ...next])
    }
  }

  function removeImage(key: string) {
    setImages((current) => {
      const target = current.find((item) => item.key === key)
      if (target) URL.revokeObjectURL(target.url)
      return current.filter((item) => item.key !== key)
    })
  }

  function removeKnowledge(ref: MistakeKnowledgeRef) {
    setDismissed((current) => new Set(current).add(ref.key))
    setManual((current) => current.filter((item) => item.key !== ref.key))
  }

  function addKnowledge(suggestion: {
    key: string
    name: string
    plateId?: string
  }) {
    setDismissed((current) => {
      const next = new Set(current)
      next.delete(suggestion.key)
      return next
    })
    setManual((current) => {
      if (current.some((item) => item.key === suggestion.key)) return current
      return [
        ...current,
        {
          key: suggestion.key,
          name: suggestion.name,
          source: 'recommended',
          plateId: suggestion.plateId,
          reason: '手动添加',
        },
      ]
    })
    setQuery('')
  }

  async function handleSave() {
    if (saving) return
    const hasText = question.trim().length > 0
    if (!hasText && images.length === 0) {
      setError('请至少填写题目，或添加一张题目图片。')
      return
    }
    setSaving(true)
    setError('')
    try {
      const id = newId()
      const now = Date.now()
      const record: Mistake = {
        id,
        courseId: courseId || null,
        sourceNoteId: seed?.noteId ?? null,
        sourceNoteTitle: seed?.noteTitle ?? null,
        title: makeTitle(question) || (images.length ? '图片错题' : '未命名错题'),
        question: question.trim(),
        questionImages: [],
        wrongAnswer: wrongAnswer.trim(),
        answer: answer.trim(),
        analysis: analysis.trim(),
        reason: reason.trim(),
        rawText: raw,
        knowledge,
        status: 'review',
        createdAt: now,
        updatedAt: now,
        revision: 1,
      }
      const imageRecords: MistakeImage[] = images.map((picked) => ({
        id: newId(),
        mistakeId: id,
        name: picked.file.name || '截图',
        mime: picked.file.type || 'image/png',
        size: picked.file.size,
        createdAt: now,
        blob: picked.file.slice(0, picked.file.size, picked.file.type || 'image/png'),
      }))
      record.questionImages = imageRecords.map((item) => item.id)
      await db.transaction('rw', db.mistakes, db.mistakeImages, async () => {
        await db.mistakes.add(record)
        if (imageRecords.length) await db.mistakeImages.bulkAdd(imageRecords)
      })
      onSaved(id)
      onClose()
    } catch (err) {
      console.error(err)
      setError('保存失败：本地存储空间可能不足，请减少图片数量后重试。')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-ink/45 px-3 py-6 md:py-10"
      role="dialog"
      aria-modal="true"
      aria-label="收录错题"
      data-testid="mistake-capture"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        addFiles(Array.from(event.dataTransfer.files))
      }}
    >
      <div className="w-full max-w-[880px] border-2 border-ink bg-paper shadow-sheet">
        <header className="flex items-start justify-between gap-4 border-b-2 border-ink px-4 py-3 md:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-vermilion" />
              <span className="label-index">MISTAKE INTAKE</span>
            </div>
            <h2 className="editorial-title mt-1 text-[24px] leading-tight text-ink md:text-[28px]">
              收录错题
            </h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-ink-muted">
              题目或图片任选其一即可保存；答案、解析与知识点都可以之后再补。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭收录错题"
            className="mt-1 border-2 border-ink p-1.5 text-ink-soft transition-colors hover:bg-yellow hover:text-ink"
          >
            <IconClose size={14} />
          </button>
        </header>

        <div className="space-y-5 px-4 py-4 md:px-6">
          <section>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mistake-raw"
                className="text-[13.5px] font-semibold tracking-[0.08em] text-ink"
              >
                粘贴题目 / 解析
              </label>
              <button
                type="button"
                onClick={() => applyParsed(raw)}
                className="min-h-[34px] border border-ink/30 px-2 py-1 text-[12.5px] text-ink-soft transition-colors hover:border-klein hover:text-klein"
              >
                识别并填充
              </button>
            </div>
            <textarea
              id="mistake-raw"
              ref={rawRef}
              aria-label="错题原文"
              value={raw}
              onChange={(event) => setRaw(event.target.value)}
              onPaste={() => {
                window.setTimeout(() => {
                  const value = rawRef.current?.value ?? ''
                  applyParsed(value)
                }, 0)
              }}
              rows={5}
              placeholder="可直接粘贴 ChatGPT、豆包、DeepSeek 的题目与解析，支持 Markdown 和 $...$ 公式。"
              className="mt-1.5 w-full resize-y border border-ink/30 bg-surface px-3 py-2 text-[14px] leading-relaxed text-ink outline-none transition-colors placeholder:text-ink-muted/70 focus:border-klein"
            />
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13.5px] font-semibold tracking-[0.08em] text-ink">
                题目图片
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="border border-ink/30 px-2.5 py-1 text-[13px] text-ink-soft transition-colors hover:border-klein hover:text-klein"
                >
                  上传图片
                </button>
                <button
                  type="button"
                  onClick={() => cameraRef.current?.click()}
                  className="border border-ink/30 px-2.5 py-1 text-[13px] text-ink-soft transition-colors hover:border-klein hover:text-klein md:hidden"
                >
                  拍照
                </button>
              </div>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              aria-label="错题图片"
              className="hidden"
              onChange={(event) => {
                addFiles(Array.from(event.target.files ?? []))
                event.target.value = ''
              }}
            />
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              aria-label="拍摄错题"
              className="hidden"
              onChange={(event) => {
                addFiles(Array.from(event.target.files ?? []))
                event.target.value = ''
              }}
            />
            <div className="mt-2 border border-dashed border-ink/25 bg-surface/60 px-3 py-3">
              {images.length === 0 ? (
                <p className="text-[13px] leading-relaxed text-ink-muted">
                  可上传、拖入或直接 Ctrl+V 粘贴截图。图片会保存在本地数据库中，刷新后仍在。
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {images.map((item) => (
                    <figure
                      key={item.key}
                      className="relative w-[110px] border border-ink/20 bg-paper p-1"
                    >
                      <img
                        src={item.url}
                        alt={item.file.name || '错题图片'}
                        className="h-[76px] w-full object-cover"
                      />
                      <figcaption className="mt-1 truncate font-mono text-[12px] text-ink-muted">
                        {Math.max(1, Math.round(item.file.size / 1024))} KB
                      </figcaption>
                      <button
                        type="button"
                        onClick={() => removeImage(item.key)}
                        aria-label="删除图片"
                        className="absolute right-1 top-1 border border-ink/30 bg-paper p-0.5 text-ink-soft hover:bg-vermilion hover:text-paper"
                      >
                        <IconTrash size={11} />
                      </button>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="mistake-question" className="text-[13.5px] font-semibold text-ink">
                题目（可修改）
              </label>
              <textarea
                id="mistake-question"
                aria-label="题目"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                rows={3}
                className="mt-1 w-full resize-y border border-ink/30 bg-surface px-2.5 py-2 text-[14px] leading-relaxed text-ink outline-none focus:border-klein"
              />
            </div>
            <div>
              <label htmlFor="mistake-wrong" className="text-[13.5px] text-ink-soft">
                错误答案
              </label>
              <textarea
                id="mistake-wrong"
                aria-label="错误答案"
                value={wrongAnswer}
                onChange={(event) => setWrongAnswer(event.target.value)}
                rows={2}
                className="mt-1 w-full resize-y border border-ink/25 bg-surface px-2.5 py-1.5 text-[14px] text-ink outline-none focus:border-klein"
              />
            </div>
            <div>
              <label htmlFor="mistake-answer" className="text-[13.5px] text-ink-soft">
                正确答案
              </label>
              <textarea
                id="mistake-answer"
                aria-label="正确答案"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                rows={2}
                className="mt-1 w-full resize-y border border-ink/25 bg-surface px-2.5 py-1.5 text-[14px] text-ink outline-none focus:border-klein"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="mistake-analysis" className="text-[13.5px] text-ink-soft">
                解题过程 / 解析
              </label>
              <textarea
                id="mistake-analysis"
                aria-label="解题过程"
                value={analysis}
                onChange={(event) => setAnalysis(event.target.value)}
                rows={4}
                className="mt-1 w-full resize-y border border-ink/25 bg-surface px-2.5 py-1.5 text-[14px] leading-relaxed text-ink outline-none focus:border-klein"
              />
            </div>
            <div>
              <label htmlFor="mistake-reason" className="text-[13.5px] text-ink-soft">
                错误原因
              </label>
              <input
                id="mistake-reason"
                aria-label="错误原因"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="mt-1 h-10 w-full border border-ink/25 bg-surface px-2.5 text-[14px] text-ink outline-none focus:border-klein"
              />
            </div>
            <div>
              <label htmlFor="mistake-course" className="text-[13.5px] text-ink-soft">
                所属课程
              </label>
              <select
                id="mistake-course"
                aria-label="错题课程"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
                className="mt-1 h-10 w-full border border-ink/25 bg-surface px-2 text-[14px] text-ink outline-none focus:border-klein"
              >
                <option value="">未归档</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13.5px] font-semibold tracking-[0.08em] text-ink">
                涉及知识点
              </span>
              <span className="font-mono text-[12px] text-ink-muted">
                自动识别 · 可删除 · 可手动添加
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5" data-testid="mistake-knowledge-list">
              {knowledge.length === 0 ? (
                <p className="text-[13px] leading-relaxed text-ink-muted">
                  暂未识别到可靠知识点；不会生成虚假关联。可手动搜索添加。
                </p>
              ) : (
                knowledge.map((ref) => (
                  <span
                    key={ref.key}
                    data-testid="mistake-knowledge-chip"
                    className={cn(
                      'inline-flex min-h-[34px] items-center gap-1 border px-2 py-1 text-[13px]',
                      ref.source === 'question' && 'border-klein/50 bg-klein-soft/35 text-ink',
                      ref.source === 'analysis' && 'border-ink/25 bg-surface text-ink-soft',
                      ref.source === 'recommended' && 'border-vermilion/45 bg-vermilion/10 text-ink',
                    )}
                    title={ref.reason ?? ''}
                  >
                    {ref.name}
                    <span className="font-mono text-[12px] text-ink-muted">
                      {ref.source === 'question' ? '题目' : ref.source === 'analysis' ? '解析' : '推荐'}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeKnowledge(ref)}
                      aria-label={`删除知识点 ${ref.name}`}
                      className="text-ink-muted hover:text-vermilion"
                    >
                      <IconClose size={9} />
                    </button>
                  </span>
                ))
              )}
            </div>
            <div className="relative mt-2 max-w-[360px]">
              <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-ink-muted">
                <IconSearch size={12} />
              </span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && suggestions[0]) {
                    event.preventDefault()
                    addKnowledge(suggestions[0])
                  }
                }}
                aria-label="搜索并添加知识点"
                placeholder="搜索并添加知识点"
                className="h-10 w-full border border-ink/25 bg-surface pl-7 pr-2 text-[14px] text-ink outline-none focus:border-klein"
              />
              {query && (
                <div className="absolute left-0 top-full z-10 mt-1 w-full border-2 border-ink bg-surface shadow-sheet">
                  {suggestions.length === 0 ? (
                    <p className="px-2.5 py-2 text-[12.5px] text-ink-muted">没有匹配项</p>
                  ) : (
                    suggestions.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => addKnowledge(item)}
                        className="flex min-h-[40px] w-full items-center justify-between gap-2 border-b border-ink/10 px-2.5 py-2 text-left text-[13.5px] text-ink last:border-b-0 hover:bg-klein-soft/40"
                      >
                        <span className="truncate">{item.name}</span>
                        <IconPlus size={11} />
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </section>

          {seed?.noteTitle && (
            <p className="font-mono text-[12px] text-ink-muted">
              来源笔记：{seed.noteTitle}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="border-l-2 border-vermilion bg-vermilion/10 px-2.5 py-1.5 text-[13.5px] text-vermilion"
            >
              {error}
            </p>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink px-4 py-3 md:px-6">
          <p className="font-mono text-[12px] text-ink-muted">
            图片与内容保存在本地 · 不会自动上传
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-[13.5px] text-ink-soft transition-colors hover:text-ink"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="border-2 border-ink bg-klein px-4 py-1.5 text-[14px] font-semibold text-paper transition-colors hover:bg-ink disabled:opacity-60"
            >
              {saving ? '保存中…' : '保存错题'}
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}
