/**
 * 线性代数 · 动态科学模型
 * 平面几何关系均由真实线性代数计算，无装饰性动画。
 */

import { useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { ModelComponent, ModelId, ModelProps } from '../types'
import { Choice, FIG_H, FIG_W, ModelFrame, Slider, Tick } from '../ui'
import {
  clamp,
  det2,
  eigen2,
  fmt,
  projectScalar,
  solve2x2,
} from '../math'

const INK = '#1A1A1A'
const BLUE = '#002FA7'
const YELLOW = '#F2C200'
const RED = '#C93A26'
const MUTED = 'rgba(26,26,26,0.7)'

interface Vec {
  x: number
  y: number
}

const PX = 40
const PY = 30
const PSIZE = 200
const SPAN = 10
const OX = PX + PSIZE / 2
const OY = PY + PSIZE / 2
const UNIT = PSIZE / SPAN

const toScreenX = (x: number) => OX + x * UNIT
const toScreenY = (y: number) => OY - y * UNIT
const toDataX = (px: number) => (px - OX) / UNIT
const toDataY = (py: number) => (OY - py) / UNIT

function insidePlane(point: { x: number; y: number }): boolean {
  return (
    point.x >= PX - 12 &&
    point.x <= PX + PSIZE + 12 &&
    point.y >= PY - 12 &&
    point.y <= PY + PSIZE + 12
  )
}

function svgPoint(
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
): { x: number; y: number } {
  const ctm = svg.getScreenCTM()
  if (!ctm) return { x: 0, y: 0 }
  const point = svg.createSVGPoint()
  point.x = clientX
  point.y = clientY
  const local = point.matrixTransform(ctm.inverse())
  return { x: local.x, y: local.y }
}

function startDrag(
  svg: SVGSVGElement,
  onMove: (point: { x: number; y: number }) => void,
) {
  const move = (event: PointerEvent) =>
    onMove(svgPoint(svg, event.clientX, event.clientY))
  const up = () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

function Arrow({
  x1,
  y1,
  x2,
  y2,
  color,
  width = 1.5,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  color: string
  width?: number
}) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const head = 7
  const baseX = x2 - head * Math.cos(angle)
  const baseY = y2 - head * Math.sin(angle)
  const wing = 3.2
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={baseX}
        y2={baseY}
        stroke={color}
        strokeWidth={width}
      />
      <polygon
        points={`${x2},${y2} ${baseX - wing * Math.sin(angle)},${baseY + wing * Math.cos(angle)} ${baseX + wing * Math.sin(angle)},${baseY - wing * Math.cos(angle)}`}
        fill={color}
      />
    </g>
  )
}

