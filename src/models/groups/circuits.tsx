/**
 * 电工电子与电路基础 · 动态科学模型
 * ----------------------------------
 * 仅用于软件内的理论教学：所有曲线均由公式逐点计算，
 * 不含真实接线操作指引，也不含带电作业提示。
 */

import { useState, type PointerEvent, type ReactNode } from 'react'
import type { ModelComponent, ModelId, ModelProps } from '../types'
import { Choice, FIG_H, FIG_W, ModelFrame, PlotGrid, Slider, Tick } from '../ui'
import {
  clamp,
  fmt,
  linspace,
  parallel,
  rcCharge,
  rlCurrent,
  scaleLinear,
  svgFunctionPath,
} from '../math'

const INK = '#1A1A1A'
const PAPER = '#FAF7EF'
const BLUE = '#002FA7'
const YELLOW = '#F2C200'
const RED = '#C93A26'
const MUTED = 'rgba(26,26,26,0.7)'
const HAIR = 'rgba(26,26,26,0.16)'

const X0 = 26
const X1 = 494
const Y0 = 26
const Y1 = 234

const MONO = "'JetBrains Mono', ui-monospace, monospace"

type TickItem = { at: number; text: string }

function Label({
  x,
  y,
  children,
  anchor = 'start',
  fill = MUTED,
  size = 10.5,
}: {
  x: number
  y: number
  children: ReactNode
  anchor?: 'start' | 'middle' | 'end'
  fill?: string
  size?: number
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={MONO}
      fontSize={size}
      fill={fill}
    >
      {children}
    </text>
  )
}

function XTicks({ items }: { items: TickItem[] }) {
  return (
    <g>
      {items.map((item, index) => (
        <g key={`x-${index}`}>
          <line x1={item.at} x2={item.at} y1={Y1} y2={Y1 + 3} stroke={HAIR} />
          <Tick x={item.at} y={Y1 + 11}>
            {item.text}
          </Tick>
        </g>
      ))}
    </g>
  )
}

function YTicks({ items }: { items: TickItem[] }) {
  return (
    <g>
      {items.map((item, index) => (
        <g key={`y-${index}`}>
          <line x1={X0 - 3} x2={X0} y1={item.at} y2={item.at} stroke={HAIR} />
          <Tick x={X0} y={item.at + 2.6} anchor="end">
            {item.text}
          </Tick>
        </g>
      ))}
    </g>
  )
}

/** 透明拖拽带：把指针横向位置映射为 [0,1] 的比例 */
function DragBand({
  x,
  y,
  w,
  h,
  onFrac,
}: {
  x: number
  y: number
  w: number
  h: number
  onFrac: (frac: number) => void
}) {
  function handle(event: PointerEvent<SVGRectElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!(rect.width > 0)) return
    onFrac(clamp((event.clientX - rect.left) / rect.width, 0, 1))
  }

  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill="transparent"
      style={{ cursor: 'ew-resize', touchAction: 'none' }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        handle(event)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) handle(event)
      }}
    />
  )
}

function Dot({
  x,
  y,
  color,
  stroke = PAPER,
  r = 3.6,
}: {
  x: number
  y: number
  color: string
  stroke?: string
  r?: number
}) {
  return (
    <circle cx={x} cy={y} r={r} fill={color} stroke={stroke} strokeWidth={1.3} />
  )
}

function Legend({
  x,
  y,
  items,
}: {
  x: number
  y: number
  items: Array<{ label: string; color: string; dashed?: boolean }>
}) {
  return (
    <g>
      {items.map((item, index) => (
        <g key={item.label} transform={`translate(${x} ${y + index * 12})`}>
          <line
            x1={0}
            x2={13}
            y1={0}
            y2={0}
            stroke={item.color}
            strokeWidth={1.6}
            strokeDasharray={item.dashed ? '3 3' : undefined}
          />
          <Tick x={17} y={3} anchor="start">
            {item.label}
          </Tick>
        </g>
      ))}
    </g>
  )
}

