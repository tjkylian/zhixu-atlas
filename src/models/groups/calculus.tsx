/**
 * 高等数学动态模型（M-01 ~ M-12）
 * 全部图形由真实数学关系逐点计算，纯 SVG，无动画。
 */

import { useId, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import {
  Choice,
  FIG_H,
  FIG_W,
  ModelFrame,
  PlotGrid,
  Slider,
  Tick,
} from '../ui'
import {
  clamp,
  fmt,
  linspace,
  riemannSum,
  scaleLinear,
  secantSlope,
  svgFunctionPath,
  taylorSin,
} from '../math'
import type { ModelComponent, ModelId, ModelProps } from '../types'

const W = FIG_W
const H = FIG_H
const PAD = 26
const INK = '#1A1A1A'
const BLUE = '#002FA7'
const RED = '#C93A26'
const YELLOW = '#F2C200'
const PAPER = '#FAF7EF'
const MONO = "'JetBrains Mono', monospace"

interface AxesProps {
  sx: (value: number) => number
  sy: (value: number) => number
  xTicks: number[]
  yTicks: number[]
  xLabel?: string
  yLabel?: string
  tickDigits?: number
}

/** 坐标轴：原点在视窗内时画出零轴，否则贴边绘制 */
function Axes({ sx, sy, xTicks, yTicks, xLabel, yLabel, tickDigits = 1 }: AxesProps) {
  const axisY = clamp(sy(0), PAD, H - PAD)
  const axisX = clamp(sx(0), PAD, W - PAD)
  return (
    <g>
      <line x1={PAD} y1={axisY} x2={W - PAD} y2={axisY} stroke={INK} strokeWidth={1} />
      <line x1={axisX} y1={PAD} x2={axisX} y2={H - PAD} stroke={INK} strokeWidth={1} />
      {xTicks.map((value) => (
        <g key={`x-${value}`}>
          <line x1={sx(value)} y1={axisY} x2={sx(value)} y2={axisY + 3} stroke={INK} />
          <Tick x={sx(value)} y={axisY + 12}>
            {fmt(value, Number.isInteger(value) ? 0 : tickDigits)}
          </Tick>
        </g>
      ))}
      {yTicks.map((value) => (
        <g key={`y-${value}`}>
          <line x1={axisX - 3} y1={sy(value)} x2={axisX} y2={sy(value)} stroke={INK} />
          <Tick x={axisX} y={sy(value) + 3} anchor="end">
            {fmt(value, Number.isInteger(value) ? 0 : tickDigits)}
          </Tick>
        </g>
      ))}
      {xLabel && (
        <Tick x={W - PAD} y={axisY - 5} anchor="end">
          {xLabel}
        </Tick>
      )}
      {yLabel && (
        <Tick x={axisX + 5} y={PAD + 8}>
          {yLabel}
        </Tick>
      )}
    </g>
  )
}

function Label({
  x,
  y,
  children,
  color = INK,
  anchor = 'start',
  size = 10.5,
}: {
  x: number
  y: number
  children: ReactNode
  color?: string
  anchor?: 'start' | 'middle' | 'end'
  size?: number
}) {
  return (
    <text x={x} y={y} fontFamily={MONO} fontSize={size} fill={color} textAnchor={anchor}>
      {children}
    </text>
  )
}

/** 透明拖动层：把手型坐标归一化后交给模型换算 */
function PlotDrag({
  x,
  y,
  width,
  height,
  onDrag,
}: {
  x: number
  y: number
  width: number
  height: number
  onDrag: (u: number, v: number) => void
}) {
  const handle = (event: ReactPointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const u = clamp((event.clientX - rect.left) / Math.max(rect.width, 1), 0, 1)
    const v = clamp((event.clientY - rect.top) / Math.max(rect.height, 1), 0, 1)
    onDrag(u, v)
  }
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill="transparent"
      style={{ cursor: 'crosshair', touchAction: 'none' }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        handle(event)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) handle(event)
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId)
        }
      }}
      onPointerCancel={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId)
        }
      }}
    />
  )
}

function usePlotClip(): string {
  return useId().replace(/:/g, '')
}

