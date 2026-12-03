import { useEffect, useMemo, useState } from 'react'
import {
  FORMULA_SUBJECTS,
  formulasForConcept,
  searchFormulas,
  type FormulaEntry,
} from '../lib/formulaLibrary'
import type { GlossarySubject } from '../lib/glossary'
import { renderLatexToHtml } from '../lib/katex'
import { cn } from '../lib/utils'
import { IconClose, IconFormula, IconSearch } from './icons'

interface FormulaPickerProps {
  onClose: () => void
  onInsert: (latex: string) => void
  /** 从知识卡片跳转时，优先展示与该概念相关的公式 */
  initialConcept?: { key: string; name: string } | null
}

type SubjectFilter = GlossarySubject | '全部'

const ALL_SUBJECTS: SubjectFilter[] = ['全部', ...FORMULA_SUBJECTS]

/**
 * 公式库弹窗：中文搜索 → 学科筛选 → 预览 → 插入。
 * 不要求用户输入 LaTeX；插入位置沿用编辑器当前光标。
 */
export function FormulaPicker({
  onClose,
  onInsert,
  initialConcept,
}: FormulaPickerProps) {
  const related = useMemo(
    () =>
      initialConcept
        ? formulasForConcept(initialConcept.key, initialConcept.name)
        : [],
    [initialConcept],
  )

  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState<SubjectFilter>('全部')
  const [conceptOnly, setConceptOnly] = useState(related.length > 0)
  const [selectedId, setSelectedId] = useState('')

  const list = useMemo<FormulaEntry[]>(() => {
    if (conceptOnly) {
      return related.filter(
        (entry) => subject === '全部' || entry.subject === subject,
      )
    }
    return searchFormulas(query, subject)
  }, [conceptOnly, related, subject, query])

  const selected =
    list.find((entry) => entry.id === selectedId) ?? list[0] ?? null

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  function handleInsert() {
    if (!selected) return
    onInsert(selected.latex)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/25 animate-fade md:items-center md:p-6"
      onMouseDown={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="公式库"
        data-testid="formula-picker"
        className="flex h-[88vh] w-full animate-sheet-in flex-col overflow-hidden rounded-none border-2 border-ink bg-surface shadow-sheet md:h-[620px] md:max-w-[860px]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex items-start gap-2.5 border-b-2 border-ink px-4 py-3.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center bg-klein text-paper">
            <IconFormula size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="label-index">FORMULA INDEX</p>
            <h2 className="editorial-title mt-0.5 text-[17px] text-ink">
              公式库
            </h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              中文搜索即可插入，无需输入 LaTeX
            </p>
          </div>
          <button
            type="button"
            aria-label="关闭公式库"
            onClick={onClose}
            className="-mr-1 border border-transparent p-1.5 text-ink-muted transition-colors hover:border-ink hover:bg-yellow hover:text-ink"
          >
            <IconClose size={15} />
          </button>
        </header>

        <div className="border-b-2 border-ink px-4 py-2.5">
          <div className="flex items-center gap-2 border-2 border-ink/30 bg-paper/60 px-2.5 transition-colors focus-within:border-klein focus-within:bg-surface">
            <span className="text-ink-muted">
              <IconSearch size={14} />
            </span>
            <input
              data-testid="formula-search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setConceptOnly(false)
              }}
              placeholder="搜索公式，如：勾股定理 / 欧姆 / 功率 / 导数"
              aria-label="搜索公式"
              autoFocus
              className="h-10 min-w-0 flex-1 bg-transparent text-[17px] text-ink outline-none placeholder:text-ink-muted"
            />
            {query && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => setQuery('')}
                className="rounded p-0.5 text-ink-muted hover:text-ink"
              >
                <IconClose size={12} />
              </button>
            )}
          </div>

          <div className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5">
            {ALL_SUBJECTS.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={subject === item}
                onClick={() => {
                  setSubject(item)
                  setConceptOnly(false)
                }}
                className={cn(
                  'min-h-[34px] shrink-0 border px-2.5 py-1 text-[13px] transition-colors',
                  subject === item
                    ? 'border-ink bg-ink text-paper'
                    : 'border-ink/25 bg-surface text-ink-soft hover:bg-yellow/40 hover:text-ink',
                )}
              >
                {item}
              </button>
            ))}
            {initialConcept && related.length > 0 && (
              <button
                type="button"
                aria-pressed={conceptOnly}
                onClick={() => {
                  setConceptOnly((value) => !value)
                  setQuery('')
                  setSubject('全部')
                }}
                className={cn(
                  'min-h-[34px] shrink-0 border px-2.5 py-1 text-[13px] transition-colors',
                  conceptOnly
                    ? 'border-ink bg-yellow text-ink'
                    : 'border-dashed border-ink/30 text-ink-muted hover:bg-yellow/30 hover:text-ink',
                )}
                title={`只看与「${initialConcept.name}」相关的公式`}
              >
                与「{initialConcept.name}」相关
              </button>
            )}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[minmax(0,1fr)_310px]">
          <div className="flex min-h-0 flex-1 flex-col md:border-r-2 md:border-ink">
            <div className="flex items-center justify-between px-4 py-2 text-[12.5px] text-ink-muted">
              <span>共 {list.length} 条</span>
              <span className="hidden md:inline">点击查看排版预览</span>
            </div>

            {/* 移动端：选中公式的紧凑预览 */}
            <div className="mx-4 mb-1.5 border-2 border-ink/25 bg-paper/60 px-3 py-2 md:hidden">
              {selected ? (
                <>
                  <div
                    key={selected.id}
                    className="formula-preview is-compact animate-formula-pop"
                    data-testid="formula-preview-mobile"
                    dangerouslySetInnerHTML={{
                      __html: renderLatexToHtml(selected.latex, true),
                    }}
                  />
                  <p className="mt-1 truncate text-[12.5px] text-ink-soft">
                    {selected.name}
                  </p>
                </>
              ) : (
                <p className="text-[12.5px] text-ink-muted">没有匹配的公式</p>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
              {list.length === 0 ? (
                <p className="px-2 py-8 text-center text-[13.5px] text-ink-muted">
                  没有找到匹配的公式，换个关键词试试。
                </p>
              ) : (
                list.map((entry, index) => (
                  <button
                    key={entry.id}
                    type="button"
                    data-testid="formula-item"
                    data-formula-id={entry.id}
                    onClick={() => setSelectedId(entry.id)}
                    onDoubleClick={() => {
                      onInsert(entry.latex)
                      onClose()
                    }}
                    className={cn(
                      'mb-1 flex w-full items-start gap-2 rounded-none border-l-2 py-2 pl-2 pr-2.5 text-left transition-colors',
                      index < 10 && 'stagger-item',
                      selected?.id === entry.id
                        ? 'border-l-klein bg-klein-soft/60'
                        : 'border-l-transparent hover:bg-yellow/35',
                    )}
                    style={{
                      animationDelay: `${Math.min(index * 28, 260)}ms`,
                    }}
                  >
                    <span className="mt-0.5 w-5 shrink-0 font-mono text-[12px] tabular-nums text-ink-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[14px] font-medium text-ink">
                          {entry.name}
                        </span>
                        <span className="shrink-0 text-[12.5px] text-ink-muted">
                          {entry.subject}
                        </span>
                      </span>
                      <span
                        className="formula-item-preview mt-1 block overflow-hidden text-ink-soft"
                        dangerouslySetInnerHTML={{
                          __html: renderLatexToHtml(entry.latex),
                        }}
                      />
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <aside className="hidden min-h-0 flex-col overflow-y-auto p-4 md:flex">
            {selected ? (
              <>
                <div
                  key={selected.id}
                  className="formula-preview animate-formula-pop rounded-none border-2 border-ink/20 bg-paper/60 px-3 py-5"
                  data-testid="formula-preview"
                  dangerouslySetInnerHTML={{
                    __html: renderLatexToHtml(selected.latex, true),
                  }}
                />
                <h3
                  className="editorial-title mt-3.5 text-[17px] leading-snug text-ink"
                  data-testid="formula-preview-name"
                >
                  {selected.name}
                </h3>
                <p className="mt-0.5 text-[12.5px] text-ink-muted">
                  {selected.subject}
                  {selected.aliases?.length
                    ? ` · 别名：${selected.aliases.join('、')}`
                    : ''}
                </p>

                <div className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-ink-soft">
                  <div>
                    <p className="text-[12.5px] tracking-[0.04em] text-ink-soft">
                      符号说明
                    </p>
                    <p className="mt-0.5">{selected.symbols}</p>
                  </div>
                  {selected.conditions && (
                    <div>
                      <p className="text-[12.5px] tracking-[0.04em] text-ink-soft">
                        适用条件
                      </p>
                      <p className="mt-0.5">{selected.conditions}</p>
                    </div>
                  )}
                </div>

              </>
            ) : (
              <p className="text-[13.5px] text-ink-muted">
                从左侧选择一条公式查看排版预览。
              </p>
            )}
          </aside>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t-2 border-ink px-4 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-[13.5px] text-ink">
              {selected ? selected.name : '未选择公式'}
            </p>
            <p className="text-[12.5px] text-ink-muted">
              插入后点击公式可继续编辑 LaTeX
            </p>
          </div>
          <button
            type="button"
            data-testid="formula-insert"
            onClick={handleInsert}
            disabled={!selected}
            className="btn btn-primary shrink-0"
          >
            插入公式
          </button>
        </footer>
      </div>
    </div>
  )
}