function PlaneBase() {
  const grid = [-4, -3, -2, -1, 1, 2, 3, 4]
  return (
    <g>
      <rect
        x={PX}
        y={PY}
        width={PSIZE}
        height={PSIZE}
        fill="#FAF7EF"
        stroke="rgba(26,26,26,0.2)"
      />
      {grid.map((value) => (
        <g key={value}>
          <line
            x1={toScreenX(value)}
            y1={PY}
            x2={toScreenX(value)}
            y2={PY + PSIZE}
            stroke="rgba(26,26,26,0.07)"
          />
          <line
            x1={PX}
            y1={toScreenY(value)}
            x2={PX + PSIZE}
            y2={toScreenY(value)}
            stroke="rgba(26,26,26,0.07)"
          />
        </g>
      ))}
      <Arrow
        x1={PX}
        y1={OY}
        x2={PX + PSIZE}
        y2={OY}
        color="rgba(26,26,26,0.4)"
        width={1}
      />
      <Arrow
        x1={OX}
        y1={PY + PSIZE}
        x2={OX}
        y2={PY}
        color="rgba(26,26,26,0.4)"
        width={1}
      />
      {[-4, -2, 2, 4].map((value) => (
        <Tick key={`x-${value}`} x={toScreenX(value)} y={OY + 12}>
          {value}
        </Tick>
      ))}
      {[-4, -2, 2, 4].map((value) => (
        <Tick
          key={`y-${value}`}
          x={OX - 4}
          y={toScreenY(value) + 3}
          anchor="end"
        >
          {value}
        </Tick>
      ))}
      <Tick x={OX + 5} y={OY + 12} anchor="start" fill={MUTED}>
        O
      </Tick>
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* M-13 向量加法：平行四边形法则                                        */
/* ------------------------------------------------------------------ */

function VectorAdd({ meta, compact }: ModelProps) {
  const [a, setA] = useState<Vec>({ x: 3, y: 1 })
  const [b, setB] = useState<Vec>({ x: 1.2, y: 2.4 })

  const reset = () => {
    setA({ x: 3, y: 1 })
    setB({ x: 1.2, y: 2.4 })
  }

  const sum = { x: a.x + b.x, y: a.y + b.y }

  const onDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const point = svgPoint(svg, event.clientX, event.clientY)
    if (!insidePlane(point)) return
    const distA = (point.x - toScreenX(a.x)) ** 2 + (point.y - toScreenY(a.y)) ** 2
    const distB = (point.x - toScreenX(b.x)) ** 2 + (point.y - toScreenY(b.y)) ** 2
    const useA = distA <= distB
    const update = (p: { x: number; y: number }) => {
      const next = {
        x: clamp(toDataX(p.x), -4.4, 4.4),
        y: clamp(toDataY(p.y), -4.4, 4.4),
      }
      if (useA) setA(next)
      else setB(next)
    }
    update(point)
    startDrag(svg, update)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        {
          label: 'a',
          value: `(${fmt(a.x, 2)}, ${fmt(a.y, 2)})`,
        },
        {
          label: 'b',
          value: `(${fmt(b.x, 2)}, ${fmt(b.y, 2)})`,
        },
        {
          label: 'a+b',
          value: `(${fmt(sum.x, 2)}, ${fmt(sum.y, 2)})`,
        },
        { label: '|a|', value: fmt(Math.hypot(a.x, a.y), 2) },
        { label: '|b|', value: fmt(Math.hypot(b.x, b.y), 2) },
        { label: '|a+b|', value: fmt(Math.hypot(sum.x, sum.y), 2) },
      ]}
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="向量加法的平行四边形法则"
        onPointerDown={onDrag}
      >
        <PlaneBase />

        <path
          d={`M${toScreenX(0)},${toScreenY(0)} L${toScreenX(a.x)},${toScreenY(a.y)} L${toScreenX(sum.x)},${toScreenY(sum.y)} L${toScreenX(b.x)},${toScreenY(b.y)} Z`}
          fill={YELLOW}
          fillOpacity={0.18}
          stroke="rgba(26,26,26,0.3)"
          strokeWidth={0.8}
          strokeDasharray="3 3"
        />

        <Arrow
          x1={toScreenX(0)}
          y1={toScreenY(0)}
          x2={toScreenX(a.x)}
          y2={toScreenY(a.y)}
          color={BLUE}
          width={2}
        />
        <Arrow
          x1={toScreenX(0)}
          y1={toScreenY(0)}
          x2={toScreenX(b.x)}
          y2={toScreenY(b.y)}
          color={RED}
          width={2}
        />
        <Arrow
          x1={toScreenX(0)}
          y1={toScreenY(0)}
          x2={toScreenX(sum.x)}
          y2={toScreenY(sum.y)}
          color={INK}
          width={2.6}
        />

        <Tick x={toScreenX(a.x) + 6} y={toScreenY(a.y) - 4} anchor="start" fill={BLUE}>
          a
        </Tick>
        <Tick x={toScreenX(b.x) + 6} y={toScreenY(b.y) - 4} anchor="start" fill={RED}>
          b
        </Tick>
        <Tick
          x={toScreenX(sum.x) + 6}
          y={toScreenY(sum.y) - 4}
          anchor="start"
        >
          a+b
        </Tick>

        <Tick x={PX + 4} y={PY + 14} anchor="start">
          首尾相接 → 和向量
        </Tick>
        <Tick x={PX + 4} y={PY + PSIZE + 16} anchor="start">
          拖动 a、b 的端点
        </Tick>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* M-14 点积与投影：拖动 b 观察投影长度                                  */
/* ------------------------------------------------------------------ */

function DotProjection({ meta, compact }: ModelProps) {
  const a: Vec = { x: 4, y: 1.5 }
  const [b, setB] = useState<Vec>({ x: 2.4, y: 3 })

  const reset = () => setB({ x: 2.4, y: 3 })

  const lenA = Math.hypot(a.x, a.y)
  const lenB = Math.hypot(b.x, b.y)
  const dot = a.x * b.x + a.y * b.y
  const cos = lenA > 1e-9 && lenB > 1e-9 ? clamp(dot / (lenA * lenB), -1, 1) : NaN
  const angle = Number.isFinite(cos) ? (Math.acos(cos) * 180) / Math.PI : NaN
  const scalar = projectScalar(b.x, b.y, a.x, a.y)
  const proj = {
    x: lenA > 1e-9 ? (scalar * a.x) / lenA : 0,
    y: lenA > 1e-9 ? (scalar * a.y) / lenA : 0,
  }

  const perpendicular = Math.abs(dot) < 0.08
  const status = perpendicular ? '垂直（a·b = 0）' : dot > 0 ? '锐角（a·b > 0）' : '钝角（a·b < 0）'
  const statusColor = perpendicular ? YELLOW : dot > 0 ? BLUE : RED

  const onDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const point = svgPoint(svg, event.clientX, event.clientY)
    if (!insidePlane(point)) return
    const update = (p: { x: number; y: number }) => {
      const next = {
        x: clamp(toDataX(p.x), -4.4, 4.4),
        y: clamp(toDataY(p.y), -4.4, 4.4),
      }
      if (Math.hypot(next.x, next.y) < 0.6) return
      setB(next)
    }
    update(point)
    startDrag(svg, update)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'a·b', value: fmt(dot, 3) },
        { label: '|proj_a b|', value: fmt(scalar, 3) },
        { label: 'cos θ', value: fmt(cos, 3) },
        { label: 'θ', value: `${fmt(angle, 1)}°` },
      ]}
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="向量的点积与投影"
        onPointerDown={onDrag}
      >
        <PlaneBase />

        <line
          x1={toScreenX(b.x)}
          y1={toScreenY(b.y)}
          x2={toScreenX(proj.x)}
          y2={toScreenY(proj.y)}
          stroke={statusColor}
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />

        <Arrow
          x1={toScreenX(0)}
          y1={toScreenY(0)}
          x2={toScreenX(a.x)}
          y2={toScreenY(a.y)}
          color={BLUE}
          width={2}
        />
        <Arrow
          x1={toScreenX(0)}
          y1={toScreenY(0)}
          x2={toScreenX(b.x)}
          y2={toScreenY(b.y)}
          color={INK}
          width={2}
        />
        <Arrow
          x1={toScreenX(0)}
          y1={toScreenY(0)}
          x2={toScreenX(proj.x)}
          y2={toScreenY(proj.y)}
          color={statusColor}
          width={4}
        />

        <circle
          cx={toScreenX(proj.x)}
          cy={toScreenY(proj.y)}
          r={3.5}
          fill={statusColor}
          stroke={INK}
          strokeWidth={0.8}
        />

        <Tick x={toScreenX(a.x) + 6} y={toScreenY(a.y) - 4} anchor="start" fill={BLUE}>
          a（固定）
        </Tick>
        <Tick x={toScreenX(b.x) + 6} y={toScreenY(b.y) - 4} anchor="start">
          b
        </Tick>
        <Tick x={toScreenX(proj.x / 2)} y={toScreenY(proj.y / 2) + 14} fill={MUTED}>
          proj
        </Tick>

        <rect
          x={252}
          y={42}
          width={status.length * 7.2 + 12}
          height={16}
          fill={statusColor}
          fillOpacity={perpendicular ? 0.32 : 0.12}
          stroke={statusColor}
          strokeWidth={0.8}
        />
        <Tick x={258} y={53} anchor="start">
          {status}
        </Tick>
        <Tick x={252} y={74} anchor="start">
          a·b = |a||b|cos θ
        </Tick>
        <Tick x={252} y={90} anchor="start" fill={MUTED}>
          拖动 b 端点，观察投影与夹角
        </Tick>
        <Tick x={252} y={106} anchor="start" fill={MUTED}>
          |a| = {fmt(lenA, 2)}　|b| = {fmt(lenB, 2)}
        </Tick>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* M-15 矩阵线性变换：拖动两列（基向量的像）                             */