/* ---------------------------------------------------------------- M-01 */
function CalcFunctionFamily({ meta, compact }: ModelProps) {
  const [a, setA] = useState(1)
  const [h, setH] = useState(0.6)
  const [k, setK] = useState(-1)
  const clip = usePlotClip()
  const b = -2 * a * h
  const c = k + a * h * h
  const f = (x: number) => a * x * x + b * x + c
  const sx = scaleLinear([-3, 3], [PAD, W - PAD])
  const sy = scaleLinear([-4, 5], [H - PAD, PAD])
  const discriminant = b * b - 4 * a * c
  const roots =
    k <= 0
      ? `x=${fmt(h - Math.sqrt(-k / a), 2)} / ${fmt(h + Math.sqrt(-k / a), 2)}`
      : '—'
  const reset = () => {
    setA(1)
    setH(0.6)
    setK(-1)
  }
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <Slider label="a（开口）" value={a} min={0.2} max={2.4} step={0.1} onChange={setA} />
      }
      readouts={[
        { label: '顶点', value: `(${fmt(h, 2)}, ${fmt(k, 2)})` },
        { label: 'a', value: fmt(a, 2) },
        { label: '判别式', value: fmt(discriminant, 2) },
        { label: '实根', value: roots },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <defs>
          <clipPath id={clip}>
            <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
          </clipPath>
        </defs>
        <Axes sx={sx} sy={sy} xTicks={[-3, -2, -1, 0, 1, 2, 3]} yTicks={[-4, -2, 0, 2, 4]} xLabel="x" yLabel="y" />
        <g clipPath={`url(#${clip})`}>
          <line x1={sx(h)} y1={PAD} x2={sx(h)} y2={H - PAD} stroke={BLUE} strokeWidth={1} strokeDasharray="3 3" />
          <path d={svgFunctionPath(f, -3, 3, sx, sy, 220)} fill="none" stroke={meta.accent} strokeWidth={1.6} />
        </g>
        <circle cx={sx(h)} cy={sy(k)} r={4.5} fill={YELLOW} stroke={INK} strokeWidth={1.2} />
        {k <= 0 && (
          <>
            <circle cx={sx(h - Math.sqrt(-k / a))} cy={sy(0)} r={3} fill={RED} />
            <circle cx={sx(h + Math.sqrt(-k / a))} cy={sy(0)} r={3} fill={RED} />
          </>
        )}
        <Label x={sx(h) + 6} y={sy(k) - 6} color={BLUE}>
          顶点
        </Label>
        {!compact && (
          <Label x={PAD + 6} y={PAD + 12} color={INK}>
            y = a(x − h)² + k
          </Label>
        )}
        <PlotDrag
          x={PAD}
          y={PAD}
          width={W - 2 * PAD}
          height={H - 2 * PAD}
          onDrag={(u, v) => {
            setH(clamp(-3 + u * 6, -2.3, 2.3))
            setK(clamp(5 - v * 9, -3, 4))
          }}
        />
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-02 */
function CalcLimit({ meta, compact }: ModelProps) {
  const [x, setX] = useState(0.6)
  const [epsilon, setEpsilon] = useState(0.35)
  const f = (value: number) =>
    Math.abs(value - 1) < 1e-9 ? NaN : (value * value - 1) / (value - 1)
  const fx = f(x)
  const gap = Number.isFinite(fx) ? Math.abs(fx - 2) : NaN
  const sx = scaleLinear([0, 2.2], [PAD, W - PAD])
  const sy = scaleLinear([0, 3.4], [H - PAD, PAD])
  const reset = () => {
    setX(0.6)
    setEpsilon(0.35)
  }
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <Slider label="ε" value={epsilon} min={0.05} max={0.8} step={0.01} onChange={setEpsilon} />
      }
      readouts={[
        { label: 'x', value: fmt(x, 3) },
        { label: 'f(x)', value: fmt(fx, 3) },
        { label: '|f−2|', value: fmt(gap, 3) },
        { label: 'ε', value: fmt(epsilon, 2) },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <Axes sx={sx} sy={sy} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 1, 2, 3]} xLabel="x" yLabel="y" />
        <rect
          x={sx(0.05)}
          y={sy(2 + epsilon)}
          width={sx(2.15) - sx(0.05)}
          height={sy(2 - epsilon) - sy(2 + epsilon)}
          fill={YELLOW}
          opacity={0.24}
        />
        <line x1={PAD} y1={sy(2)} x2={W - PAD} y2={sy(2)} stroke={BLUE} strokeWidth={1} strokeDasharray="4 3" />
        <path d={svgFunctionPath(f, 0, 2.2, sx, sy, 180)} fill="none" stroke={meta.accent} strokeWidth={1.6} />
        <circle cx={sx(1)} cy={sy(2)} r={4.5} fill={PAPER} stroke={INK} strokeWidth={1.6} />
        {Number.isFinite(fx) && (
          <>
            <line x1={sx(x)} y1={sy(fx)} x2={sx(x)} y2={sy(0)} stroke={RED} strokeWidth={1} strokeDasharray="2 3" />
            <line x1={sx(0)} y1={sy(fx)} x2={sx(x)} y2={sy(fx)} stroke={RED} strokeWidth={1} strokeDasharray="2 3" />
            <circle cx={sx(x)} cy={sy(fx)} r={4} fill={RED} stroke={PAPER} strokeWidth={1} />
          </>
        )}
        <Label x={sx(1) + 7} y={sy(2) - 7} color={INK}>
          (1, 2) 空心
        </Label>
        {!compact && (
          <Label x={PAD + 6} y={PAD + 12} color={INK}>
            f(x) = (x²−1)/(x−1) = x+1 (x≠1)
          </Label>
        )}
        <Label
          x={W - PAD - 4}
          y={sy(2) - epsilon - 5}
          anchor="end"
          color={BLUE}
          size={10}
        >
          2 ± ε
        </Label>
        <Label x={sx(x) + 6} y={sy(fx) + 12} color={Number.isFinite(gap) && gap < epsilon ? BLUE : RED}>
          {Number.isFinite(gap) && gap < epsilon ? '落入 ε 带' : `|f−2|=${fmt(gap, 2)}`}
        </Label>
        <PlotDrag
          x={PAD}
          y={PAD}
          width={W - 2 * PAD}
          height={H - 2 * PAD}
          onDrag={(u) => setX(clamp(u * 2.2, 0.15, 2.05))}
        />
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-03 */
function CalcImportantLimit({ meta, compact }: ModelProps) {
  const [logX, setLogX] = useState(-0.5)
  const x = 10 ** logX
  const value = Math.sin(x) / x
  const lxMin = -2
  const lxMax = Math.log10(3.2)
  const lxScale = scaleLinear([lxMin, lxMax], [PAD + 4, W - PAD - 4])
  const sx = (input: number) => lxScale(Math.log10(clamp(input, 0.01, 3.2)))
  const sy = scaleLinear([-0.15, 1.1], [H - PAD, PAD])
  const ticks = [0.01, 0.1, 1, Math.PI]
  const trend = [0.1, 0.01, 0.001]
    .map((item) => fmt(Math.sin(item) / item, 4))
    .join(' / ')
  const reset = () => setLogX(-0.5)
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <Slider label="lg x" value={logX} min={lxMin} max={lxMax} step={0.002} onChange={setLogX} />
      }
      readouts={[
        { label: 'x', value: fmt(x, 4) },
        { label: 'sin x / x', value: fmt(value, 4) },
        { label: 'x=0.1/0.01/0.001', value: trend },
        { label: 'x→0⁺', value: '1' },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <line x1={PAD} y1={sy(0)} x2={W - PAD} y2={sy(0)} stroke={INK} strokeWidth={1} />
        {ticks.map((tick) => (
          <g key={`t-${tick}`}>
            <line x1={sx(tick)} y1={sy(0)} x2={sx(tick)} y2={sy(0) + 3} stroke={INK} />
            <Tick x={sx(tick)} y={sy(0) + 12}>
              {tick === Math.PI ? 'π' : fmt(tick, 2)}
            </Tick>
          </g>
        ))}
        {[0, 0.5, 1].map((tick) => (
          <g key={`v-${tick}`}>
            <line x1={PAD} y1={sy(tick)} x2={PAD + 3} y2={sy(tick)} stroke={INK} />
            <Tick x={PAD} y={sy(tick) + 3} anchor="end">
              {fmt(tick, 1)}
            </Tick>
          </g>
        ))}
        <Label x={W - PAD} y={sy(0) - 5} anchor="end" color={INK}>
          x（对数刻度）
        </Label>
        <line x1={PAD} y1={sy(1)} x2={W - PAD} y2={sy(1)} stroke={BLUE} strokeWidth={1} strokeDasharray="4 3" />
        <path
          d={svgFunctionPath((input) => Math.sin(input) / input, 0.01, 3.2, sx, sy, 260)}
          fill="none"
          stroke={meta.accent}
          strokeWidth={1.6}
        />
        <line x1={sx(x)} y1={sy(value)} x2={sx(x)} y2={sy(0)} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
        <line x1={sx(x)} y1={sy(value)} x2={PAD} y2={sy(value)} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
        <circle cx={sx(x)} cy={sy(value)} r={4} fill={YELLOW} stroke={INK} strokeWidth={1} />
        <Tick x={W - PAD} y={sy(1) - 5} anchor="end">
          y = 1
        </Tick>
        {!compact && (
          <>
            <Label x={PAD + 6} y={PAD + 12} color={INK}>
              lim(x→0) sin x / x = 1
            </Label>
            <Label x={W - PAD - 4} y={H - PAD - 6} anchor="end" color={RED} size={10}>
              三点趋势：0.1 → 0.01 → 0.001
            </Label>
          </>
        )}
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-04 */
type EquivalentTarget = 'sin' | 'tan' | 'ln' | 'cos'

function CalcEquivalent({ meta, compact }: ModelProps) {
  const [target, setTarget] = useState<EquivalentTarget>('sin')
  const [x, setX] = useState(0.32)
  const f =
    target === 'sin'
      ? Math.sin
      : target === 'tan'
        ? Math.tan
        : target === 'ln'
          ? (value: number) => Math.log1p(value)
          : (value: number) => 1 - Math.cos(value)
  const ref =
    target === 'cos' ? (value: number) => (value * value) / 2 : (value: number) => value
  const refLabel = target === 'cos' ? 'x²/2' : 'x'
  const name =
    target === 'sin' ? 'sin x' : target === 'tan' ? 'tan x' : target === 'ln' ? 'ln(1+x)' : '1−cos x'
  const yMax = target === 'cos' ? 0.16 : 0.62
  const sx = scaleLinear([0, 0.5], [PAD, W - PAD])
  const sy = scaleLinear([0, yMax], [H - PAD, PAD])
  const value = f(x)
  const refValue = ref(x)
  const ratio = refValue > 1e-12 ? value / refValue : NaN
  const reset = () => {
    setTarget('sin')
    setX(0.32)
  }
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Choice
            label="比较对象"
            value={target}
            options={[
              { value: 'sin', label: 'sin x' },
              { value: 'tan', label: 'tan x' },
              { value: 'ln', label: 'ln(1+x)' },
              { value: 'cos', label: '1−cos x' },
            ]}
            onChange={setTarget}
          />
          <Slider label="x" value={x} min={0.005} max={0.5} step={0.001} onChange={setX} />
        </>
      }
      readouts={[
        { label: 'x', value: fmt(x, 3) },
        { label: name, value: fmt(value, 4) },
        { label: refLabel, value: fmt(refValue, 4) },
        { label: '比值', value: fmt(ratio, 4) },
        { label: '1−比值', value: fmt(1 - ratio, 4) },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <Axes
          sx={sx}
          sy={sy}
          xTicks={[0, 0.1, 0.2, 0.3, 0.4, 0.5]}
          yTicks={target === 'cos' ? [0, 0.05, 0.1, 0.15] : [0, 0.2, 0.4, 0.6]}
          xLabel="x"
          yLabel="y"
          tickDigits={2}
        />
        <path d={svgFunctionPath(ref, 0, 0.5, sx, sy, 120)} fill="none" stroke={BLUE} strokeWidth={1.4} strokeDasharray="5 3" />
        <path d={svgFunctionPath(f, 0, 0.5, sx, sy, 160)} fill="none" stroke={meta.accent} strokeWidth={1.8} />
        <line x1={sx(x)} y1={sy(value)} x2={sx(x)} y2={sy(0)} stroke={RED} strokeWidth={1} strokeDasharray="2 3" />
        <circle cx={sx(x)} cy={sy(value)} r={4} fill={RED} stroke={PAPER} strokeWidth={1} />
        <circle cx={sx(x)} cy={sy(refValue)} r={3} fill={BLUE} />
        <Label x={sx(0.5) - 2} y={sy(0.5 * yMax)} anchor="end" color={BLUE}>
          {refLabel}
        </Label>
        <Label x={sx(0.5) - 2} y={PAD + 12} anchor="end" color={meta.accent}>
          {name}
        </Label>
        {!compact && (
          <Label x={PAD + 6} y={PAD + 12} color={INK}>
            {name} / {refLabel} → 1 (x→0⁺)
          </Label>
        )}
        <Label x={PAD + 8} y={H - PAD - 8} color={INK} size={10}>
          比值 = {fmt(ratio, 3)}
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-05 */
function CalcSecant({ meta, compact }: ModelProps) {
  const [xb, setXb] = useState(2.2)
  const clip = usePlotClip()
  const f = (value: number) => value * value
  const xMin = -0.4
  const xMax = 2.9
  const sx = scaleLinear([xMin, xMax], [PAD, W - PAD])
  const sy = scaleLinear([-0.6, 8.4], [H - PAD, PAD])
  const h = xb - 1
  const slope = secantSlope(f, 1, h)
  const at = (value: number) => (Number.isFinite(slope) ? f(1) + slope * (value - 1) : NaN)
  const reset = () => setXb(2.2)
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'Δx', value: fmt(h, 3) },
        { label: '割线斜率', value: fmt(slope, 3) },
        { label: '切线斜率', value: '2.000' },
        { label: '|差|', value: fmt(Math.abs(slope - 2), 3) },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <defs>
          <clipPath id={clip}>
            <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
          </clipPath>
        </defs>
        <Axes sx={sx} sy={sy} xTicks={[-0.4, 0, 1, 2, 2.9]} yTicks={[0, 2, 4, 6, 8]} xLabel="x" yLabel="y" />
        <g clipPath={`url(#${clip})`}>
          <path d={svgFunctionPath(f, xMin, xMax, sx, sy, 200)} fill="none" stroke={meta.accent} strokeWidth={1.6} />
          {Number.isFinite(slope) && (
            <line
              x1={sx(xMin)}
              y1={sy(at(xMin))}
              x2={sx(xMax)}
              y2={sy(at(xMax))}
              stroke={BLUE}
              strokeWidth={1.3}
            />
          )}
          <line x1={sx(xMin)} y1={sy(2 * xMin - 1)} x2={sx(xMax)} y2={sy(2 * xMax - 1)} stroke={RED} strokeWidth={1} strokeDasharray="4 3" />
        </g>
        <line x1={sx(xb)} y1={sy(f(xb))} x2={sx(xb)} y2={sy(0)} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
        <line x1={sx(1)} y1={sy(1)} x2={sx(xb)} y2={sy(1)} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
        <circle cx={sx(1)} cy={sy(1)} r={4} fill={BLUE} stroke={PAPER} strokeWidth={1} />
        <circle cx={sx(xb)} cy={sy(f(xb))} r={5} fill={YELLOW} stroke={INK} strokeWidth={1.2} />
        <Label x={sx(1) - 8} y={sy(1) - 7} anchor="end" color={BLUE}>
          A(1,1)
        </Label>
        <Label x={sx(xb) + 7} y={sy(f(xb)) - 6} color={INK}>
          B
        </Label>
        <Label x={sx((1 + xb) / 2)} y={sy(1) - 5} anchor="middle" color={RED}>
          Δx
        </Label>
        {!compact && (
          <>
            <Label x={PAD + 66} y={PAD + 12} color={INK}>
              f(x) = x²，A 固定，B 沿曲线滑动
            </Label>
            <Label x={PAD + 66} y={PAD + 24} color={BLUE} size={10}>
              蓝色实线：割线；红色虚线：A 处切线
            </Label>
          </>
        )}
        <PlotDrag
          x={PAD}
          y={PAD}
          width={W - 2 * PAD}
          height={H - 2 * PAD}
          onDrag={(u) => setXb(clamp(xMin + u * (xMax - xMin), 0.2, 2.75))}
        />
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-06 */
function CalcTangent({ meta, compact }: ModelProps) {
  const [x0, setX0] = useState(0.5)
  const clip = usePlotClip()
  const f = (value: number) => value ** 3 - 3 * value + 2
  const df = (value: number) => 3 * value * value - 3
  const xMin = -2.1
  const xMax = 2.1
  const sx = scaleLinear([xMin, xMax], [PAD, W - PAD])
  const sy = scaleLinear([-2.5, 5.5], [H - PAD, PAD])
  const f0 = f(x0)
  const slope = df(x0)
  const intercept = f0 - slope * x0
  const at = (value: number) => f0 + slope * (value - x0)
  const equation = `y = ${fmt(slope, 2)}x ${intercept < 0 ? '−' : '+'} ${fmt(Math.abs(intercept), 2)}`
  const angle = Number.isFinite(slope) ? (Math.atan(slope) * 180) / Math.PI : NaN
  const reset = () => setX0(0.5)
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'x₀', value: fmt(x0, 2) },
        { label: 'f(x₀)', value: fmt(f0, 2) },
        { label: 'f′(x₀)', value: fmt(slope, 2) },
        { label: '倾角', value: `${fmt(angle, 1)}°` },
        { label: '切线', value: equation },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <defs>
          <clipPath id={clip}>
            <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
          </clipPath>
        </defs>
        <Axes sx={sx} sy={sy} xTicks={[-2, -1, 0, 1, 2]} yTicks={[-2, 0, 2, 4]} xLabel="x" yLabel="y" />
        <g clipPath={`url(#${clip})`}>
          <path d={svgFunctionPath(f, xMin, xMax, sx, sy, 220)} fill="none" stroke={meta.accent} strokeWidth={1.6} />
          <line x1={sx(xMin)} y1={sy(at(xMin))} x2={sx(xMax)} y2={sy(at(xMax))} stroke={BLUE} strokeWidth={1.4} />
        </g>
        <line x1={sx(x0)} y1={sy(f0)} x2={sx(x0)} y2={sy(0)} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
        <circle cx={sx(x0)} cy={sy(f0)} r={5} fill={YELLOW} stroke={INK} strokeWidth={1.2} />
        <Label x={sx(x0) + 7} y={sy(f0) - 7} color={INK}>
          P({fmt(x0, 2)}, {fmt(f0, 2)})
        </Label>
        {!compact && (
          <Label x={PAD + 6} y={PAD + 12} color={INK}>
            f(x) = x³ − 3x + 2
          </Label>
        )}
        <Label x={PAD + 6} y={H - PAD - 7} color={BLUE} size={10}>
          k = f′(x₀) = {fmt(slope, 2)}
        </Label>
        <PlotDrag
          x={PAD}
          y={PAD}
          width={W - 2 * PAD}
          height={H - 2 * PAD}
          onDrag={(u) => setX0(clamp(xMin + u * (xMax - xMin), -2, 2))}
        />
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-07 */
function CalcExtrema({ meta, compact }: ModelProps) {
  const [k, setK] = useState(1)
  const clip = usePlotClip()
  const root = Math.sqrt(k)
  const f = (value: number) => value ** 3 - 3 * k * value
  const xMin = -2.6
  const xMax = 2.6
  const sx = scaleLinear([xMin, xMax], [PAD, W - PAD])
  const sy = scaleLinear([-5.2, 5.2], [H - PAD, PAD])
  const maxValue = f(-root)
  const minValue = f(root)
  const reset = () => setK(1)
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <Slider label="k（f = x³ − 3kx）" value={k} min={0.4} max={1.8} step={0.05} onChange={setK} />
      }
      readouts={[
        { label: 'k', value: fmt(k, 2) },
        { label: '驻点', value: `x = ±${fmt(root, 2)}` },
        { label: '极大值', value: fmt(maxValue, 2) },
        { label: '极小值', value: fmt(minValue, 2) },
        { label: '增区间', value: `x<${fmt(-root, 2)} 或 x>${fmt(root, 2)}` },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <defs>
          <clipPath id={clip}>
            <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
          </clipPath>
        </defs>
        <Axes sx={sx} sy={sy} xTicks={[-2, -1, 0, 1, 2]} yTicks={[-4, -2, 0, 2, 4]} xLabel="x" yLabel="y" />
        <g clipPath={`url(#${clip})`}>
          <path d={svgFunctionPath(f, xMin, -root, sx, sy, 90)} fill="none" stroke={BLUE} strokeWidth={1.9} />
          <path d={svgFunctionPath(f, -root, root, sx, sy, 90)} fill="none" stroke={RED} strokeWidth={1.9} />
          <path d={svgFunctionPath(f, root, xMax, sx, sy, 90)} fill="none" stroke={BLUE} strokeWidth={1.9} />
          <line x1={sx(-root) - 16} y1={sy(maxValue)} x2={sx(-root) + 16} y2={sy(maxValue)} stroke={INK} strokeWidth={1} />
          <line x1={sx(root) - 16} y1={sy(minValue)} x2={sx(root) + 16} y2={sy(minValue)} stroke={INK} strokeWidth={1} />
        </g>
        <circle cx={sx(-root)} cy={sy(maxValue)} r={4} fill={YELLOW} stroke={INK} strokeWidth={1.2} />
        <circle cx={sx(root)} cy={sy(minValue)} r={4} fill={YELLOW} stroke={INK} strokeWidth={1.2} />
        <Label x={sx(-root) - 8} y={sy(maxValue) - 8} anchor="end" color={RED} size={10}>
          极大
        </Label>
        <Label x={sx(root) + 8} y={sy(minValue) + 13} color={RED} size={10}>
          极小
        </Label>
        {!compact && (
          <>
            <Label x={PAD + 6} y={PAD + 12} color={INK}>
              f′(x) = 3x² − 3k
            </Label>
            <line x1={PAD + 8} y1={PAD + 24} x2={PAD + 24} y2={PAD + 24} stroke={BLUE} strokeWidth={2} />
            <Label x={PAD + 28} y={PAD + 27} color={INK} size={10}>
              增
            </Label>
            <line x1={PAD + 46} y1={PAD + 24} x2={PAD + 62} y2={PAD + 24} stroke={RED} strokeWidth={2} />
            <Label x={PAD + 66} y={PAD + 27} color={INK} size={10}>
              减
            </Label>
          </>
        )}
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-08 */
function CalcChain({ meta, compact }: ModelProps) {
  const [x, setX] = useState(1.1)
  const f = (value: number) => Math.sin(value * value)
  const sx = scaleLinear([0, 2.2], [PAD, W - PAD])
  const sy = scaleLinear([-1.15, 1.15], [H - PAD, PAD])
  const u = x * x
  const outer = Math.cos(u)
  const inner = 2 * x
  const total = outer * inner
  const value = Math.sin(u)
  const reset = () => setX(1.1)
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={<Slider label="x" value={x} min={0} max={2.2} step={0.01} onChange={setX} />}
      readouts={[
        { label: 'u = x²', value: fmt(u, 3) },
        { label: 'dy/du', value: fmt(outer, 3) },
        { label: 'du/dx', value: fmt(inner, 3) },
        { label: 'dy/dx', value: fmt(total, 3) },
        { label: 'y', value: fmt(value, 3) },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <Axes sx={sx} sy={sy} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[-1, 0, 1]} xLabel="x" yLabel="y" />
        <path d={svgFunctionPath(f, 0, 2.2, sx, sy, 240)} fill="none" stroke={meta.accent} strokeWidth={1.6} />
        <line x1={sx(x)} y1={sy(value)} x2={sx(x)} y2={sy(0)} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
        <line x1={PAD} y1={sy(value)} x2={sx(x)} y2={sy(value)} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
        <circle cx={sx(x)} cy={sy(value)} r={4.5} fill={YELLOW} stroke={INK} strokeWidth={1.2} />
        {!compact && (
          <>
            <Label x={PAD + 6} y={PAD + 12} color={INK}>
              y = sin(u)，u = x²
            </Label>
            <Label x={PAD + 6} y={PAD + 24} color={BLUE} size={10}>
              dy/du = cos(u) = {fmt(outer, 3)}
            </Label>
            <Label x={PAD + 6} y={PAD + 35} color={BLUE} size={10}>
              du/dx = 2x = {fmt(inner, 3)}
            </Label>
          </>
        )}
        <Label x={sx(x) + 7} y={sy(value) - 8} color={RED} size={10}>
          dy/dx = {fmt(total, 3)}
        </Label>
        <Label x={W - PAD - 4} y={H - PAD - 6} anchor="end" color={RED} size={10}>
          dy/dx = cos(x²)·2x
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-09 */
function CalcRiemann({ meta, compact }: ModelProps) {
  const [n, setN] = useState(8)
  const [mode, setMode] = useState<'left' | 'right' | 'mid'>('left')
  const f = (value: number) => value * value + 1
  const total = riemannSum(f, 0, 2, n, mode)
  const exact = 14 / 3
  const error = total - exact
  const sx = scaleLinear([0, 2], [PAD, W - PAD])
  const sy = scaleLinear([0, 5.4], [H - PAD, PAD])
  const width = 2 / n
  const offset = mode === 'left' ? 0 : mode === 'right' ? 1 : 0.5
  const modeLabel = mode === 'left' ? '左端点' : mode === 'right' ? '右端点' : '中点'
  const reset = () => {
    setN(8)
    setMode('left')
  }
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Choice
            label="采样点"
            value={mode}
            options={[
              { value: 'left', label: '左端点' },
              { value: 'right', label: '右端点' },
              { value: 'mid', label: '中点' },
            ]}
            onChange={setMode}
          />
          <Slider label="n（矩形数）" value={n} min={1} max={64} step={1} onChange={setN} />
        </>
      }
      readouts={[
        { label: 'n', value: fmt(n, 0) },
        { label: `${modeLabel}和`, value: fmt(total, 4) },
        { label: '精确值', value: fmt(exact, 4) },
        { label: '误差', value: fmt(error, 4) },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <Axes sx={sx} sy={sy} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 1, 2, 3, 4, 5]} xLabel="x" yLabel="y" />
        {Array.from({ length: n }, (_, index) => {
          const left = index * width
          const sample = left + offset * width
          const height = f(sample)
          const barWidth = Math.max(sx(left + width) - sx(left) - 0.6, 0.4)
          return (
            <g key={`bar-${index}`}>
              <rect
                x={sx(left) + 0.3}
                y={sy(height)}
                width={barWidth}
                height={sy(0) - sy(height)}
                fill={BLUE}
                opacity={n > 32 ? 0.1 : 0.16}
                stroke={BLUE}
                strokeWidth={0.6}
              />
              {n <= 16 && (
                <circle cx={sx(sample)} cy={sy(height)} r={2.2} fill={RED} />
              )}
            </g>
          )
        })}
        <path d={svgFunctionPath(f, 0, 2, sx, sy, 200)} fill="none" stroke={meta.accent} strokeWidth={1.6} />
        <Label x={PAD + 6} y={PAD + 12} color={INK}>
          f(x) = x² + 1，[0, 2]
        </Label>
        {!compact && (
          <Label x={PAD + 6} y={PAD + 24} color={BLUE} size={10}>
            {modeLabel}矩形 · Δx = {fmt(width, 3)}
          </Label>
        )}
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-10 */
function CalcFtc({ meta, compact }: ModelProps) {
  const [x, setX] = useState(1.2)
  const clip = usePlotClip()
  const f = (t: number) => t * t + 1
  const F = (t: number) => (t ** 3) / 3 + t
  const sx = scaleLinear([0, 2.2], [PAD, W - PAD])
  const sy = scaleLinear([0, 5.4], [H - PAD, PAD])
  const area =
    `M${sx(0).toFixed(2)},${sy(0).toFixed(2)}` +
    linspace(0, x, 50)
      .map((t) => `L${sx(t).toFixed(2)},${sy(f(t)).toFixed(2)}`)
      .join('') +
    `L${sx(x).toFixed(2)},${sy(0).toFixed(2)}Z`
  const reset = () => setX(1.2)
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'x', value: fmt(x, 2) },
        { label: 'F(x)', value: fmt(F(x), 3) },
        { label: 'f(x)', value: fmt(f(x), 3) },
        { label: "F′(x)", value: fmt(f(x), 3) },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <defs>
          <clipPath id={clip}>
            <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
          </clipPath>
        </defs>
        <Axes sx={sx} sy={sy} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 1, 2, 3, 4, 5]} xLabel="x" yLabel="y" />
        <path d={area} fill={YELLOW} opacity={0.32} stroke="none" />
        <g clipPath={`url(#${clip})`}>
          <path d={svgFunctionPath(f, 0, 2.2, sx, sy, 200)} fill="none" stroke={INK} strokeWidth={1.4} />
          <path d={svgFunctionPath(F, 0, 2.2, sx, sy, 200)} fill="none" stroke={BLUE} strokeWidth={1.8} />
        </g>
        <line x1={sx(x)} y1={sy(0)} x2={sx(x)} y2={sy(Math.max(f(x), F(x)))} stroke={RED} strokeWidth={1} strokeDasharray="2 3" />
        <circle cx={sx(x)} cy={sy(f(x))} r={3.5} fill={RED} stroke={PAPER} strokeWidth={1} />
        <circle cx={sx(x)} cy={sy(F(x))} r={4.5} fill={BLUE} stroke={PAPER} strokeWidth={1} />
        <Label
          x={sx(x) + 7}
          y={Math.min(sy(F(x)), sy(f(x))) - 8}
          color={sy(F(x)) <= sy(f(x)) ? BLUE : RED}
          size={10}
        >
          {sy(F(x)) <= sy(f(x))
            ? `F(x)=${fmt(F(x), 2)}`
            : `f(x)=${fmt(f(x), 2)}`}
        </Label>
        <Label
          x={sx(x) + 7}
          y={Math.max(sy(F(x)), sy(f(x))) + 14}
          color={sy(F(x)) <= sy(f(x)) ? RED : BLUE}
          size={10}
        >
          {sy(F(x)) <= sy(f(x))
            ? `f(x)=${fmt(f(x), 2)}`
            : `F(x)=${fmt(F(x), 2)}`}
        </Label>
        {!compact && (
          <>
            <Label x={PAD + 6} y={PAD + 12} color={INK}>
              面积 = ∫₀ˣ (t²+1) dt = F(x)
            </Label>
            <Label x={PAD + 6} y={PAD + 24} color={BLUE} size={10}>
              蓝线：F(x)；黑线：f(t)
            </Label>
          </>
        )}
        <Label x={W - PAD - 4} y={H - PAD - 6} anchor="end" color={BLUE} size={10}>
          F′(x) = f(x)
        </Label>
        <PlotDrag
          x={PAD}
          y={PAD}
          width={W - 2 * PAD}
          height={H - 2 * PAD}
          onDrag={(u) => setX(clamp(u * 2.2, 0, 2))}
        />
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-11 */
function CalcTaylor({ meta, compact }: ModelProps) {
  const [order, setOrder] = useState(3)
  const clip = usePlotClip()
  const xEval = 2
  const approx = taylorSin(xEval, order)
  const exact = Math.sin(xEval)
  const sx = scaleLinear([-3.2, 3.2], [PAD, W - PAD])
  const sy = scaleLinear([-2.2, 2.2], [H - PAD, PAD])
  const reset = () => setOrder(3)
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={<Slider label="n（阶数）" value={order} min={0} max={9} step={1} onChange={setOrder} />}
      readouts={[
        { label: 'n', value: fmt(order, 0) },
        { label: 'Pₙ(2)', value: fmt(approx, 4) },
        { label: 'sin 2', value: fmt(exact, 4) },
        { label: '|误差|', value: fmt(Math.abs(exact - approx), 4) },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <defs>
          <clipPath id={clip}>
            <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
          </clipPath>
        </defs>
        <Axes sx={sx} sy={sy} xTicks={[-3, -2, -1, 0, 1, 2, 3]} yTicks={[-2, -1, 0, 1, 2]} xLabel="x" yLabel="y" />
        <line x1={sx(xEval)} y1={PAD} x2={sx(xEval)} y2={H - PAD} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
        <g clipPath={`url(#${clip})`}>
          <path d={svgFunctionPath(Math.sin, -3.2, 3.2, sx, sy, 240)} fill="none" stroke={INK} strokeWidth={1.4} />
          <path
            d={svgFunctionPath((value) => taylorSin(value, order), -3.2, 3.2, sx, sy, 240)}
            fill="none"
            stroke={RED}
            strokeWidth={1.8}
          />
        </g>
        <circle cx={sx(xEval)} cy={sy(exact)} r={4} fill={INK} />
        <circle cx={sx(xEval)} cy={sy(approx)} r={4} fill={YELLOW} stroke={RED} strokeWidth={1} />
        <Label x={sx(xEval) + 6} y={sy(approx) - 6} color={RED} size={10}>
          Pₙ
        </Label>
        <Label x={sx(-3.2) + 4} y={PAD + 12} color={INK}>
          sin x
        </Label>
        <Label x={sx(-3.2) + 4} y={PAD + 24} color={RED} size={10}>
          Pₙ(x)
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-12 */
function CalcPartial({ meta, compact }: ModelProps) {
  const [x0, setX0] = useState(1.1)
  const [y0, setY0] = useState(0.7)
  const contourClip = usePlotClip()
  const sliceClip = usePlotClip()
  const box = { left: 36, top: 38, size: 180 }
  const boxRight = box.left + box.size
  const boxBottom = box.top + box.size
  const sxC = scaleLinear([-2, 2], [box.left, boxRight])
  const syC = scaleLinear([-2, 2], [boxBottom, box.top])
  const sliceLeft = 268
  const sliceRight = 498
  const sliceTop = 48
  const sliceBottom = 208
  const sxS = scaleLinear([-2.2, 2.2], [sliceLeft, sliceRight])
  const syS = scaleLinear([0, 8.2], [sliceBottom, sliceTop])
  const levels = [0.5, 1, 2, 3, 4, 5, 6, 7]
  const radius = Math.sqrt(x0 * x0 + y0 * y0)
  const z0 = x0 * x0 + y0 * y0
  const slice = (value: number) => value * value + y0 * y0
  const tangentAt = (value: number) => z0 + 2 * x0 * (value - x0)
  const reset = () => {
    setX0(1.1)
    setY0(0.7)
  }
  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: '(x₀, y₀)', value: `(${fmt(x0, 2)}, ${fmt(y0, 2)})` },
        { label: 'z₀', value: fmt(z0, 2) },
        { label: '∂z/∂x', value: fmt(2 * x0, 2) },
        { label: '∂z/∂y', value: fmt(2 * y0, 2) },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <rect x={box.left} y={box.top} width={box.size} height={box.size} fill={PAPER} stroke="rgba(26,26,26,0.3)" />
        <defs>
          <clipPath id={contourClip}>
            <rect x={box.left} y={box.top} width={box.size} height={box.size} />
          </clipPath>
          <clipPath id={sliceClip}>
            <rect x={sliceLeft} y={sliceTop} width={sliceRight - sliceLeft} height={sliceBottom - sliceTop} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${contourClip})`}>
          {levels.map((level) => {
            const r = Math.sqrt(level) * 45
            return (
              <ellipse
                key={`level-${level}`}
                cx={sxC(0)}
                cy={syC(0)}
                rx={r}
                ry={r}
                fill="none"
                stroke={BLUE}
                strokeWidth={0.9}
                opacity={0.55}
              />
            )
          })}
          <ellipse
            cx={sxC(0)}
            cy={syC(0)}
            rx={radius * 45}
            ry={radius * 45}
            fill="none"
            stroke={RED}
            strokeWidth={1.5}
          />
        </g>
        <line x1={box.left} y1={syC(0)} x2={boxRight} y2={syC(0)} stroke={INK} strokeWidth={1} />
        <line x1={sxC(0)} y1={box.top} x2={sxC(0)} y2={boxBottom} stroke={INK} strokeWidth={1} />
        <line x1={box.left} y1={syC(y0)} x2={boxRight} y2={syC(y0)} stroke={RED} strokeWidth={1} strokeDasharray="3 3" />
        <line x1={sxC(x0)} y1={box.top} x2={sxC(x0)} y2={boxBottom} stroke={RED} strokeWidth={1} strokeDasharray="3 3" />
        <circle cx={sxC(x0)} cy={syC(y0)} r={4.5} fill={YELLOW} stroke={INK} strokeWidth={1.2} />
        <Tick x={boxRight} y={syC(0) + 10} anchor="end">x</Tick>
        <Tick x={sxC(0) + 4} y={box.top + 8}>y</Tick>
        <Tick x={box.left} y={boxBottom + 10}>−2</Tick>
        <Tick x={boxRight} y={boxBottom + 10} anchor="end">2</Tick>
        <Tick x={sxC(0)} y={boxBottom + 10}>0</Tick>
        {!compact && (
          <Label x={box.left} y={box.top - 6} color={INK} size={10}>
            等高线 z = x² + y²
          </Label>
        )}
        <g clipPath={`url(#${sliceClip})`}>
          <path d={svgFunctionPath(slice, -2.2, 2.2, sxS, syS, 160)} fill="none" stroke={BLUE} strokeWidth={1.6} />
          <line
            x1={sxS(-2.2)}
            y1={syS(tangentAt(-2.2))}
            x2={sxS(2.2)}
            y2={syS(tangentAt(2.2))}
            stroke={RED}
            strokeWidth={1.3}
          />
          <line x1={sliceLeft} y1={syS(y0 * y0)} x2={sliceRight} y2={syS(y0 * y0)} stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
        </g>
        <line x1={sliceLeft} y1={sliceBottom} x2={sliceRight} y2={sliceBottom} stroke={INK} strokeWidth={1} />
        <line x1={sxS(0)} y1={sliceTop} x2={sxS(0)} y2={sliceBottom} stroke={INK} strokeWidth={1} />
        <circle cx={sxS(x0)} cy={syS(z0)} r={4.5} fill={YELLOW} stroke={INK} strokeWidth={1.2} />
        <Tick x={sliceRight} y={sliceBottom + 11} anchor="end">x</Tick>
        <Tick x={sxS(0) + 4} y={sliceTop + 8}>z</Tick>
        <Tick x={sxS(0)} y={sliceBottom + 11}>0</Tick>
        <Tick x={sliceLeft} y={sliceBottom + 11}>−2</Tick>
        {!compact && (
          <Label x={sliceLeft} y={sliceTop - 9} color={INK} size={10}>
            切片 y = {fmt(y0, 2)}：z = x² + y₀²，切线斜率 = 2x₀
          </Label>
        )}
        <Label x={sliceLeft} y={sliceTop + 14} color={RED} size={10}>
          ∂z/∂x = {fmt(2 * x0, 2)}
        </Label>
        <Label x={sliceLeft} y={sliceTop + 25} color={BLUE} size={10}>
          ∂z/∂y = {fmt(2 * y0, 2)}
        </Label>
        <PlotDrag
          x={box.left}
          y={box.top}
          width={box.size}
          height={box.size}
          onDrag={(u, v) => {
            setX0(clamp(-2 + u * 4, -2, 2))
            setY0(clamp(2 - v * 4, -2, 2))
          }}
        />
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'calc-function-family': CalcFunctionFamily,
  'calc-limit': CalcLimit,
  'calc-important-limit': CalcImportantLimit,
  'calc-equivalent': CalcEquivalent,
  'calc-secant': CalcSecant,
  'calc-tangent': CalcTangent,
  'calc-extrema': CalcExtrema,
  'calc-chain': CalcChain,
  'calc-riemann': CalcRiemann,
  'calc-ftc': CalcFtc,
  'calc-taylor': CalcTaylor,
  'calc-partial': CalcPartial,
}
