import type { NoteConnection } from '../lib/discovery'
import { IconClose, IconGraph } from './icons'

interface DiscoveryPanelProps {
  connections: NoteConnection[]
  onOpenNote: (noteId: string, conceptName: string) => void
  onIgnore: (noteId: string) => void
}

function shortText(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value
}

/**
 * 编辑区下方的轻量「发现联系」区域。
 * 只在确实找到相关旧笔记时出现；没有结果时不展示任何提示。
 */
export function DiscoveryPanel({
  connections,
  onOpenNote,
  onIgnore,
}: DiscoveryPanelProps) {
  if (connections.length === 0) return null

  const shown = connections.slice(0, 4)

  return (
    <section
      aria-label="发现联系"
      className="mt-10 border-t-2 border-ink pt-4"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="flex items-center gap-1.5 font-mono text-[12.5px] tracking-[0.04em] text-ink-soft">
          <span className="h-2 w-2 bg-klein" />
          发现联系
        </h2>
        <span className="font-mono text-[12.5px] tracking-[0.08em] text-ink-muted">
          来自你已有的笔记 · {String(connections.length).padStart(2, '0')}
        </span>
      </div>

      {/* 真实联系织线：当前笔记 → 命中旧笔记，线上标注真实共享概念 */}
      <div className="mt-3 flex items-stretch gap-0 overflow-x-auto border border-ink/20 bg-paper/60 px-3 py-2.5">
        <div className="flex shrink-0 flex-col justify-center">
          <span className="bg-klein px-2 py-0.5 font-mono text-[12px] tracking-[0.08em] text-white">
            当前笔记
          </span>
          <span className="mt-1 max-w-[74px] truncate text-[12px] text-ink-muted">
            正在编辑
          </span>
        </div>

        {shown.map((point) => (
          <div key={point.note.id} className="flex shrink-0 items-center">
            <span className="flex w-8 flex-col items-center justify-center px-1 md:w-10">
              <span className="mb-0.5 max-w-[74px] truncate text-center font-mono text-[12px] text-klein">
                {shortText(point.strongestConcept.name, 8)}
              </span>
              <span className="note-thread-line h-px w-full bg-klein/45" />
            </span>
            <div className="flex max-w-[118px] shrink-0 flex-col justify-center">
              <span className="truncate text-[13px] text-ink-soft">
                {shortText(point.note.title.trim() || '未命名笔记', 12)}
              </span>
              <span className="font-mono text-[12px] tracking-[0.04em] text-ink-muted">
                也记录过该概念
              </span>
            </div>
          </div>
        ))}

        {connections.length > shown.length && (
          <div className="flex shrink-0 items-center pl-2">
            <span className="font-mono text-[12px] text-ink-muted">
              +{connections.length - shown.length} 篇
            </span>
          </div>
        )}
      </div>

      <div className="mt-2.5 space-y-2">
        {connections.map((item, index) => {
          const title = item.note.title.trim() || '未命名笔记'
          return (
            <article
              key={item.note.id}
              className="group relative border border-ink/20 bg-surface py-2.5 pl-3.5 pr-3.5 transition-colors hover:border-ink/50 hover:bg-yellow/10"
            >
              <span className="pointer-events-none absolute left-0 top-2.5 h-[calc(100%-20px)] w-[2px] bg-transparent transition-colors group-hover:bg-vermillion" />
              <div className="flex items-start gap-2">
                <span className="mt-0.5 w-4 shrink-0 font-mono text-[12px] tabular-nums text-ink-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenNote(item.note.id, item.strongestConcept.name)
                    }
                    title={`回看《${title}》`}
                    className="group/title flex w-full items-baseline gap-2 text-left"
                  >
                    <span className="min-w-0 truncate text-[12.5px] font-semibold text-ink underline-offset-4 group-hover/title:underline">
                      {title}
                    </span>
                    <span className="shrink-0 text-[13px] text-ink-muted transition-colors group-hover/title:text-klein">
                      回看 →
                    </span>
                  </button>

                  <p className="mt-0.5 text-[13px] text-ink-muted">
                    也记录过
                    {item.concepts.map((concept, conceptIndex) => (
                      <span key={concept.id}>
                        {conceptIndex > 0 ? '、' : ''}
                        <span className="mx-0.5 rounded-full border border-klein/25 bg-klein-soft/60 px-1.5 py-px text-[12.5px] text-klein-dark">
                          {concept.name}
                        </span>
                      </span>
                    ))}
                  </p>

                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">
                    {item.excerpt.before}
                    <span className="bg-yellow/60 px-0.5 text-ink">
                      {item.excerpt.hit}
                    </span>
                    {item.excerpt.after}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onIgnore(item.note.id)}
                  aria-label={`忽略来自《${title}》的推荐`}
                  title="忽略这条推荐"
                  className="-mr-1 shrink-0 rounded-md p-1 text-ink-muted transition-colors hover:bg-ink/[0.05] hover:text-ink"
                >
                  <IconClose size={12} />
                </button>
              </div>
            </article>
          )
        })}
      </div>

      <p className="mt-2 flex items-center gap-1.5 px-1 font-mono text-[12px] tracking-[0.06em] text-ink-muted">
        <IconGraph size={10} className="text-klein" />
        连线只表示两篇笔记确实共享了同一个概念
      </p>
    </section>
  )
}