function GridBox({
  x,
  y,
  w,
  h,
  cols = 4,
  rows = 4,
}: {
  x: number
  y: number
  w: number
  h: number
  cols?: number
  rows?: number
}) {
  return (
    <g aria-hidden>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={PAPER}
        stroke="rgba(26,26,26,0.18)"
      />
      {Array.from({ length: Math.max(cols - 1, 0) }, (_, index) => {
        const gx = x + ((index + 1) * w) / cols
        return (
          <line
            key={`gx-${index}`}
            x1={gx}
            x2={gx}
            y1={y}
            y2={y + h}
            stroke="rgba(26,26,26,0.08)"
          />
        )
      })}
      {Array.from({ length: Math.max(rows - 1, 0) }, (_, index) => {
        const gy = y + ((index + 1) * h) / rows
        return (
          <line
            key={`gy-${index}`}
            x1={x}
            x2={x + w}
            y1={gy}
            y2={gy}
            stroke="rgba(26,26,26,0.08)"
          />
        )
      })}
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* 1. 欧姆定律                                                         */
/* ------------------------------------------------------------------ */

function CirOhmsLaw({ meta, compact }: ModelProps) {
  const [r, setR] = useState(5)
  const [u, setU] = useState(10)
  const [mode, setMode] = useState<'fixR' | 'fixU'>('fixR')

  const reset = () => {
    setR(5)
    setU(10)
    setMode('fixR')
  }

  const fixedR = mode === 'fixR'
  const xMax = fixedR ? 12 : 20
  const xDomain: [number, number] = [0, xMax]
  const yDomain: [number, number] = [0, 6.5]
  const sx = scaleLinear(xDomain, [X0, X1])
  const sy = scaleLinear(yDomain, [Y1, Y0])

  const current = u / r
  const power = u * current

  const curve = fixedR
    ? svgFunctionPath((x) => x / r, 0, Math.min(xMax, 6.5 * r), sx, sy)
    : svgFunctionPath((x) => u / x, Math.max(0.4, u / 6.5), xMax, sx, sy)

  const pointX = sx(fixedR ? u : r)
  const pointY = sy(current)
  const anchor = pointX > X1 - 130 ? 'end' : 'start'
  const labelY = Math.max(pointY - 8, Y0 + 22)
  const xTickValues = linspace(0, xMax, fixedR ? 4 : 5)

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'U', value: `${fmt(u, 1)} V` },
        { label: 'I', value: `${fmt(current, 2)} A` },
        { label: 'P = UI', value: `${fmt(power, 2)} W` },
        { label: 'R', value: `${fmt(r, 1)} Ω` },
      ]}
      controls={
        <>
          <Choice
            label="工作方式"
            value={mode}
            options={[
              { value: 'fixR', label: '固定 R' },
              { value: 'fixU', label: '固定 U' },
            ]}
            onChange={setMode}
          />
          <Slider
            label="电阻 R"
            value={r}
            min={2}
            max={20}
            step={0.5}
            unit="Ω"
            onChange={setR}
          />
          <Slider
            label="电压 U"
            value={u}
            min={1}
            max={12}
            step={0.5}
            unit="V"
            onChange={setU}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：电压电流关系与工作点`}
      >
        <PlotGrid />
        <XTicks
          items={xTickValues.map((value) => ({
            at: sx(value),
            text: fmt(value, 0),
          }))}
        />
        <YTicks
          items={[0, 2, 4, 6].map((value) => ({
            at: sy(value),
            text: fmt(value, 0),
          }))}
        />

        <Label x={X0} y={18}>
          I / A
        </Label>
        <Label x={X1} y={18} anchor="end">
          {fixedR ? 'U / V' : 'R / Ω'}
        </Label>

        <path d={curve} fill="none" stroke={BLUE} strokeWidth={1.8} />

        <line
          x1={pointX}
          x2={pointX}
          y1={Y1}
          y2={pointY}
          stroke={MUTED}
          strokeWidth={0.8}
          strokeDasharray="3 3"
        />
        <line
          x1={X0}
          x2={pointX}
          y1={pointY}
          y2={pointY}
          stroke={MUTED}
          strokeWidth={0.8}
          strokeDasharray="3 3"
        />

        <Dot x={pointX} y={pointY} color={YELLOW} stroke={INK} />
        <Label
          x={pointX + (anchor === 'end' ? -7 : 7)}
          y={labelY}
          anchor={anchor}
          fill={INK}
        >
          {`工作点 (${fmt(u, 1)} V, ${fmt(current, 2)} A)`}
        </Label>

        <Label x={X1 - 6} y={Y0 + 12} anchor="end">
          {fixedR
            ? `I = U / R · 斜率 ${fmt(1 / r, 3)} A/V`
            : `I = U / R · U = ${fmt(u, 1)} V`}
        </Label>

        <DragBand
          x={X0}
          y={Y0}
          w={X1 - X0}
          h={Y1 - Y0}
          onFrac={(frac) => {
            if (fixedR) {
              setU(clamp(Math.round(frac * 24) / 2, 1, 12))
            } else {
              setR(clamp(Math.round(frac * 40) / 2, 2, 20))
            }
          }}
        />
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 2. 电阻串并联                                                       */
/* ------------------------------------------------------------------ */

function CirSeriesParallel({ meta, compact }: ModelProps) {
  const [r1, setR1] = useState(4)
  const [r2, setR2] = useState(6)
  const [mode, setMode] = useState<'series' | 'parallel'>('series')

  const reset = () => {
    setR1(4)
    setR2(6)
    setMode('series')
  }

  const supply = 10
  const series = mode === 'series'
  const req = series ? r1 + r2 : parallel(r1, r2)
  const total = supply / req
  const u1 = series ? total * r1 : supply
  const u2 = series ? total * r2 : supply
  const i1 = series ? total : supply / r1
  const i2 = series ? total : supply / r2

  const barMax = Math.max(r1, r2, req)
  const barW = (value: number) => Math.max(4, (value / barMax) * 288)
  const bars = [
    { label: 'R₁', value: r1, color: YELLOW, text: `${fmt(r1, 1)} Ω` },
    { label: 'R₂', value: r2, color: BLUE, text: `${fmt(r2, 1)} Ω` },
    { label: 'R_eq', value: req, color: RED, text: `${fmt(req, 2)} Ω` },
  ]

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={
        series
          ? [
              { label: 'R_eq', value: `${fmt(req, 2)} Ω` },
              { label: 'I', value: `${fmt(total, 3)} A` },
              { label: 'U₁', value: `${fmt(u1, 2)} V` },
              { label: 'U₂', value: `${fmt(u2, 2)} V` },
            ]
          : [
              { label: 'R_eq', value: `${fmt(req, 3)} Ω` },
              { label: 'I₁', value: `${fmt(i1, 3)} A` },
              { label: 'I₂', value: `${fmt(i2, 3)} A` },
              { label: 'I', value: `${fmt(total, 3)} A` },
            ]
      }
      controls={
        <>
          <Choice
            label="连接方式"
            value={mode}
            options={[
              { value: 'series', label: '串联' },
              { value: 'parallel', label: '并联' },
            ]}
            onChange={setMode}
          />
          <Slider
            label="电阻 R₁"
            value={r1}
            min={1}
            max={20}
            step={0.5}
            unit="Ω"
            onChange={setR1}
          />
          <Slider
            label="电阻 R₂"
            value={r2}
            min={1}
            max={20}
            step={0.5}
            unit="Ω"
            onChange={setR2}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：两电阻网络示意与等效电阻`}
      >
        <Label x={X0} y={20} fill={INK}>
          {series ? '串联网络 · 电流相同' : '并联网络 · 电压相同'}
        </Label>

        {series ? (
          <g>
            <line x1={70} y1={86} x2={450} y2={86} stroke={INK} strokeWidth={1.3} />
            <rect
              x={140}
              y={74}
              width={78}
              height={24}
              fill={YELLOW}
              stroke={INK}
              strokeWidth={1.2}
            />
            <rect
              x={302}
              y={74}
              width={78}
              height={24}
              fill={BLUE}
              stroke={INK}
              strokeWidth={1.2}
            />
            <Label x={179} y={90} anchor="middle" fill={INK} size={10}>
              R₁
            </Label>
            <Label x={341} y={90} anchor="middle" fill={PAPER} size={10}>
              R₂
            </Label>
            <Label x={179} y={64} anchor="middle" fill={INK}>
              {`${fmt(r1, 1)} Ω`}
            </Label>
            <Label x={341} y={64} anchor="middle" fill={INK}>
              {`${fmt(r2, 1)} Ω`}
            </Label>
            <Label x={70} y={78}>
              {`I = ${fmt(total, 3)} A →`}
            </Label>
            <Label x={179} y={112} anchor="middle">
              {`U₁ = ${fmt(u1, 2)} V`}
            </Label>
            <Label x={341} y={112} anchor="middle">
              {`U₂ = ${fmt(u2, 2)} V`}
            </Label>
          </g>
        ) : (
          <g>
            <line x1={104} y1={54} x2={448} y2={54} stroke={INK} strokeWidth={1.3} />
            <line x1={104} y1={128} x2={448} y2={128} stroke={INK} strokeWidth={1.3} />
            <line x1={104} y1={54} x2={104} y2={128} stroke={INK} strokeWidth={1.3} />
            <line x1={448} y1={54} x2={448} y2={128} stroke={INK} strokeWidth={1.3} />
            <line x1={214} y1={54} x2={214} y2={128} stroke={INK} strokeWidth={1.3} />
            <line x1={338} y1={54} x2={338} y2={128} stroke={INK} strokeWidth={1.3} />
            <rect
              x={202}
              y={78}
              width={24}
              height={26}
              fill={YELLOW}
              stroke={INK}
              strokeWidth={1.2}
            />
            <rect
              x={326}
              y={78}
              width={24}
              height={26}
              fill={BLUE}
              stroke={INK}
              strokeWidth={1.2}
            />
            <Label x={234} y={88} fill={INK} size={10}>
              R₁
            </Label>
            <Label x={358} y={88} fill={INK} size={10}>
              R₂
            </Label>
            <Label x={234} y={100}>
              {`${fmt(r1, 1)} Ω`}
            </Label>
            <Label x={358} y={100}>
              {`${fmt(r2, 1)} Ω`}
            </Label>
            <Label x={96} y={94} anchor="end">
              {`U = ${fmt(supply, 1)} V`}
            </Label>
            <Label x={214} y={148} anchor="middle">
              {`I₁ = ${fmt(i1, 3)} A`}
            </Label>
            <Label x={338} y={148} anchor="middle">
              {`I₂ = ${fmt(i2, 3)} A`}
            </Label>
          </g>
        )}

        <Label x={X0} y={166} fill={INK}>
          等效电阻对比
        </Label>
        {bars.map((bar, index) => {
          const y = 174 + index * 19
          return (
            <g key={bar.label}>
              <Label x={100} y={y + 8} anchor="end" fill={INK}>
                {bar.label}
              </Label>
              <rect
                x={106}
                y={y}
                width={barW(bar.value)}
                height={11}
                fill={bar.color}
              />
              <rect
                x={106}
                y={y}
                width={barW(bar.value)}
                height={11}
                fill="none"
                stroke={INK}
                strokeWidth={0.6}
              />
              <Label x={112 + barW(bar.value)} y={y + 8}>
                {bar.text}
              </Label>
            </g>
          )
        })}
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 3. RC 充放电                                                        */
/* ------------------------------------------------------------------ */