/* ------------------------------------------------------------------ */

function MatrixTransform({ meta, compact }: ModelProps) {
  const [c1, setC1] = useState<Vec>({ x: 1.5, y: 0.4 })
  const [c2, setC2] = useState<Vec>({ x: -0.4, y: 1.4 })

  const reset = () => {
    setC1({ x: 1.5, y: 0.4 })
    setC2({ x: -0.4, y: 1.4 })
  }

  const det = det2(c1.x, c2.x, c1.y, c2.y)
  const degenerate = Math.abs(det) < 1e-2
  const orientation = degenerate
    ? '退化（不可逆）'
    : det > 0
      ? '保持定向'
      : '翻转定向'

  const clipId = `${meta.id}-clip`

  const mapPoint = (u: number, v: number): Vec => ({
    x: u * c1.x + v * c2.x,
    y: u * c1.y + v * c2.y,
  })

  const onDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const point = svgPoint(svg, event.clientX, event.clientY)
    if (!insidePlane(point)) return
    const dist1 = (point.x - toScreenX(c1.x)) ** 2 + (point.y - toScreenY(c1.y)) ** 2
    const dist2 = (point.x - toScreenX(c2.x)) ** 2 + (point.y - toScreenY(c2.y)) ** 2
    const useFirst = dist1 <= dist2
    const update = (p: { x: number; y: number }) => {
      const next = {
        x: clamp(toDataX(p.x), -3.6, 3.6),
        y: clamp(toDataY(p.y), -3.6, 3.6),
      }
      if (useFirst) setC1(next)
      else setC2(next)
    }
    update(point)
    startDrag(svg, update)
  }

  const gridValues = [-3, -2, -1, 0, 1, 2, 3]

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'det A', value: fmt(det, 3) },
        { label: '面积倍数', value: fmt(Math.abs(det), 3) },
        { label: '定向', value: orientation },
      ]}
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="矩阵作用在平面上的线性变换"
        onPointerDown={onDrag}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={PX} y={PY} width={PSIZE} height={PSIZE} />
          </clipPath>
        </defs>
        <PlaneBase />

        <g clipPath={`url(#${clipId})`}>
          {gridValues.map((value) => {
            const verticalStart = mapPoint(value, -4)
            const verticalEnd = mapPoint(value, 4)
            const horizontalStart = mapPoint(-4, value)
            const horizontalEnd = mapPoint(4, value)
            return (
              <g key={`grid-${value}`}>
                <line
                  x1={toScreenX(verticalStart.x)}
                  y1={toScreenY(verticalStart.y)}
                  x2={toScreenX(verticalEnd.x)}
                  y2={toScreenY(verticalEnd.y)}
                  stroke="rgba(26,26,26,0.13)"
                  strokeWidth={0.8}
                />
                <line
                  x1={toScreenX(horizontalStart.x)}
                  y1={toScreenY(horizontalStart.y)}
                  x2={toScreenX(horizontalEnd.x)}
                  y2={toScreenY(horizontalEnd.y)}
                  stroke="rgba(26,26,26,0.13)"
                  strokeWidth={0.8}
                />
              </g>
            )
          })}

          <path
            d={`M${toScreenX(0)},${toScreenY(0)} L${toScreenX(c1.x)},${toScreenY(c1.y)} L${toScreenX(c1.x + c2.x)},${toScreenY(c1.y + c2.y)} L${toScreenX(c2.x)},${toScreenY(c2.y)} Z`}
            fill={degenerate ? INK : BLUE}
            fillOpacity={degenerate ? 0.1 : 0.18}
            stroke={degenerate ? INK : BLUE}
            strokeWidth={1.2}
          />

          <Arrow
            x1={toScreenX(0)}
            y1={toScreenY(0)}
            x2={toScreenX(c1.x)}
            y2={toScreenY(c1.y)}
            color={BLUE}
            width={2}
          />
          <Arrow
            x1={toScreenX(0)}
            y1={toScreenY(0)}
            x2={toScreenX(c2.x)}
            y2={toScreenY(c2.y)}
            color={RED}
            width={2}
          />
        </g>

        <path
          d={`M${toScreenX(0)},${toScreenY(0)} L${toScreenX(1)},${toScreenY(0)} L${toScreenX(1)},${toScreenY(1)} L${toScreenX(0)},${toScreenY(1)} Z`}
          fill="none"
          stroke="rgba(26,26,26,0.4)"
          strokeWidth={0.9}
          strokeDasharray="3 3"
        />

        <Tick x={toScreenX(c1.x) + 5} y={toScreenY(c1.y) - 4} anchor="start" fill={BLUE}>
          Ae₁
        </Tick>
        <Tick x={toScreenX(c2.x) + 5} y={toScreenY(c2.y) - 4} anchor="start" fill={RED}>
          Ae₂
        </Tick>

        <Tick x={252} y={48} anchor="start">
          A =（列 = 基向量的像）
        </Tick>
        <line x1={288} y1={58} x2={288} y2={102} stroke={INK} strokeWidth={1.2} />
        <line x1={288} y1={58} x2={294} y2={58} stroke={INK} strokeWidth={1.2} />
        <line x1={288} y1={102} x2={294} y2={102} stroke={INK} strokeWidth={1.2} />
        <line x1={352} y1={58} x2={352} y2={102} stroke={INK} strokeWidth={1.2} />
        <line x1={346} y1={58} x2={352} y2={58} stroke={INK} strokeWidth={1.2} />
        <line x1={346} y1={102} x2={352} y2={102} stroke={INK} strokeWidth={1.2} />

        <Tick x={306} y={74}>
          {fmt(c1.x, 2)}
        </Tick>
        <Tick x={334} y={74}>
          {fmt(c2.x, 2)}
        </Tick>
        <Tick x={306} y={94}>
          {fmt(c1.y, 2)}
        </Tick>
        <Tick x={334} y={94}>
          {fmt(c2.y, 2)}
        </Tick>

        <Tick x={252} y={122} anchor="start">
          det A = ad − bc = {fmt(det, 3)}
        </Tick>
        <Tick x={252} y={138} anchor="start" fill={degenerate ? RED : MUTED}>
          {degenerate ? 'det ≈ 0：平面被压扁，不可逆' : orientation}
        </Tick>
        <Tick x={PX + 4} y={PY + PSIZE + 16} anchor="start">
          拖动蓝色 / 红色箭头改变矩阵列
        </Tick>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* M-16 行列式与面积缩放：拖动两个列向量                                 */
