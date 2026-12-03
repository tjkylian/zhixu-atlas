import { useEffect, useMemo, useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { Concept, Note } from '../types/models'
import { findConceptOccurrences } from '../lib/discovery'
import { findGlossaryEntryByName } from '../lib/glossary'
import { formulasForConcept } from '../lib/formulaLibrary'
import { KNOWLEDGE_PLATES, matchPlate } from '../lib/knowledgePlates'
import { IconClose, IconConcept } from './icons'
import { PlateFigure } from './PlateFigure'
import { ModelHost } from '../models/ModelHost'
import { resolveConceptModel } from '../models/conceptModelMap'
import { renderLatexToHtml } from '../lib/katex'
import type { ModelId } from '../models/types'

interface ConceptPopoverProps {
  conceptId: string
  activeNoteId: string | null
  onClose: () => void
  onOpenFull: (conceptId: string) => void
  onJumpToNote: (noteId: string, conceptName: string) => void
}

/**
 * 点击正文概念后的紧凑浮层。
 * 默认回答「这个概念还在哪些笔记里出现过」，附可核对的摘录与回看入口；
 * 关联、删除等管理操作收进完整详情，不在这里抢先展示。
 */
export function ConceptPopover({
  conceptId,
  activeNoteId,
  onClose,
  onOpenFull,
  onJumpToNote,
}: ConceptPopoverProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  const concepts = useLiveQuery(() => db.concepts.toArray(), [], [] as Concept[]) ?? []
  const notes = useLiveQuery(() => db.notes.toArray(), [], [] as Note[]) ?? []

  const concept = concepts.find((item) => item.id === conceptId) ?? null

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const handlePointer = (event: MouseEvent) => {
      if (!cardRef.current?.contains(event.target as Node)) onClose()
    }
    window.addEventListener('keydown', handleKey)
    document.addEventListener('mousedown', handlePointer)
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.removeEventListener('mousedown', handlePointer)
    }
  }, [onClose])

  const occurrences = useMemo(() => {
    if (!concept) return []
    return findConceptOccurrences(concept, notes, activeNoteId ?? undefined)
  }, [concept, notes, activeNoteId])

  const knowledge = useMemo(() => {
    if (!concept) {
      return {
        definition: '',
        formulaText: '',
        formulaLatex: '',
        plateId: null as ReturnType<typeof matchPlate>,
        modelId: null as ModelId | null,
      }
    }
    const glossary = findGlossaryEntryByName(concept.name)
    const plateId = matchPlate(concept.name)
    const libraryFormula = formulasForConcept(concept.id, concept.name)[0]
    const formulaText =
      glossary?.formula?.trim() ||
      (plateId ? KNOWLEDGE_PLATES[plateId].formula : '')
    return {
      definition: glossary?.definition?.trim() || concept.summary?.trim() || '',
      formulaText,
      formulaLatex: formulaText ? '' : libraryFormula?.latex ?? '',
      plateId,
      modelId: resolveConceptModel({
        name: concept.name,
        subject: glossary?.subject,
        declaredModelId: glossary?.modelId,
      }),
    }
  }, [concept])

  if (!concept) return null

  return (
    <div
      ref={cardRef}
      className="fixed inset-x-4 bottom-4 z-40 animate-rise md:inset-x-auto md:bottom-6 md:right-6 md:w-[368px]"
      role="dialog"
      aria-label="概念速览"
    >
      <div className="max-h-[82vh] overflow-y-auto rounded-none border-2 border-ink bg-surface p-4 shadow-float">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center bg-klein text-paper">
            <IconConcept size={14} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium tracking-[0.04em] text-ink-soft">
              概念
            </p>
            <h2 className="mt-0.5 break-words text-[18px] font-semibold leading-snug text-ink">
              {concept.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭概念速览"
            title="关闭"
            className="-mr-1 rounded-md p-1.5 text-ink-muted transition-colors hover:bg-ink/[0.05] hover:text-ink"
          >
            <IconClose size={14} />
          </button>
        </div>

        {(knowledge.definition ||
          knowledge.formulaText ||
          knowledge.formulaLatex) && (
          <div className="mt-3 border-t border-ink/15 pt-2.5">
            {knowledge.definition && (
              <p className="text-[14.5px] leading-[1.8] text-ink-soft">
                {knowledge.definition}
              </p>
            )}
            {knowledge.formulaText && (
              <p className="mt-1.5 break-words font-mono text-[14px] leading-relaxed text-ink">
                {knowledge.formulaText}
              </p>
            )}
            {knowledge.formulaLatex && (
              <div
                className="formula-preview is-compact mt-1.5 overflow-x-auto text-ink"
                dangerouslySetInnerHTML={{
                  __html: renderLatexToHtml(knowledge.formulaLatex),
                }}
              />
            )}
          </div>
        )}

        {knowledge.modelId ? (
          <div className="mt-2.5">
            <ModelHost key={knowledge.modelId} modelId={knowledge.modelId} compact />
          </div>
        ) : knowledge.plateId ? (
          <div className="mt-2.5">
            <PlateFigure plateId={knowledge.plateId} compact />
          </div>
        ) : null}

        {occurrences.length > 0 ? (
          <>
            <p className="mt-2 text-[12.5px] text-ink-muted">
              还出现在 {occurrences.length} 篇其他笔记
            </p>
            <div className="mt-2.5 space-y-1.5">
              {occurrences.slice(0, 3).map((item) => (
                <button
                  key={item.note.id}
                  type="button"
                  onClick={() => onJumpToNote(item.note.id, concept.name)}
                  title={`回看《${item.note.title.trim() || '未命名笔记'}》`}
                  className="group block w-full border border-ink/20 bg-paper/50 px-2.5 py-2 text-left transition-colors hover:border-klein hover:bg-klein-soft/40"
                >
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate text-[13.5px] font-medium text-ink">
                      {item.note.title.trim() || '未命名笔记'}
                    </span>
                    <span className="shrink-0 text-[12.5px] text-ink-muted transition-colors group-hover:text-klein-dark">
                      回看 →
                    </span>
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-relaxed text-ink-muted">
                    {item.excerpt.before}
                    <span className="rounded-sm bg-yellow/70 px-0.5 text-ink">
                      {item.excerpt.hit}
                    </span>
                    {item.excerpt.after}
                  </span>
                </button>
              ))}
              {occurrences.length > 3 && (
                <p className="px-1 text-[12.5px] text-ink-muted">
                  另有 {occurrences.length - 3} 篇笔记也提到过它
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="mt-3 rounded-none border border-ink/10 bg-yellow/25 px-3 py-2.5">
            <p className="text-[14.5px] text-ink-soft">
              还没有在其他笔记中出现过。
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">
              继续记录，它再次出现时会显示在这里。
            </p>
          </div>
        )}

        <div className="mt-3.5 flex items-center justify-between border-t-2 border-ink pt-2.5">
          <button
            type="button"
            onClick={() => onOpenFull(concept.id)}
            className="min-h-[36px] rounded-none px-2 py-1 text-[13px] text-ink-soft transition-colors hover:bg-yellow/40 hover:text-ink"
          >
            完整详情 →
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] rounded-none px-2 py-1 text-[13px] text-ink-soft transition-colors hover:bg-yellow/40 hover:text-ink"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