function CirRcCharge({ meta, compact }: ModelProps) {
  const [r, setR] = useState(5)
  const [c, setC] = useState(10)
  const [frac, setFrac] = useState(0.3)
  const [mode, setMode] = useState<'charge' | 'discharge'>('charge')

  const reset = () => {
    setR(5)
    setC(10)
    setFrac(0.3)
    setMode('charge')
  }

  const supply = 10
  const rOhm = r * 1000
  const cFarad = c * 1e-6
  const tau = rOhm * cFarad
  const tauMs = tau * 1000
  const tMaxMs = tau > 0 ? tauMs * 5 : 1
  const tMs = frac * tMaxMs
  const t = tMs / 1000

  const charging = mode === 'charge'
  const uC =
    tau > 0
      ? charging
        ? rcCharge(t, supply, rOhm, cFarad)
        : supply - rcCharge(t, supply, rOhm, cFarad)
      : NaN
  const iMa = tau > 0 ? (supply / r) * Math.exp(-t / tau) : NaN

  const sx = scaleLinear([0, tMaxMs], [X0, X1])
  const sy = scaleLinear([0, supply * 1.08], [Y1, Y0])
  const curve = svgFunctionPath(
    (xMs) => {
      const value = rcCharge(xMs / 1000, supply, rOhm, cFarad)
      return charging ? value : supply - value
    },
    0,
    tMaxMs,
    sx,
    sy,
  )
  const area = `${curve}L${sx(tMaxMs).toFixed(2)},${Y1}L${X0},${Y1}Z`
  const reference = charging ? supply * 0.632 : supply * 0.368
  const cursorX = sx(tMs)
  const cursorY = sy(uC)

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'τ = RC', value: tau > 0 ? `${fmt(tauMs, 2)} ms` : '—' },
        { label: 'u_C', value: `${fmt(uC, 2)} V` },
        { label: charging ? 'i' : 'i（反向）', value: `${fmt(iMa, 3)} mA` },
        { label: 't', value: `${fmt(tMs, 2)} ms` },
      ]}
      controls={
        <>
          <Choice
            label="过程"
            value={mode}
            options={[
              { value: 'charge', label: '充电' },
              { value: 'discharge', label: '放电' },
            ]}
            onChange={setMode}
          />
          <Slider
            label="电阻 R"
            value={r}
            min={1}
            max={10}
            step={0.5}
            unit="kΩ"
            onChange={setR}
          />
          <Slider
            label="电容 C"
            value={c}
            min={1}
            max={10}
            step={0.5}
            unit="µF"
            onChange={setC}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：电容电压随时间变化曲线`}
      >
        <PlotGrid />
        <XTicks
          items={[0, 1, 2, 3, 4, 5].map((k) => ({
            at: sx(tauMs * k),
            text: k === 0 ? '0' : k === 1 ? 'τ' : `${k}τ`,
          }))}
        />
        <YTicks
          items={[0, supply / 2, supply].map((value) => ({
            at: sy(value),
            text: fmt(value, 0),
          }))}
        />

        <Label x={X0} y={18}>
          u_C / V
        </Label>
        <Label x={X1} y={18} anchor="end">
          t / ms
        </Label>

        <path d={area} fill={BLUE} fillOpacity={0.06} stroke="none" />
        <path d={curve} fill="none" stroke={BLUE} strokeWidth={1.8} />

        <line
          x1={X0}
          x2={X1}
          y1={sy(supply)}
          y2={sy(supply)}
          stroke={MUTED}
          strokeWidth={0.8}
          strokeDasharray="4 3"
        />
        <Label x={X0 + 5} y={sy(supply) - 4} fill={MUTED}>
          U = 10 V
        </Label>

        <line
          x1={X0}
          x2={sx(tauMs)}
          y1={sy(reference)}
          y2={sy(reference)}
          stroke={HAIR}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <Label x={X0 + 5} y={sy(reference) - 4}>
          {charging ? '63.2%' : '36.8%'}
        </Label>

        <line
          x1={sx(tauMs)}
          x2={sx(tauMs)}
          y1={Y1}
          y2={Y0}
          stroke={YELLOW}
          strokeWidth={1.4}
          strokeDasharray="4 3"
        />
        <Label x={sx(tauMs) + 4} y={Y0 + 12} fill={INK}>
          τ
        </Label>
        <circle
          cx={sx(tauMs)}
          cy={sy(reference)}
          r={3}
          fill="none"
          stroke={INK}
          strokeWidth={1}
        />

        <line
          x1={cursorX}
          x2={cursorX}
          y1={Y0}
          y2={Y1}
          stroke={INK}
          strokeWidth={1}
          strokeDasharray="2 3"
        />
        <Dot x={cursorX} y={cursorY} color={RED} />
        <Label
          x={cursorX + (cursorX > X1 - 90 ? -6 : 6)}
          y={Y0 + 30}
          anchor={cursorX > X1 - 90 ? 'end' : 'start'}
          fill={INK}
        >
          {`t = ${fmt(tMs, 1)} ms`}
        </Label>

        <DragBand
          x={X0}
          y={Y0}
          w={X1 - X0}
          h={Y1 - Y0}
          onFrac={setFrac}
        />
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 4. RL 电流上升                                                      */
/* ------------------------------------------------------------------ */

function CirRlCurrent({ meta, compact }: ModelProps) {
  const [r, setR] = useState(4)
  const [l, setL] = useState(1.2)
  const [frac, setFrac] = useState(0.3)

  const reset = () => {
    setR(4)
    setL(1.2)
    setFrac(0.3)
  }

  const supply = 10
  const tau = l / r
  const tMax = tau * 5
  const t = frac * tMax
  const iInf = supply / r
  const current = rlCurrent(t, supply, r, l)
  const uL = supply * Math.exp(-t / tau)

  const sx = scaleLinear([0, tMax], [X0, X1])
  const sy = scaleLinear([0, iInf * 1.06], [Y1, Y0])
  const curve = svgFunctionPath((x) => rlCurrent(x, supply, r, l), 0, tMax, sx, sy)
  const area = `${curve}L${sx(tMax).toFixed(2)},${Y1}L${X0},${Y1}Z`
  const cursorX = sx(t)
  const cursorY = sy(current)

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'τ = L/R', value: `${fmt(tau, 3)} s` },
        { label: 'i', value: `${fmt(current, 2)} A` },
        { label: 'u_L', value: `${fmt(uL, 2)} V` },
        { label: 'i∞ = U/R', value: `${fmt(iInf, 2)} A` },
      ]}
      controls={
        <>
          <Slider
            label="电阻 R"
            value={r}
            min={1}
            max={10}
            step={0.5}
            unit="Ω"
            onChange={setR}
          />
          <Slider
            label="电感 L"
            value={l}
            min={0.2}
            max={2}
            step={0.1}
            unit="H"
            onChange={setL}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：电感电流随时间变化曲线`}
      >
        <PlotGrid />
        <XTicks
          items={[0, 1, 2, 3, 4, 5].map((k) => ({
            at: sx(tau * k),
            text: k === 0 ? '0' : k === 1 ? 'τ' : `${k}τ`,
          }))}
        />
        <YTicks
          items={[0, iInf / 2, iInf].map((value) => ({
            at: sy(value),
            text: fmt(value, 2),
          }))}
        />

        <Label x={X0} y={18}>
          i / A
        </Label>
        <Label x={X1} y={18} anchor="end">
          t / s
        </Label>

        <path d={area} fill={RED} fillOpacity={0.06} stroke="none" />
        <path d={curve} fill="none" stroke={RED} strokeWidth={1.8} />

        <line
          x1={X0}
          x2={X1}
          y1={sy(iInf)}
          y2={sy(iInf)}
          stroke={MUTED}
          strokeWidth={0.8}
          strokeDasharray="4 3"
        />
        <Label x={X0 + 5} y={sy(iInf) - 4} fill={MUTED}>
          i∞ = U / R
        </Label>

        <line
          x1={X0}
          x2={sx(tau)}
          y1={sy(iInf * 0.632)}
          y2={sy(iInf * 0.632)}
          stroke={HAIR}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <Label x={X0 + 5} y={sy(iInf * 0.632) - 4}>
          63.2%
        </Label>

        <line
          x1={sx(tau)}
          x2={sx(tau)}
          y1={Y1}
          y2={Y0}
          stroke={YELLOW}
          strokeWidth={1.4}
          strokeDasharray="4 3"
        />
        <Label x={sx(tau) + 4} y={Y0 + 12} fill={INK}>
          τ
        </Label>
        <circle
          cx={sx(tau)}
          cy={sy(iInf * 0.632)}
          r={3}
          fill="none"
          stroke={INK}
          strokeWidth={1}
        />

        <line
          x1={cursorX}
          x2={cursorX}
          y1={Y0}
          y2={Y1}
          stroke={INK}
          strokeWidth={1}
          strokeDasharray="2 3"
        />
        <Dot x={cursorX} y={cursorY} color={BLUE} />
        <Label
          x={cursorX + (cursorX > X1 - 90 ? -6 : 6)}
          y={Y0 + 30}
          anchor={cursorX > X1 - 90 ? 'end' : 'start'}
          fill={INK}
        >
          {`t = ${fmt(t, 3)} s`}
        </Label>

        <DragBand
          x={X0}
          y={Y0}
          w={X1 - X0}
          h={Y1 - Y0}
          onFrac={setFrac}
        />
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 5. 正弦交流波形                                                     */
/* ------------------------------------------------------------------ */