/* ------------------------------------------------------------------ */

function Determinant({ meta, compact }: ModelProps) {
  const [c1, setC1] = useState<Vec>({ x: 2.4, y: 0.9 })
  const [c2, setC2] = useState<Vec>({ x: -0.7, y: 1.8 })

  const reset = () => {
    setC1({ x: 2.4, y: 0.9 })
    setC2({ x: -0.7, y: 1.8 })
  }

  const det = det2(c1.x, c2.x, c1.y, c2.y)
  const degenerate = Math.abs(det) < 1e-2
  const area = Math.abs(det)
  const fillColor = degenerate ? INK : det > 0 ? BLUE : RED
  const orientation = degenerate
    ? '退化（det ≈ 0）'
    : det > 0
      ? '定向翻转：否'
      : '定向翻转：是'

  const clipId = `${meta.id}-clip`

  const onDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const point = svgPoint(svg, event.clientX, event.clientY)
    if (!insidePlane(point)) return
    const dist1 = (point.x - toScreenX(c1.x)) ** 2 + (point.y - toScreenY(c1.y)) ** 2
    const dist2 = (point.x - toScreenX(c2.x)) ** 2 + (point.y - toScreenY(c2.y)) ** 2
    const useFirst = dist1 <= dist2
    const update = (p: { x: number; y: number }) => {
      const next = {
        x: clamp(toDataX(p.x), -4.2, 4.2),
        y: clamp(toDataY(p.y), -4.2, 4.2),
      }
      if (useFirst) setC1(next)
      else setC2(next)
    }
    update(point)
    startDrag(svg, update)
  }

  const centroidX = (c1.x + c2.x) / 2
  const centroidY = (c1.y + c2.y) / 2

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'det A', value: fmt(det, 3) },
        { label: '面积 |det|', value: fmt(area, 3) },
        { label: '定向', value: orientation },
      ]}
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="行列式与平行四边形面积"
        onPointerDown={onDrag}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={PX} y={PY} width={PSIZE} height={PSIZE} />
          </clipPath>
        </defs>
        <PlaneBase />

        <g clipPath={`url(#${clipId})`}>
          <path
            d={`M${toScreenX(0)},${toScreenY(0)} L${toScreenX(c1.x)},${toScreenY(c1.y)} L${toScreenX(c1.x + c2.x)},${toScreenY(c1.y + c2.y)} L${toScreenX(c2.x)},${toScreenY(c2.y)} Z`}
            fill={fillColor}
            fillOpacity={0.2}
            stroke={fillColor}
            strokeWidth={1.3}
          />
          <Arrow
            x1={toScreenX(0)}
            y1={toScreenY(0)}
            x2={toScreenX(c1.x)}
            y2={toScreenY(c1.y)}
            color={INK}
            width={2}
          />
          <Arrow
            x1={toScreenX(0)}
            y1={toScreenY(0)}
            x2={toScreenX(c2.x)}
            y2={toScreenY(c2.y)}
            color={INK}
            width={2}
          />
          <Tick
            x={toScreenX(centroidX)}
            y={toScreenY(centroidY)}
            fill={degenerate ? INK : fillColor}
          >
            S = {fmt(area, 2)}
          </Tick>
        </g>

        <Tick x={toScreenX(c1.x) + 5} y={toScreenY(c1.y) - 4} anchor="start">
          c₁
        </Tick>
        <Tick x={toScreenX(c2.x) + 9} y={toScreenY(c2.y) - 10} anchor="start">
          c₂
        </Tick>

        <Tick x={252} y={48} anchor="start">
          |det A| = 面积缩放倍数
        </Tick>
        <Tick x={252} y={66} anchor="start">
          det = {fmt(c1.x, 2)}×{fmt(c2.y, 2)} − {fmt(c2.x, 2)}×{fmt(c1.y, 2)}
        </Tick>
        <Tick x={252} y={82} anchor="start">
          det = {fmt(det, 3)}
        </Tick>
        <Tick x={252} y={104} anchor="start" fill={fillColor}>
          {degenerate ? '退化：两列共线，不可逆' : orientation}
        </Tick>
        <Tick x={252} y={120} anchor="start" fill={MUTED}>
          蓝色：det &gt; 0　朱红：det &lt; 0
        </Tick>
        <Tick x={PX + 4} y={PY + PSIZE + 16} anchor="start">
          拖动 c₁、c₂ 端点，观察面积与定向
        </Tick>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* M-17 特征值与特征向量                                                */
