import { useEffect, useMemo, useState } from 'react'
import type { EnItem } from '../types/english'
import {
  candidatesToItems,
  parseEnglishImport,
  type ImportCandidate,
  type ImportResult,
} from '../lib/english/importParse'
import { addUserItems, makeUserItemId } from '../lib/english/repo'
import { cn } from '../lib/utils'
import { IconClose } from './icons'

interface EnglishImportDialogProps {
  open: boolean
  items: EnItem[]
  onClose: () => void
  onImported: (count: number) => void
}

const STATUS_LABEL: Record<ImportCandidate['status'], string> = {
  ok: '新增',
  duplicate: '重复',
  invalid: '待补充',
}

const PLACEHOLDER = `abandon\təˈbændən\tv.\t放弃；抛弃\tabandon a plan\tThey had to abandon the plan.\t他们不得不放弃这个计划。
current\tn.\t电流
The voltage across the resistor is stable.\t电阻两端的电压是稳定的。`

export function EnglishImportDialog({
  open,
  items,
  onClose,
  onImported,
}: EnglishImportDialogProps) {
  const [text, setText] = useState('')
  const [result, setResult] = useState<ImportResult | null>(null)
  const [candidates, setCandidates] = useState<ImportCandidate[]>([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const existingTerms = useMemo(
    () => new Set(items.map((item) => item.term.trim().toLocaleLowerCase())),
    [items],
  )

  useEffect(() => {
    if (!open) {
      setText('')
      setResult(null)
      setCandidates([])
      setMessage(null)
      setSaving(false)
    }
  }, [open])

  if (!open) return null

  function parse(value: string) {
    setText(value)
    setMessage(null)
    const parsed = parseEnglishImport(value, existingTerms)
    if (parsed.total === 0) {
      setResult(parsed)
      setCandidates([])
      return
    }
    setResult(parsed)
    setCandidates(parsed.candidates)
  }

  function updateCandidate(index: number, patch: Partial<ImportCandidate>) {
    setCandidates((value) =>
      value.map((candidate, current) => {
        if (current !== index) return candidate
        const next = { ...candidate, ...patch }
        const valid = Boolean(next.term.trim() && next.meaning.trim())
        return {
          ...next,
          status: valid ? 'ok' : 'invalid',
          note: valid ? undefined : next.note ?? '请补充英文与释义',
          include: valid,
        }
      }),
    )
  }

  async function handleImport() {
    const selected = candidates.filter(
      (candidate) => candidate.include && candidate.term.trim() && candidate.meaning.trim(),
    )
    if (selected.length === 0) {
      setMessage('没有勾选可导入的内容')
      return
    }
    setSaving(true)
    try {
      const created = candidatesToItems(selected, makeUserItemId)
      const added = await addUserItems(created)
      onImported(added)
      onClose()
    } catch (reason) {
      console.warn('导入失败，技术详情：', reason)
      setMessage('导入失败，内容没有写入，请重试')
      setSaving(false)
    }
  }

  const includeCount = candidates.filter(
    (candidate) => candidate.include && candidate.term.trim() && candidate.meaning.trim(),
  ).length
  const previewRows = candidates.slice(0, 300)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-0 md:p-6"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
      }}
    >
      <div className="flex h-full w-full max-w-[880px] flex-col border-2 border-ink bg-paper shadow-sheet md:h-[88vh]">
        <div className="flex shrink-0 items-center justify-between border-b-2 border-ink px-4 py-2.5">
          <div>
            <span className="label-index">语境 CONTEXT / 自定义导入</span>
            <h2 className="mt-0.5 text-[16px] font-semibold text-ink">导入词库与句库</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭导入"
            className="p-1.5 text-ink-soft hover:bg-yellow/40"
          >
            <IconClose size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <label className="block">
            <span className="label-index">粘贴内容</span>
            <textarea
              value={text}
              onChange={(event) => parse(event.target.value)}
              placeholder={PLACEHOLDER}
              spellCheck={false}
              className="mt-1.5 h-40 w-full resize-y border-2 border-ink bg-surface p-2.5 font-mono text-[12.5px] leading-relaxed text-ink outline-none focus:border-klein"
            />
          </label>

          <div className="mt-2 grid gap-1.5 text-[11.5px] leading-relaxed text-ink-muted sm:grid-cols-2">
            <p>纯文本：每行「英文 + 空格/制表符/短横线 + 中文释义」，无法识别的内容会保留。</p>
            <p>CSV：首行可写 term,meaning,phonetic,pos；也支持无表头两列。</p>
            <p>JSON：数组，字段支持 term / meaning / phonetic / pos / example / exampleZh。</p>
            <p>Markdown：`| 单词 | 释义 |` 表格，或 `- word — 释义` 列表。</p>
          </div>

          {result && result.total > 0 && (
            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-line py-2 text-[12px]">
                <span className="font-mono uppercase text-ink">{result.format}</span>
                <span>共识别 {result.total} 行</span>
                <span className="text-klein">可导入 {result.valid}</span>
                <span className="text-yellow-dark">重复 {result.duplicate}</span>
                <span className="text-vermilion">待补充 {result.invalid}</span>
                <span className="ml-auto flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCandidates((value) =>
                        value.map((candidate) => ({
                          ...candidate,
                          include: Boolean(candidate.term.trim() && candidate.meaning.trim()),
                        })),
                      )
                    }
                    className="underline decoration-line underline-offset-2 hover:text-ink"
                  >
                    全选可导入
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCandidates((value) =>
                        value.map((candidate) => ({ ...candidate, include: false })),
                      )
                    }
                    className="underline decoration-line underline-offset-2 hover:text-ink"
                  >
                    全部取消
                  </button>
                </span>
              </div>

              <div className="mt-2 divide-y divide-line border border-line">
                {previewRows.map((candidate, index) => (
                  <div
                    key={`${candidate.raw}-${index}`}
                    className={cn(
                      'grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 px-2 py-2 md:grid-cols-[auto_1.1fr_1.4fr_auto]',
                      candidate.status === 'duplicate' && 'bg-ink/[0.03]',
                      candidate.status === 'invalid' && 'bg-vermilion/[0.05]',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={candidate.include}
                      onChange={(event) =>
                        setCandidates((value) =>
                          value.map((item, current) =>
                            current === index ? { ...item, include: event.target.checked } : item,
                          ),
                        )
                      }
                      aria-label={`是否导入第 ${index + 1} 行`}
                      className="mt-1.5 h-3.5 w-3.5 accent-klein"
                      disabled={!candidate.term.trim() || !candidate.meaning.trim()}
                    />
                    <input
                      value={candidate.term}
                      onChange={(event) => updateCandidate(index, { term: event.target.value })}
                      aria-label={`第 ${index + 1} 行英文`}
                      className="min-w-0 border border-transparent bg-transparent px-1 py-0.5 text-[13px] font-medium text-ink hover:border-line focus:border-klein focus:outline-none"
                    />
                    <input
                      value={candidate.meaning}
                      onChange={(event) => updateCandidate(index, { meaning: event.target.value })}
                      aria-label={`第 ${index + 1} 行释义`}
                      placeholder="补充中文释义"
                      className="min-w-0 border border-transparent bg-transparent px-1 py-0.5 text-[12.5px] text-ink-soft hover:border-line focus:border-klein focus:outline-none"
                    />
                    <span
                      className={cn(
                        'justify-self-start border px-1 py-0.5 text-[10.5px] md:justify-self-end',
                        candidate.status === 'ok' && 'border-klein/40 text-klein',
                        candidate.status === 'duplicate' && 'border-line text-ink-muted',
                        candidate.status === 'invalid' && 'border-vermilion/40 text-vermilion',
                      )}
                    >
                      {STATUS_LABEL[candidate.status]}
                    </span>
                    {candidate.note && (
                      <span className="col-span-full pl-6 text-[10.5px] text-ink-muted md:col-span-3 md:pl-0">
                        {candidate.note}
                      </span>
                    )}
                    {candidate.phonetic && (
                      <span className="col-span-full pl-6 font-mono text-[10.5px] text-ink-muted md:col-span-3 md:pl-0">
                        /{candidate.phonetic}/ {candidate.pos ?? ''}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              {candidates.length > previewRows.length && (
                <p className="mt-1.5 text-[11.5px] text-ink-muted">
                  仅预览前 {previewRows.length} 行；其余已解析，仍会按勾选状态导入。
                </p>
              )}
            </div>
          )}

          {text.trim() && result?.total === 0 && (
            <p className="mt-3 border-l-4 border-vermilion bg-vermilion/10 px-2.5 py-1.5 text-[12px] text-ink-soft">
              没有识别到可用内容。可以按「英文 释义」每行一条重新粘贴，或直接换用 JSON / CSV。
            </p>
          )}

          {message && (
            <p className="mt-3 border-l-4 border-vermilion bg-vermilion/10 px-2.5 py-1.5 text-[12px] text-ink-soft">
              {message}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t-2 border-ink px-4 py-2.5">
          <p className="text-[11.5px] text-ink-muted">
            仅保存英文、释义等文本；导入内容与学习记录都会进入备份。
          </p>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="border-2 border-ink/30 px-3 py-1.5 text-[12.5px] text-ink-soft hover:border-ink"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => void handleImport()}
              disabled={saving || includeCount === 0}
              className="border-2 border-ink bg-klein px-4 py-1.5 text-[12.5px] font-semibold text-paper hover:bg-klein-dark disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? '正在导入…' : `导入选中 ${includeCount} 条`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