function CirAcWave({ meta, compact }: ModelProps) {
  const [um, setUm] = useState(6)
  const [f, setF] = useState(1.5)
  const [phi, setPhi] = useState(30)
  const [frac, setFrac] = useState(0.25)

  const reset = () => {
    setUm(6)
    setF(1.5)
    setPhi(30)
    setFrac(0.25)
  }

  const omega = 2 * Math.PI * f
  const period = 1 / f
  const tMax = period * 2
  const t = frac * tMax
  const phiRad = (phi * Math.PI) / 180
  const wave = (x: number) => um * Math.sin(omega * x + phiRad)
  const rms = um / Math.SQRT2

  const sx = scaleLinear([0, tMax], [X0, X1])
  const sy = scaleLinear([-10, 10], [Y1, Y0])
  const curve = svgFunctionPath(wave, 0, tMax, sx, sy)
  const cursorX = sx(t)
  const cursorY = sy(wave(t))

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'Uₘ', value: `${fmt(um, 2)} V` },
        { label: 'U_rms', value: `${fmt(rms, 2)} V` },
        { label: 'f', value: `${fmt(f, 2)} Hz` },
        { label: 'T = 1/f', value: `${fmt(period, 3)} s` },
        { label: 'φ', value: `${fmt(phi, 0)}°` },
        { label: 'u(t)', value: `${fmt(wave(t), 2)} V` },
      ]}
      controls={
        <>
          <Slider
            label="幅值 Uₘ"
            value={um}
            min={2}
            max={8}
            step={0.5}
            unit="V"
            onChange={setUm}
          />
          <Slider
            label="频率 f"
            value={f}
            min={0.5}
            max={3}
            step={0.1}
            unit="Hz"
            onChange={setF}
          />
          <Slider
            label="初相 φ"
            value={phi}
            min={-180}
            max={180}
            step={5}
            unit="°"
            onChange={setPhi}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：两个周期内的正弦电压波形`}
      >
        <PlotGrid />
        <XTicks
          items={[0, period, period * 2].map((value, index) => ({
            at: sx(value),
            text: index === 0 ? '0' : index === 1 ? 'T' : '2T',
          }))}
        />
        <YTicks
          items={linspace(-10, 10, 5).map((value) => ({
            at: sy(value),
            text: fmt(value, 0),
          }))}
        />

        <Label x={X0} y={18}>
          u / V
        </Label>
        <Label x={X1} y={18} anchor="end">
          t / s
        </Label>

        <line
          x1={X0}
          x2={X1}
          y1={sy(um)}
          y2={sy(um)}
          stroke={YELLOW}
          strokeWidth={1}
          strokeDasharray="4 3"
        />
        <Label x={X1 - 4} y={sy(um) - 4} anchor="end" fill={INK}>
          Uₘ
        </Label>

        <line
          x1={X0}
          x2={X1}
          y1={sy(rms)}
          y2={sy(rms)}
          stroke={BLUE}
          strokeWidth={1}
          strokeDasharray="4 3"
        />
        <Label x={X1 - 4} y={sy(rms) - 4} anchor="end" fill={BLUE}>
          U_rms
        </Label>

        <line
          x1={X0}
          x2={X1}
          y1={sy(0)}
          y2={sy(0)}
          stroke={INK}
          strokeWidth={0.9}
        />

        <line
          x1={sx(period)}
          x2={sx(period)}
          y1={Y0}
          y2={Y1}
          stroke={HAIR}
          strokeWidth={1}
          strokeDasharray="3 4"
        />
        <Label x={sx(period) + 4} y={Y0 + 12}>
          T
        </Label>

        <path d={curve} fill="none" stroke={BLUE} strokeWidth={1.8} />

        <line
          x1={cursorX}
          x2={cursorX}
          y1={Y0}
          y2={Y1}
          stroke={RED}
          strokeWidth={1}
          strokeDasharray="2 3"
        />
        <line
          x1={X0}
          x2={cursorX}
          y1={cursorY}
          y2={cursorY}
          stroke={RED}
          strokeWidth={0.8}
          strokeDasharray="2 3"
        />
        <Dot x={cursorX} y={cursorY} color={RED} />
        <Label
          x={cursorX + (cursorX > X1 - 100 ? -6 : 6)}
          y={Y0 + 30}
          anchor={cursorX > X1 - 100 ? 'end' : 'start'}
          fill={INK}
        >
          {`u = ${fmt(wave(t), 2)} V`}
        </Label>

        <DragBand
          x={X0}
          y={Y0}
          w={X1 - X0}
          h={Y1 - Y0}
          onFrac={setFrac}
        />
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 6. 相位差与相量                                                     */
/* ------------------------------------------------------------------ */

function arcPath(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
): string {
  const p1x = cx + r * Math.cos(from)
  const p1y = cy - r * Math.sin(from)
  const p2x = cx + r * Math.cos(to)
  const p2y = cy - r * Math.sin(to)
  const delta = to - from
  const large = Math.abs(delta) > Math.PI ? 1 : 0
  const sweep = delta > 0 ? 0 : 1
  return `M${p1x.toFixed(2)},${p1y.toFixed(2)}A${r},${r} 0 ${large} ${sweep} ${p2x.toFixed(2)},${p2y.toFixed(2)}`
}

function phaseRelation(dphi: number): string {
  if (Math.abs(dphi) < 1) return '同相'
  return dphi > 0 ? 'u 超前 i' : 'i 超前 u'
}

function CirPhasor({ meta, compact }: ModelProps) {
  const [im, setIm] = useState(5)
  const [dphi, setDphi] = useState(60)
  const [frac, setFrac] = useState(0.2)

  const reset = () => {
    setIm(5)
    setDphi(60)
    setFrac(0.2)
  }

  const um = 10
  const omega = 2 * Math.PI
  const period = 1
  const t = frac * period
  const phiRad = (dphi * Math.PI) / 180
  const uAt = (x: number) => um * Math.sin(omega * x)
  const iAt = (x: number) => im * Math.sin(omega * x - phiRad)

  const LX0 = 28
  const LX1 = 302
  const LY0 = 36
  const LY1 = 202
  const sxL = scaleLinear([0, period], [LX0, LX1])
  const syL = scaleLinear([-10, 10], [LY1, LY0])
  const uCurve = svgFunctionPath(uAt, 0, period, sxL, syL)
  const iCurve = svgFunctionPath(iAt, 0, period, sxL, syL)

  const cursorX = sxL(t)
  const uCursorY = syL(uAt(t))
  const iCursorY = syL(iAt(t))

  const cx = 408
  const cy = 120
  const radius = 62
  const alpha = omega * t
  const aU = alpha
  const aI = alpha - phiRad
  const uLen = radius
  const iLen = radius * (im / um)
  const tipUx = cx + uLen * Math.cos(aU)
  const tipUy = cy - uLen * Math.sin(aU)
  const tipIx = cx + iLen * Math.cos(aI)
  const tipIy = cy - iLen * Math.sin(aI)

  const midAngle = (aU + aI) / 2
  const arcR = 32

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'Δφ', value: `${fmt(dphi, 0)}°` },
        { label: '关系', value: phaseRelation(dphi) },
        { label: 'u(t)', value: `${fmt(uAt(t), 2)} V` },
        { label: 'i(t)', value: `${fmt(iAt(t), 2)} A` },
      ]}
      controls={
        <>
          <Slider
            label="相位差 Δφ"
            value={dphi}
            min={-180}
            max={180}
            step={5}
            unit="°"
            onChange={setDphi}
          />
          <Slider
            label="幅值 Iₘ"
            value={im}
            min={3}
            max={8}
            step={0.5}
            unit="A"
            onChange={setIm}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：同频正弦曲线与旋转相量`}
      >
        <defs>
          <marker
            id={`phasor-u-${meta.id}`}
            viewBox="0 0 8 8"
            refX={7}
            refY={4}
            markerWidth={6}
            markerHeight={6}
            orient="auto"
          >
            <path d="M0,0L8,4L0,8Z" fill={BLUE} />
          </marker>
          <marker
            id={`phasor-i-${meta.id}`}
            viewBox="0 0 8 8"
            refX={7}
            refY={4}
            markerWidth={6}
            markerHeight={6}
            orient="auto"
          >
            <path d="M0,0L8,4L0,8Z" fill={RED} />
          </marker>
        </defs>

        <GridBox x={LX0} y={LY0} w={LX1 - LX0} h={LY1 - LY0} cols={4} rows={4} />

        {[0, 0.5, 1].map((value, index) => (
          <g key={`lx-${index}`}>
            <line
              x1={sxL(value)}
              x2={sxL(value)}
              y1={LY1}
              y2={LY1 + 3}
              stroke={HAIR}
            />
            <Tick x={sxL(value)} y={LY1 + 11}>
              {index === 0 ? '0' : index === 1 ? 'T/2' : 'T'}
            </Tick>
          </g>
        ))}
        {[-10, 0, 10].map((value) => (
          <g key={`ly-${value}`}>
            <line
              x1={LX0 - 3}
              x2={LX0}
              y1={syL(value)}
              y2={syL(value)}
              stroke={HAIR}
            />
            <Tick x={LX0} y={syL(value) + 2.6} anchor="end">
              {fmt(value, 0)}
            </Tick>
          </g>
        ))}

        <Label x={LX0} y={26}>
          u / V · i / A
        </Label>
        <Label x={LX1} y={26} anchor="end">
          t / s
        </Label>

        <line
          x1={LX0}
          x2={LX1}
          y1={syL(0)}
          y2={syL(0)}
          stroke={INK}
          strokeWidth={0.9}
        />

        <path d={uCurve} fill="none" stroke={BLUE} strokeWidth={1.7} />
        <path d={iCurve} fill="none" stroke={RED} strokeWidth={1.7} />

        <line
          x1={cursorX}
          x2={cursorX}
          y1={LY0}
          y2={LY1}
          stroke={INK}
          strokeWidth={1}
          strokeDasharray="2 3"
        />
        <Dot x={cursorX} y={uCursorY} color={BLUE} />
        <Dot x={cursorX} y={iCursorY} color={RED} />

        <Legend
          x={LX0 + 8}
          y={LY1 - 26}
          items={[
            { label: 'u(t)', color: BLUE },
            { label: 'i(t)', color: RED },
          ]}
        />

        <Label x={cx} y={26} anchor="middle" fill={INK}>
          旋转相量
        </Label>

        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={HAIR}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <line
          x1={cx - radius - 8}
          x2={cx + radius + 8}
          y1={cy}
          y2={cy}
          stroke={HAIR}
          strokeWidth={1}
        />
        <line
          x1={cx}
          x2={cx}
          y1={cy - radius - 8}
          y2={cy + radius + 8}
          stroke={HAIR}
          strokeWidth={1}
        />

        <line
          x1={cx}
          y1={cy}
          x2={tipUx}
          y2={tipUy}
          stroke={BLUE}
          strokeWidth={1.8}
          markerEnd={`url(#phasor-u-${meta.id})`}
        />
        <line
          x1={cx}
          y1={cy}
          x2={tipIx}
          y2={tipIy}
          stroke={RED}
          strokeWidth={1.8}
          markerEnd={`url(#phasor-i-${meta.id})`}
        />

        <line
          x1={tipUx}
          x2={cx}
          y1={tipUy}
          y2={tipUy}
          stroke={BLUE}
          strokeWidth={0.8}
          strokeDasharray="2 3"
        />
        <line
          x1={tipIx}
          x2={cx}
          y1={tipIy}
          y2={tipIy}
          stroke={RED}
          strokeWidth={0.8}
          strokeDasharray="2 3"
        />

        {Math.abs(dphi) >= 1 && (
          <>
            <path
              d={arcPath(cx, cy, arcR, aI, aU)}
              fill="none"
              stroke={YELLOW}
              strokeWidth={1.6}
            />
            <Label
              x={cx + (arcR + 18) * Math.cos(midAngle)}
              y={cy - (arcR + 18) * Math.sin(midAngle) + 3}
              anchor="middle"
              fill={INK}
            >
              {`Δφ=${fmt(dphi, 0)}°`}
            </Label>
          </>
        )}

        <Label x={tipUx + 9 * Math.cos(aU)} y={tipUy - 9 * Math.sin(aU) + 3} fill={BLUE}>
          Uₘ
        </Label>
        <Label x={tipIx + 9 * Math.cos(aI)} y={tipIy - 9 * Math.sin(aI) + 3} fill={RED}>
          Iₘ
        </Label>

        <Label x={cx} y={250} anchor="middle">
          相量长度 ∝ 幅值 · 夹角 = 相位差
        </Label>

        <DragBand
          x={LX0}
          y={LY0}
          w={LX1 - LX0}
          h={LY1 - LY0}
          onFrac={setFrac}
        />
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 7. 戴维南等效                                                       */
/* ------------------------------------------------------------------ */