/* ------------------------------------------------------------------ */

type EigenPreset = 'stretch' | 'symmetric' | 'shear' | 'rotate'

interface Matrix2 {
  a: number
  b: number
  c: number
  d: number
}

const EIGEN_PRESETS: Record<
  EigenPreset,
  { label: string; matrix: Matrix2 }
> = {
  stretch: { label: '拉伸', matrix: { a: 2, b: 0, c: 0, d: 1 } },
  symmetric: { label: '对称', matrix: { a: 2, b: 1, c: 1, d: 2 } },
  shear: { label: '剪切', matrix: { a: 1, b: 1, c: 0, d: 1 } },
  rotate: { label: '旋转', matrix: { a: 0, b: -1, c: 1, d: 0 } },
}

const EIGEN_OPTIONS: Array<{ value: EigenPreset; label: string }> = [
  { value: 'stretch', label: '拉伸' },
  { value: 'symmetric', label: '对称' },
  { value: 'shear', label: '剪切' },
  { value: 'rotate', label: '旋转' },
]

function eigenvalues(matrix: Matrix2): {
  l1: number
  l2: number
  complex: boolean
} {
  const { a, b, c, d } = matrix
  if (Math.abs(b - c) < 1e-9) {
    const { l1, l2 } = eigen2(a, b, d)
    return { l1, l2, complex: false }
  }
  const trace = a + d
  const discriminant = ((a - d) / 2) ** 2 + b * c
  if (discriminant < 0) return { l1: NaN, l2: NaN, complex: true }
  const root = Math.sqrt(discriminant)
  return { l1: trace / 2 + root, l2: trace / 2 - root, complex: false }
}

