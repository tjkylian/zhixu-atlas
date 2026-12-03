/**
 * 动态模型统一图版外壳与控件
 * 保持 Neo-Bauhaus × Swiss 的图版质感：细网格、墨线、单一强调色。
 */

import type { ReactNode } from 'react'
import type { ModelMeta } from './types'
import { fmt } from './math'

export const FIG_W = 520
export const FIG_H = 260

interface ModelFrameProps {
  meta: ModelMeta
  children: ReactNode
  controls?: ReactNode
  readouts?: Array<{ label: string; value: string }>
  onReset?: () => void
  compact?: boolean
  note?: string
}

export function ModelFrame({
  meta,
  children,
  controls,
  readouts,
  onReset,
  compact = false,
  note,
}: ModelFrameProps) {
  const hint =
    meta.hint ??
    (controls
      ? '拖动滑块或切换选项，观察图形与数值的实时变化。'
      : '默认图解可独立阅读；带手柄的对象可以直接拖动。')

  return (
    <figure
      className="model-frame m-0 border-2 border-ink bg-surface"
      data-model-id={meta.id}
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-ink/20 px-3 py-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0"
            style={{ background: meta.accent }}
          />
          <span className="shrink-0 font-mono text-[12px] tracking-[0.08em] text-ink-muted">
            {meta.folio}
          </span>
          <h4 className="line-clamp-2 font-display text-[15px] font-semibold leading-snug text-ink sm:line-clamp-1">
            {meta.title}
          </h4>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden font-mono text-[12px] text-ink-muted sm:inline">
            {meta.family}
          </span>
          {onReset && (
            <button type="button" onClick={onReset} className="btn btn-quiet btn-sm">
              重置
            </button>
          )}
        </div>
      </div>

      <div
        className="model-stage relative bg-paper"
        style={{ minHeight: compact ? 160 : 216 }}
      >
        <span className="model-swipe">← 左右滑动查看完整图解 →</span>
        {children}
        {meta.drag && !compact && (
          <span className="pointer-events-none absolute right-2 top-2 flex items-center gap-1 border border-ink/30 bg-paper/90 px-1.5 py-0.5 font-mono text-[12px] text-ink-soft">
            <span aria-hidden className="text-vermilion">
              ✥
            </span>
            可拖动
          </span>
        )}
      </div>

      {(controls || readouts?.length || hint) && (
        <div className="border-t border-ink/20">
          <p className="model-hint border-b border-ink/10 bg-yellow/20 px-3 py-2">
            {hint}
          </p>

          {controls && (
            <div className="flex flex-wrap items-end gap-x-4 gap-y-2.5 px-3 py-2.5">
              {controls}
            </div>
          )}

          {readouts && readouts.length > 0 && (
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 border-t border-ink/10 px-3 py-2">
              {readouts.map((item, index) => (
                <span
                  key={`${item.label}-${index}`}
                  className="flex items-baseline gap-1.5"
                >
                  <span className="font-mono text-[12px] tracking-[0.02em] text-ink-muted">
                    {item.label}
                  </span>
                  <span
                    className="text-[16px] font-semibold tabular-nums leading-none"
                    style={{ color: meta.accent }}
                  >
                    {item.value}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <figcaption className="border-t border-ink/15 px-3 py-2 text-[13px] leading-relaxed text-ink-soft">
        {note ?? meta.caption}
        <span className="mt-1 block text-[12px] leading-relaxed text-ink-muted">
          假设：{meta.assumptions}
        </span>
        <span className="mt-0.5 block break-words font-mono text-[12px] leading-relaxed text-ink-muted">
          关系：{meta.formula}
        </span>
      </figcaption>
    </figure>
  )
}

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  disabled?: boolean
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  unit,
  onChange,
  disabled,
}: SliderProps) {
  return (
    <label className="flex min-w-[148px] flex-1 flex-col gap-1">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium text-ink-soft">{label}</span>
        <span className="text-[15px] font-semibold tabular-nums text-ink">
          {fmt(value, step < 0.1 ? 2 : 1)}
          {unit ?? ''}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
        className="model-slider w-full disabled:cursor-not-allowed disabled:opacity-40"
      />
    </label>
  )
}

interface ChoiceProps<T extends string> {
  label: string
  value: T
  options: Array<{ value: T; label: string }>
  onChange: (value: T) => void
}

export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: ChoiceProps<T>) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[13px] font-medium text-ink-soft">{label}</span>
      <div className="flex border-2 border-ink/40">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={value === option.value}
            className={
              value === option.value
                ? 'min-h-[34px] bg-ink px-2.5 py-1 text-[13px] font-medium text-paper'
                : 'min-h-[34px] px-2.5 py-1 text-[13px] text-ink-soft transition-colors hover:bg-yellow'
            }
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** SVG 内统一的网格与坐标轴 */
export function PlotGrid({
  width = FIG_W,
  height = FIG_H,
  padding = 26,
}: {
  width?: number
  height?: number
  padding?: number
}) {
  const rows = 6
  const cols = 12
  return (
    <g aria-hidden>
      <rect
        x={padding}
        y={padding}
        width={width - padding * 2}
        height={height - padding * 2}
        fill="#FAF7EF"
        stroke="rgba(26,26,26,0.22)"
      />
      {Array.from({ length: rows - 1 }, (_, index) => {
        const y = padding + ((index + 1) * (height - padding * 2)) / rows
        return (
          <line
            key={`row-${index}`}
            x1={padding}
            x2={width - padding}
            y1={y}
            y2={y}
            stroke="rgba(26,26,26,0.09)"
          />
        )
      })}
      {Array.from({ length: cols - 1 }, (_, index) => {
        const x = padding + ((index + 1) * (width - padding * 2)) / cols
        return (
          <line
            key={`col-${index}`}
            x1={x}
            x2={x}
            y1={padding}
            y2={height - padding}
            stroke="rgba(26,26,26,0.09)"
          />
        )
      })}
    </g>
  )
}

export function Tick({
  x,
  y,
  children,
  anchor = 'middle',
  fill = 'rgba(26,26,26,0.78)',
}: {
  x: number
  y: number
  children: ReactNode
  anchor?: 'start' | 'middle' | 'end'
  fill?: string
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily="'JetBrains Mono', monospace"
      fontSize={13}
      fill={fill}
    >
      {children}
    </text>
  )
}