function CirThevenin({ meta, compact }: ModelProps) {
  const [uoc, setUoc] = useState(10)
  const [rth, setRth] = useState(4)
  const [rl, setRl] = useState(6)

  const reset = () => {
    setUoc(10)
    setRth(4)
    setRl(6)
  }

  const rlMin = 0.5
  const rlMax = 30
  const pmax = (uoc * uoc) / (4 * rth)
  const xDomain: [number, number] = [0, rlMax]
  const sx = scaleLinear(xDomain, [X0, X1])
  const syV = scaleLinear([0, uoc], [Y1, Y0])
  const syP = scaleLinear([0, pmax * 1.15], [Y1, Y0])

  const uAt = (x: number) => (uoc * x) / (x + rth)
  const iAt = (x: number) => uoc / (x + rth)
  const pAt = (x: number) => uAt(x) * iAt(x)

  const uCurve = svgFunctionPath(uAt, 0, rlMax, sx, syV)
  const pCurve = svgFunctionPath(pAt, 0, rlMax, sx, syP)

  const loadU = uAt(rl)
  const loadI = iAt(rl)
  const loadP = pAt(rl)

  const pointX = sx(rl)
  const uPointY = syV(loadU)
  const pPointY = syP(loadP)

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'U_L', value: `${fmt(loadU, 2)} V` },
        { label: 'I_L', value: `${fmt(loadI, 3)} A` },
        { label: 'P_L', value: `${fmt(loadP, 2)} W` },
        { label: 'P_max', value: `${fmt(pmax, 2)} W` },
      ]}
      controls={
        <>
          <Slider
            label="开路电压 U_oc"
            value={uoc}
            min={4}
            max={12}
            step={0.5}
            unit="V"
            onChange={setUoc}
          />
          <Slider
            label="等效内阻 R_th"
            value={rth}
            min={1}
            max={15}
            step={0.5}
            unit="Ω"
            onChange={setRth}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：端电压、功率随负载电阻变化`}
      >
        <PlotGrid />
        <XTicks
          items={linspace(0, rlMax, 4).map((value) => ({
            at: sx(value),
            text: fmt(value, 0),
          }))}
        />
        <YTicks
          items={[0, uoc / 2, uoc].map((value) => ({
            at: syV(value),
            text: fmt(value, 1),
          }))}
        />

        <Label x={X0} y={18}>
          U_L / V
        </Label>
        <Label x={X1 - 62} y={18} anchor="end">
          R_L / Ω
        </Label>
        <Label x={X1} y={18} anchor="end" fill={RED}>
          P_L / W
        </Label>

        {[pmax / 2, pmax].map((value) => (
          <Tick key={`p-${value}`} x={X1 + 4} y={syP(value) + 2.6} anchor="start" fill={RED}>
            {fmt(value, 1)}
          </Tick>
        ))}

        <path d={pCurve} fill="none" stroke={RED} strokeWidth={1.7} />
        <path d={uCurve} fill="none" stroke={BLUE} strokeWidth={1.8} />

        <Legend
          x={X1 - 118}
          y={Y1 - 36}
          items={[
            { label: 'U_L(R_L)', color: BLUE },
            { label: 'P_L(R_L)', color: RED },
          ]}
        />

        <line
          x1={sx(rth)}
          x2={sx(rth)}
          y1={Y1}
          y2={Y0}
          stroke={YELLOW}
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
        <Dot x={sx(rth)} y={syP(pmax)} color={YELLOW} stroke={INK} r={4} />
        <Label x={sx(rth) + 7} y={syP(pmax) - 6} fill={INK}>
          P_max
        </Label>
        <Label x={sx(rth) + 4} y={Y1 - 6} fill={INK}>
          R_L = R_th
        </Label>

        <line
          x1={pointX}
          x2={pointX}
          y1={Y1}
          y2={uPointY}
          stroke={MUTED}
          strokeWidth={0.8}
          strokeDasharray="3 3"
        />
        <line
          x1={X0}
          x2={pointX}
          y1={uPointY}
          y2={uPointY}
          stroke={MUTED}
          strokeWidth={0.8}
          strokeDasharray="3 3"
        />

        <Dot x={pointX} y={uPointY} color={BLUE} />
        <Dot x={pointX} y={pPointY} color={RED} />

        <Label
          x={pointX + (pointX > X1 - 130 ? -7 : 7)}
          y={Math.max(uPointY - 8, Y0 + 34)}
          anchor={pointX > X1 - 130 ? 'end' : 'start'}
          fill={INK}
        >
          {`R_L = ${fmt(rl, 1)} Ω`}
        </Label>

        <DragBand
          x={X0}
          y={Y0}
          w={X1 - X0}
          h={Y1 - Y0}
          onFrac={(frac) => setRl(rlMin + frac * (rlMax - rlMin))}
        />
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'cir-ohms-law': CirOhmsLaw,
  'cir-series-parallel': CirSeriesParallel,
  'cir-rc-charge': CirRcCharge,
  'cir-rl-current': CirRlCurrent,
  'cir-ac-wave': CirAcWave,
  'cir-phasor': CirPhasor,
  'cir-thevenin': CirThevenin,
}
