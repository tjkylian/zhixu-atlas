import type { Concept } from '../types/models'
import type { ConceptCandidate } from '../lib/conceptCandidates'
import { IconClose, IconConcept, IconGraph } from './icons'

export interface RecognizedConcept {
  concept: Concept
  count: number
}

interface ConceptSpotlightProps {
  recognized: RecognizedConcept[]
  candidates: ConceptCandidate[]
  onOpenConcept: (conceptId: string) => void
  onCreateConcept: (name: string) => void
  onOpenAll: () => void
  onOpenMap?: () => void
  onClose: () => void
}

/**
 * 右侧轻量概念选项面板。
 * 打开笔记时自动出现，展示这篇笔记已识别的概念与本地候选；
 * 可随时关闭，不遮挡正文，也不等同于完整的概念管理面板。
 */
export function ConceptSpotlight({
  recognized,
  candidates,
  onOpenConcept,
  onCreateConcept,
  onOpenAll,
  onOpenMap,
  onClose,
}: ConceptSpotlightProps) {
  const shownConcepts = recognized.slice(0, 6)
  const restCount = recognized.length - shownConcepts.length

  return (
    <aside
      aria-label="概念选项"
      className="fixed right-4 top-[70px] z-30 hidden max-h-[calc(100vh-96px)] w-[278px] animate-slide-in flex-col overflow-y-auto border-2 border-ink bg-surface p-4 shadow-sheet lg:flex"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-none bg-klein text-paper">
          <IconConcept size={13} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="label-index">概念选项</p>
          <h2 className="editorial-title mt-1 text-[15px] text-ink">
            这篇笔记
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭概念选项"
          title="关闭，本篇不再自动弹出"
          className="-mr-1 shrink-0 rounded-none p-1 text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink"
        >
          <IconClose size={13} />
        </button>
      </div>

      {recognized.length > 0 && (
        <section className="mt-4">
          <div className="flex items-baseline justify-between border-b-2 border-ink pb-1.5">
            <h3 className="text-[12.5px] font-medium tracking-[0.04em] text-ink-soft">
              已识别
            </h3>
            <span className="font-mono text-[12.5px] tabular-nums text-ink-muted">
              {String(recognized.length).padStart(2, '0')}
            </span>
          </div>
          <div className="mt-1.5 space-y-px">
            {shownConcepts.map((item, index) => (
              <button
                key={item.concept.id}
                type="button"
                onClick={() => onOpenConcept(item.concept.id)}
                title={`查看「${item.concept.name}」出现过的笔记`}
                className="group flex w-full items-center gap-2 rounded-none border-l-2 border-transparent px-2 py-1.5 text-left transition-colors hover:border-vermillion hover:bg-yellow/40"
              >
                <span className="w-3 shrink-0 font-mono text-[12px] tabular-nums text-ink-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] text-ink-soft group-hover:text-ink">
                  {item.concept.name}
                </span>
                <span className="shrink-0 font-mono text-[12px] tabular-nums text-ink-muted">
                  {item.count}×
                </span>
              </button>
            ))}
            {restCount > 0 && (
              <p className="px-2 pt-0.5 font-mono text-[12px] text-ink-muted">
                另有 {restCount} 个
              </p>
            )}
          </div>
        </section>
      )}

      {candidates.length > 0 && (
        <section className="mt-4 border-t-2 border-ink pt-3">
          <div className="flex items-baseline justify-between">
            <h3 className="text-[12.5px] font-medium tracking-[0.04em] text-ink-soft">
              可能的新概念
            </h3>
            <span className="text-[12px] text-ink-muted">点击才创建</span>
          </div>
          <div className="mt-1.5 space-y-1">
            {candidates.slice(0, 4).map((candidate) => (
              <div
                key={candidate.name}
                className="rounded-none border-2 border-dashed border-klein/30 bg-klein-soft/25 px-2 py-1.5 text-[11.5px] leading-5 text-ink-soft"
              >
                <span className="break-all">{candidate.name}</span>{' '}
                <span className="mx-1 font-mono text-[12px] tabular-nums text-ink-muted">
                  {candidate.count}×
                </span>{' '}
                <button
                  type="button"
                  onClick={() => onCreateConcept(candidate.name)}
                  className="rounded-none border-2 border-klein/35 bg-klein-soft px-1.5 py-0.5 text-[12.5px] text-klein-dark transition-colors hover:bg-yellow/50"
                >
                  创建
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {recognized.length === 0 && candidates.length === 0 && (
        <div className="mt-4 rounded-none border-2 border-dashed border-ink/20 bg-paper/70 px-3 py-3">
          <p className="text-[11.5px] leading-relaxed text-ink-soft">
            这篇笔记还没有已确认的概念。
          </p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-muted">
            选中正文中的术语，用浮动工具条的「设为概念」创建；本地规则识别到重复术语时，也会在这里给出候选。
          </p>
        </div>
      )}

      <div className="mt-4 border-t-2 border-ink pt-2.5">
        <button
          type="button"
          onClick={onOpenAll}
          className="flex w-full items-center justify-between rounded-none px-1 py-1 text-[10.5px] text-ink-muted transition-colors hover:bg-yellow/40 hover:text-ink"
        >
          <span>完整概念面板</span>
          <span>→</span>
        </button>
        {onOpenMap && (
          <button
            type="button"
            onClick={onOpenMap}
            className="mt-1 flex w-full items-center justify-between rounded-none border-2 border-klein/30 bg-klein-soft/30 px-2 py-1.5 text-[10.5px] text-klein-dark transition-colors hover:bg-yellow/40"
          >
            <span className="flex items-center gap-1.5">
              <IconGraph size={11} />
              知识脉络
            </span>
            <span className="font-mono text-[12px] tracking-[0.1em] text-klein">
              ATLAS →
            </span>
          </button>
        )}
      </div>
    </aside>
  )
}