function eigenVector(matrix: Matrix2, lambda: number): Vec | null {
  const { a, b, c, d } = matrix
  let x = 0
  let y = 0
  if (Math.abs(b) > 1e-9) {
    x = b
    y = lambda - a
  } else if (Math.abs(c) > 1e-9) {
    x = lambda - d
    y = c
  } else if (Math.abs(lambda - a) < 1e-9) {
    x = 1
  } else {
    y = 1
  }
  const length = Math.hypot(x, y)
  if (length < 1e-9) return null
  return { x: x / length, y: y / length }
}

function EigenModel({ meta, compact }: ModelProps) {
  const [preset, setPreset] = useState<EigenPreset>('symmetric')
  const [v, setV] = useState<Vec>({ x: 2, y: 1.2 })

  const reset = () => {
    setPreset('symmetric')
    setV({ x: 2, y: 1.2 })
  }

  const matrix = EIGEN_PRESETS[preset].matrix
  const { l1, l2, complex } = eigenvalues(matrix)
  const dir1 = complex ? null : eigenVector(matrix, l1)
  const dir2 = complex ? null : eigenVector(matrix, l2)
  const sameDirection =
    dir1 !== null &&
    dir2 !== null &&
    Math.abs(dir1.x * dir2.y - dir1.y * dir2.x) < 1e-6

  const av: Vec = {
    x: matrix.a * v.x + matrix.b * v.y,
    y: matrix.c * v.x + matrix.d * v.y,
  }

  const clipId = `${meta.id}-clip`

  const onDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const point = svgPoint(svg, event.clientX, event.clientY)
    if (!insidePlane(point)) return
    const update = (p: { x: number; y: number }) => {
      const next = {
        x: clamp(toDataX(p.x), -3.4, 3.4),
        y: clamp(toDataY(p.y), -3.4, 3.4),
      }
      if (Math.hypot(next.x, next.y) < 0.4) return
      setV(next)
    }
    update(point)
    startDrag(svg, update)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'λ₁', value: fmt(l1, 3) },
        { label: 'λ₂', value: fmt(l2, 3) },
        { label: 'tr A', value: fmt(matrix.a + matrix.d, 2) },
        { label: 'det A', value: fmt(det2(matrix.a, matrix.b, matrix.c, matrix.d), 2) },
      ]}
      controls={
        <Choice
          label="矩阵预设"
          value={preset}
          options={EIGEN_OPTIONS}
          onChange={setPreset}
        />
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="特征值与特征向量方向"
        onPointerDown={onDrag}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={PX} y={PY} width={PSIZE} height={PSIZE} />
          </clipPath>
        </defs>
        <PlaneBase />

        <g clipPath={`url(#${clipId})`}>
          {dir1 && (
            <line
              x1={toScreenX(-3.6 * dir1.x)}
              y1={toScreenY(-3.6 * dir1.y)}
              x2={toScreenX(3.6 * dir1.x)}
              y2={toScreenY(3.6 * dir1.y)}
              stroke={BLUE}
              strokeWidth={1.2}
              strokeDasharray="5 4"
            />
          )}
          {dir2 && !sameDirection && (
            <line
              x1={toScreenX(-3.6 * dir2.x)}
              y1={toScreenY(-3.6 * dir2.y)}
              x2={toScreenX(3.6 * dir2.x)}
              y2={toScreenY(3.6 * dir2.y)}
              stroke={RED}
              strokeWidth={1.2}
              strokeDasharray="5 4"
            />
          )}

          <Arrow
            x1={toScreenX(0)}
            y1={toScreenY(0)}
            x2={toScreenX(v.x)}
            y2={toScreenY(v.y)}
            color={MUTED}
            width={1.2}
          />
          <Arrow
            x1={toScreenX(0)}
            y1={toScreenY(0)}
            x2={toScreenX(av.x)}
            y2={toScreenY(av.y)}
            color={INK}
            width={2.4}
          />
        </g>

        <Tick x={toScreenX(v.x) + 5} y={toScreenY(v.y) - 4} anchor="start" fill={MUTED}>
          v
        </Tick>
        <Tick x={toScreenX(av.x) + 5} y={toScreenY(av.y) - 4} anchor="start">
          Av
        </Tick>

        {dir1 && (
          <Tick
            x={toScreenX(2.7 * dir1.x)}
            y={toScreenY(2.7 * dir1.y)}
            fill={BLUE}
          >
            λ₁ 方向
          </Tick>
        )}
        {dir2 && !sameDirection && (
          <Tick
            x={toScreenX(2.7 * dir2.x)}
            y={toScreenY(2.7 * dir2.y)}
            fill={RED}
          >
            λ₂ 方向
          </Tick>
        )}

        <Tick x={252} y={48} anchor="start">
          {EIGEN_PRESETS[preset].label}矩阵
        </Tick>
        <Tick x={252} y={64} anchor="start">
          A = [[{fmt(matrix.a, 1)}, {fmt(matrix.b, 1)}], [
          {fmt(matrix.c, 1)}, {fmt(matrix.d, 1)}]]
        </Tick>
        {complex ? (
          <g>
            <Tick x={252} y={88} anchor="start" fill={RED}>
              复特征值 λ = ±i
            </Tick>
            <Tick x={252} y={104} anchor="start" fill={RED}>
              无实特征向量（旋转型变换）
            </Tick>
          </g>
        ) : (
          <g>
            <Tick x={252} y={88} anchor="start" fill={BLUE}>
              λ₁ = {fmt(l1, 3)}
            </Tick>
            <Tick x={252} y={104} anchor="start" fill={RED}>
              λ₂ = {fmt(l2, 3)}
            </Tick>
            <Tick x={252} y={120} anchor="start" fill={MUTED}>
              沿特征方向：Av = λv
            </Tick>
          </g>
        )}
        <Tick x={PX + 4} y={PY + PSIZE + 16} anchor="start">
          拖动 v 端点，比较 Av 与 v
        </Tick>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* M-18 线性方程组：两直线的三种位置关系                                 */
/* ------------------------------------------------------------------ */

function lineEquation(k: number, m: number): string {
  return `y = ${fmt(k, 2)}x ${m >= 0 ? '+' : '−'} ${fmt(Math.abs(m), 2)}`
}

function LinearSystem({ meta, compact }: ModelProps) {
  const [k1, setK1] = useState(1)
  const [m1, setM1] = useState(-1)
  const [k2, setK2] = useState(-0.6)
  const [m2, setM2] = useState(2)

  const reset = () => {
    setK1(1)
    setM1(-1)
    setK2(-0.6)
    setM2(2)
  }

  const det = k2 - k1
  const solution = solve2x2(-k1, 1, m1, -k2, 1, m2)
  const coincident = solution === null && Math.abs(m1 - m2) <= 1e-6
  const status = solution
    ? '唯一解 · 两线相交'
    : coincident
      ? '无穷多解 · 两线重合'
      : '无解 · 两线平行'
  const statusColor = solution ? BLUE : coincident ? YELLOW : RED

  const clipId = `${meta.id}-clip`

  const onDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const point = svgPoint(svg, event.clientX, event.clientY)
    const dataX = toDataX(point.x)
    const line1Y = toScreenY(k1 * dataX + m1)
    const line2Y = toScreenY(k2 * dataX + m2)
    const useFirst = Math.abs(point.y - line1Y) <= Math.abs(point.y - line2Y)
    if (Math.min(Math.abs(point.y - line1Y), Math.abs(point.y - line2Y)) > 50) {
      return
    }
    const update = (p: { x: number; y: number }) => {
      const x = clamp(toDataX(p.x), -4.6, 4.6)
      const y = clamp(toDataY(p.y), -4.6, 4.6)
      const slope = useFirst ? k1 : k2
      let nextM = clamp(y - slope * x, -4.6, 4.6)
      const otherM = useFirst ? m2 : m1
      if (Math.abs(k1 - k2) < 1e-9 && Math.abs(nextM - otherM) < 0.16) {
        nextM = otherM
      }
      if (useFirst) setM1(nextM)
      else setM2(nextM)
    }
    update(point)
    startDrag(svg, update)
  }

  const showPoint =
    solution !== null &&
    Math.abs(solution.x) <= 4.6 &&
    Math.abs(solution.y) <= 4.6

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'det', value: fmt(det, 3) },
        { label: 'x', value: solution ? fmt(solution.x, 3) : '—' },
        { label: 'y', value: solution ? fmt(solution.y, 3) : '—' },
        { label: '情形', value: status },
      ]}
      controls={
        <>
          <Slider
            label="斜率 k₁"
            value={k1}
            min={-3}
            max={3}
            step={0.1}
            onChange={setK1}
          />
          <Slider
            label="斜率 k₂"
            value={k2}
            min={-3}
            max={3}
            step={0.1}
            onChange={setK2}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="二元一次方程组的直线交点"
        onPointerDown={onDrag}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={PX} y={PY} width={PSIZE} height={PSIZE} />
          </clipPath>
        </defs>
        <PlaneBase />

        <g clipPath={`url(#${clipId})`}>
          <line
            x1={toScreenX(-4.6)}
            y1={toScreenY(k1 * -4.6 + m1)}
            x2={toScreenX(4.6)}
            y2={toScreenY(k1 * 4.6 + m1)}
            stroke={BLUE}
            strokeWidth={1.8}
          />
          <line
            x1={toScreenX(-4.6)}
            y1={toScreenY(k2 * -4.6 + m2)}
            x2={toScreenX(4.6)}
            y2={toScreenY(k2 * 4.6 + m2)}
            stroke={RED}
            strokeWidth={1.8}
          />

          {showPoint && solution && (
            <g>
              <line
                x1={toScreenX(solution.x)}
                y1={toScreenY(0)}
                x2={toScreenX(solution.x)}
                y2={toScreenY(solution.y)}
                stroke={INK}
                strokeWidth={0.8}
                strokeDasharray="3 3"
              />
              <line
                x1={toScreenX(0)}
                y1={toScreenY(solution.y)}
                x2={toScreenX(solution.x)}
                y2={toScreenY(solution.y)}
                stroke={INK}
                strokeWidth={0.8}
                strokeDasharray="3 3"
              />
              <circle
                cx={toScreenX(solution.x)}
                cy={toScreenY(solution.y)}
                r={5}
                fill={YELLOW}
                stroke={INK}
                strokeWidth={1.4}
              />
            </g>
          )}
        </g>

        <Tick x={252} y={48} anchor="start" fill={BLUE}>
          L₁: {lineEquation(k1, m1)}
        </Tick>
        <Tick x={252} y={64} anchor="start" fill={RED}>
          L₂: {lineEquation(k2, m2)}
        </Tick>
        <rect
          x={252}
          y={78}
          width={status.length * 7.2 + 12}
          height={16}
          fill={statusColor}
          fillOpacity={0.16}
          stroke={statusColor}
          strokeWidth={0.8}
        />
        <Tick x={258} y={89} anchor="start">
          {status}
        </Tick>
        <Tick x={252} y={112} anchor="start" fill={MUTED}>
          拖动任一直线改变其截距
        </Tick>
        <Tick x={252} y={128} anchor="start" fill={MUTED}>
          平行 ⇔ k₁ = k₂ 且截距不同
        </Tick>
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'la-vector-add': VectorAdd,
  'la-dot-projection': DotProjection,
  'la-matrix-transform': MatrixTransform,
  'la-determinant': Determinant,
  'la-eigen': EigenModel,
  'la-linear-system': LinearSystem,
}
