/**
 * 大学物理 · 动态科学模型
 * ------------------------
 * 仅用于软件内的理论教学：所有轨迹与曲线由运动学 / 振动公式逐点计算，
 * 不含真实实验装置操作或测量接线指引。
 */

import { useState, type PointerEvent, type ReactNode } from 'react'
import type { ModelComponent, ModelId, ModelProps } from '../types'
import { Choice, FIG_H, FIG_W, ModelFrame, Slider, Tick } from '../ui'
import {
  clamp,
  fmt,
  linspace,
  projectile,
  scaleLinear,
  springEnergy,
  svgFunctionPath,
} from '../math'

const INK = '#1A1A1A'
const PAPER = '#FAF7EF'
const BLUE = '#002FA7'
const YELLOW = '#F2C200'
const RED = '#C93A26'
const MUTED = 'rgba(26,26,26,0.7)'
const HAIR = 'rgba(26,26,26,0.16)'

const MONO = "'JetBrains Mono', ui-monospace, monospace"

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

function Grid({
  x,
  y,
  w,
  h,
  cols,
  rows,
}: {
  x: number
  y: number
  w: number
  h: number
  cols: number
  rows: number
}) {
  return (
    <g aria-hidden>
      <rect x={x} y={y} width={w} height={h} fill={PAPER} stroke={HAIR} />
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

function angleArc(cx: number, cy: number, r: number, angle: number): string {
  const p2x = cx + r * Math.cos(angle)
  const p2y = cy - r * Math.sin(angle)
  return `M${cx + r},${cy}A${r},${r} 0 0 0 ${p2x.toFixed(2)},${p2y.toFixed(2)}`
}

function springPath(x1: number, x2: number, y: number, amp = 7, coils = 8): string {
  if (!(x2 - x1 > 24)) return `M${x1},${y}L${Math.max(x1 + 2, x2)},${y}`
  const lead = 8
  const start = x1 + lead
  const end = x2 - lead
  const span = end - start
  let path = `M${x1},${y}L${start},${y}`
  for (let i = 0; i < coils; i += 1) {
    const x = start + (span * (i + 0.5)) / coils
    const yy = i % 2 === 0 ? y - amp : y + amp
    path += `L${x.toFixed(1)},${yy}`
  }
  path += `L${end},${y}L${x2},${y}`
  return path
}

/* ------------------------------------------------------------------ */
/* 1. 抛体运动                                                         */
/* ------------------------------------------------------------------ */

function PhyProjectile({ meta, compact }: ModelProps) {
  const [v0, setV0] = useState(18)
  const [angle, setAngle] = useState(45)

  const reset = () => {
    setV0(18)
    setAngle(45)
  }

  const g = 9.8
  const rad = (angle * Math.PI) / 180
  const vx0 = v0 * Math.cos(rad)
  const vy0 = v0 * Math.sin(rad)
  const tFlight = (2 * vy0) / g
  const landing = projectile(tFlight, v0, angle, g)
  const range = Math.max(landing.x, 0)
  const apex = Math.max(projectile(tFlight / 2, v0, angle, g).y, 0)

  const PX0 = 44
  const PX1 = 500
  const PY0 = 34
  const PY1 = 228
  const originX = PX0 + 14
  const originY = 220
  const availW = PX1 - originX - 12
  const availH = originY - PY0 - 16
  const s = Math.min(
    availW / Math.max(range * 1.04, 0.4),
    availH / Math.max(apex * 1.18, 0.3),
  )
  const sx = (x: number) => originX + x * s
  const sy = (y: number) => originY - y * s

  const curve = svgFunctionPath(
    (x) =>
      x * Math.tan(rad) -
      (g * x * x) / (2 * v0 * v0 * Math.cos(rad) * Math.cos(rad)),
    0,
    Math.max(range, 1e-6),
    sx,
    sy,
  )

  const vScale = 1.7
  const vxTip = { x: originX + vx0 * vScale, y: originY }
  const vyTip = { x: originX, y: originY - vy0 * vScale }
  const v0Tip = { x: originX + vx0 * vScale, y: originY - vy0 * vScale }
  const handleX = originX + 62 * Math.cos(rad)
  const handleY = originY - 62 * Math.sin(rad)

  const xTickValues = linspace(0, range, 5)
  const yTickValues = [0, apex / 2, apex]

  function handleDrag(event: PointerEvent<SVGRectElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!(rect.width > 0)) return
    const px = ((event.clientX - rect.left) / rect.width) * FIG_W
    const py = ((event.clientY - rect.top) / rect.height) * FIG_H
    const deg = (Math.atan2(originY - py, px - originX) * 180) / Math.PI
    setAngle(clamp(deg, 6, 84))
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: '最大高度 H', value: `${fmt(apex, 2)} m` },
        { label: '射程 R', value: `${fmt(range, 2)} m` },
        { label: '飞行时间 T', value: `${fmt(tFlight, 2)} s` },
        { label: 'v₀', value: `${fmt(v0, 1)} m/s` },
        { label: 'θ', value: `${fmt(angle, 0)}°` },
      ]}
      controls={
        <Slider
          label="初速 v₀"
          value={v0}
          min={6}
          max={30}
          step={0.5}
          unit="m/s"
          onChange={setV0}
        />
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：抛物线轨迹、最高点与射程`}
      >
        <defs>
          <marker
            id={`vel-blue-${meta.id}`}
            viewBox="0 0 8 8"
            refX={7}
            refY={4}
            markerWidth={5.5}
            markerHeight={5.5}
            orient="auto"
          >
            <path d="M0,0L8,4L0,8Z" fill={BLUE} />
          </marker>
          <marker
            id={`vel-red-${meta.id}`}
            viewBox="0 0 8 8"
            refX={7}
            refY={4}
            markerWidth={5.5}
            markerHeight={5.5}
            orient="auto"
          >
            <path d="M0,0L8,4L0,8Z" fill={RED} />
          </marker>
          <marker
            id={`vel-ink-${meta.id}`}
            viewBox="0 0 8 8"
            refX={7}
            refY={4}
            markerWidth={5.5}
            markerHeight={5.5}
            orient="auto"
          >
            <path d="M0,0L8,4L0,8Z" fill={INK} />
          </marker>
        </defs>

        <Grid x={PX0} y={PY0} w={PX1 - PX0} h={PY1 - PY0} cols={8} rows={4} />

        {xTickValues.map((value, index) => (
          <g key={`x-${index}`}>
            <line x1={sx(value)} x2={sx(value)} y1={originY} y2={originY + 3} stroke={HAIR} />
            <Tick x={sx(value)} y={originY + 12}>
              {fmt(value, range < 10 ? 1 : 0)}
            </Tick>
          </g>
        ))}
        {yTickValues.map((value, index) => (
          <g key={`y-${index}`}>
            <line x1={PX0 - 3} x2={PX0} y1={sy(value)} y2={sy(value)} stroke={HAIR} />
            <Tick x={PX0} y={sy(value) + 2.6} anchor="end">
              {fmt(value, apex < 10 ? 1 : 0)}
            </Tick>
          </g>
        ))}
        <Label x={PX0} y={30}>
          y / m
        </Label>
        <Label x={PX1} y={30} anchor="end">
          x / m
        </Label>

        <line x1={PX0} x2={PX1} y1={originY} y2={originY} stroke={INK} strokeWidth={1.2} />
        <Label x={PX0 + 2} y={originY - 5}>
          地面
        </Label>

        <path d={curve} fill="none" stroke={INK} strokeWidth={1.9} />

        <line
          x1={sx(range / 2)}
          x2={sx(range / 2)}
          y1={originY}
          y2={sy(apex)}
          stroke={MUTED}
          strokeWidth={0.9}
          strokeDasharray="3 3"
        />
        <circle cx={sx(range / 2)} cy={sy(apex)} r={3.6} fill={YELLOW} stroke={INK} strokeWidth={1.1} />
        <Label x={sx(range / 2) - 6} y={sy(apex) - 5} anchor="end" fill={INK}>
          {`H = ${fmt(apex, 2)} m`}
        </Label>
        <line
          x1={sx(range / 2)}
          y1={sy(apex)}
          x2={sx(range / 2) + Math.min(vx0 * 1.7, 46)}
          y2={sy(apex)}
          stroke={BLUE}
          strokeWidth={1.5}
          markerEnd={`url(#vel-blue-${meta.id})`}
        />
        <Label x={sx(range / 2) + Math.min(vx0 * 1.7, 46) + 4} y={sy(apex) + 9} fill={BLUE}>
          vₓ 恒定
        </Label>

        <line x1={sx(range)} x2={sx(range)} y1={originY} y2={originY - 5} stroke={INK} strokeWidth={1.2} />
        <line
          x1={originX}
          x2={sx(range)}
          y1={originY + 8}
          y2={originY + 8}
          stroke={INK}
          strokeWidth={1}
        />
        <line x1={originX} x2={originX} y1={originY + 5} y2={originY + 11} stroke={INK} strokeWidth={1} />
        <line x1={sx(range)} x2={sx(range)} y1={originY + 5} y2={originY + 11} stroke={INK} strokeWidth={1} />
        <Label x={(originX + sx(range)) / 2} y={originY + 22} anchor="middle" fill={INK}>
          {`R = ${fmt(range, 2)} m`}
        </Label>

        <line
          x1={originX}
          y1={originY}
          x2={vxTip.x}
          y2={vxTip.y}
          stroke={BLUE}
          strokeWidth={1.5}
          markerEnd={`url(#vel-blue-${meta.id})`}
        />
        <line
          x1={originX}
          y1={originY}
          x2={vyTip.x}
          y2={vyTip.y}
          stroke={RED}
          strokeWidth={1.5}
          markerEnd={`url(#vel-red-${meta.id})`}
        />
        <line
          x1={originX}
          y1={originY}
          x2={v0Tip.x}
          y2={v0Tip.y}
          stroke={INK}
          strokeWidth={1.6}
          markerEnd={`url(#vel-ink-${meta.id})`}
        />
        <Label x={vxTip.x + 4} y={vxTip.y + 9} fill={BLUE}>
          v₀ₓ
        </Label>
        <Label x={vyTip.x - 4} y={vyTip.y - 2} anchor="end" fill={RED}>
          v₀ᵧ
        </Label>
        <Label x={v0Tip.x + 6} y={v0Tip.y - 4} fill={INK}>
          v₀
        </Label>

        <path
          d={angleArc(originX, originY, 34, rad)}
          fill="none"
          stroke={YELLOW}
          strokeWidth={1.6}
        />
        <Label
          x={originX + 46 * Math.cos(rad / 2)}
          y={originY - 46 * Math.sin(rad / 2) + 3}
          anchor="middle"
          fill={INK}
        >
          {`θ=${fmt(angle, 0)}°`}
        </Label>
        <line
          x1={originX}
          y1={originY}
          x2={handleX}
          y2={handleY}
          stroke={HAIR}
          strokeWidth={1}
          strokeDasharray="2 3"
        />
        <circle cx={handleX} cy={handleY} r={4.2} fill={YELLOW} stroke={INK} strokeWidth={1.2} />

        <g transform={`translate(${PX0 + 6} ${PY0 + 12})`}>
          <line x1={0} x2={12} y1={0} y2={0} stroke={BLUE} strokeWidth={1.5} />
          <Tick x={16} y={3} anchor="start">
            v₀ₓ 水平匀速
          </Tick>
          <line x1={0} x2={12} y1={12} y2={12} stroke={RED} strokeWidth={1.5} />
          <Tick x={16} y={15} anchor="start">
            v₀ᵧ 竖直匀加速
          </Tick>
        </g>

        <Label x={PX0} y={252} fill={INK}>
          拖动场中角度手柄改变发射角 · 轨迹 y = x·tanθ − gx²/(2v₀²cos²θ)
        </Label>

        <rect
          x={0}
          y={0}
          width={FIG_W}
          height={FIG_H}
          fill="transparent"
          style={{ cursor: 'grab', touchAction: 'none' }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            handleDrag(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              handleDrag(event)
            }
          }}
        />
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 2. 简谐振动                                                         */
/* ------------------------------------------------------------------ */

function PhyShm({ meta, compact }: ModelProps) {
  const [amp, setAmp] = useState(1)
  const [omega, setOmega] = useState(1.6)
  const [frac, setFrac] = useState(0.25)

  const reset = () => {
    setAmp(1)
    setOmega(1.6)
    setFrac(0.25)
  }

  const phi = 0
  const period = (2 * Math.PI) / omega
  const tMax = 2 * period
  const t = frac * tMax
  const theta = omega * t + phi
  const x = amp * Math.cos(theta)
  const v = -amp * omega * Math.sin(theta)

  const LX0 = 44
  const LX1 = 300
  const LY0 = 40
  const LY1 = 204
  const sx = scaleLinear([0, tMax], [LX0, LX1])
  const sy = scaleLinear([-amp * 1.15, amp * 1.15], [LY1, LY0])
  const curve = svgFunctionPath(
    (time) => amp * Math.cos(omega * time + phi),
    0,
    tMax,
    sx,
    sy,
  )

  const cursorX = sx(t)
  const cursorY = sy(x)

  const cx = 396
  const cy = 122
  const radius = 58
  const circleX = cx + radius * Math.cos(theta)
  const circleY = cy - radius * Math.sin(theta)

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'T = 2π/ω', value: `${fmt(period, 2)} s` },
        { label: 'v_max = Aω', value: `${fmt(amp * omega, 2)} m/s` },
        { label: 'a_max = Aω²', value: `${fmt(amp * omega * omega, 2)} m/s²` },
        { label: 'x(t)', value: `${fmt(x, 3)} m` },
        { label: 'v(t)', value: `${fmt(v, 2)} m/s` },
      ]}
      controls={
        <>
          <Slider
            label="振幅 A"
            value={amp}
            min={0.4}
            max={1.8}
            step={0.05}
            unit="m"
            onChange={setAmp}
          />
          <Slider
            label="角频率 ω"
            value={omega}
            min={0.6}
            max={3}
            step={0.05}
            unit="rad/s"
            onChange={setOmega}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：位移时间曲线与参考圆投影`}
      >
        <Grid x={LX0} y={LY0} w={LX1 - LX0} h={LY1 - LY0} cols={4} rows={4} />

        {[0, period / 2, period, period * 1.5, period * 2].map((value, index) => (
          <g key={`tx-${index}`}>
            <line x1={sx(value)} x2={sx(value)} y1={LY1} y2={LY1 + 3} stroke={HAIR} />
            <Tick x={sx(value)} y={LY1 + 11}>
              {index === 0 ? '0' : index === 1 ? 'T/2' : index === 2 ? 'T' : index === 3 ? '3T/2' : '2T'}
            </Tick>
          </g>
        ))}
        {[-amp, 0, amp].map((value, index) => (
          <g key={`ty-${index}`}>
            <line x1={LX0 - 3} x2={LX0} y1={sy(value)} y2={sy(value)} stroke={HAIR} />
            <Tick x={LX0} y={sy(value) + 2.6} anchor="end">
              {fmt(value, 2)}
            </Tick>
          </g>
        ))}
        <Label x={LX0} y={32}>
          x / m
        </Label>
        <Label x={LX1} y={32} anchor="end">
          t / s
        </Label>

        <line x1={LX0} x2={LX1} y1={sy(0)} y2={sy(0)} stroke={INK} strokeWidth={0.9} />
        <line
          x1={LX0}
          x2={LX1}
          y1={sy(amp)}
          y2={sy(amp)}
          stroke={YELLOW}
          strokeWidth={0.9}
          strokeDasharray="4 3"
        />
        <line
          x1={LX0}
          x2={LX1}
          y1={sy(-amp)}
          y2={sy(-amp)}
          stroke={YELLOW}
          strokeWidth={0.9}
          strokeDasharray="4 3"
        />
        <Label x={LX1 - 4} y={sy(amp) - 4} anchor="end" fill={INK}>
          +A
        </Label>
        <Label x={LX1 - 4} y={sy(-amp) + 9} anchor="end" fill={INK}>
          −A
        </Label>

        <path d={curve} fill="none" stroke={BLUE} strokeWidth={1.9} />

        <line
          x1={cursorX}
          x2={cursorX}
          y1={LY0}
          y2={LY1}
          stroke={INK}
          strokeWidth={1}
          strokeDasharray="2 3"
        />
        <line
          x1={LX0}
          x2={cursorX}
          y1={cursorY}
          y2={cursorY}
          stroke={INK}
          strokeWidth={0.8}
          strokeDasharray="2 3"
        />
        <circle cx={cursorX} cy={cursorY} r={3.6} fill={RED} stroke={PAPER} strokeWidth={1.3} />
        <Label
          x={cursorX + (cursorX > LX1 - 96 ? -6 : 6)}
          y={LY0 + 14}
          anchor={cursorX > LX1 - 96 ? 'end' : 'start'}
          fill={INK}
        >
          {`x = ${fmt(x, 2)} m`}
        </Label>

        <DragBand x={LX0} y={LY0} w={LX1 - LX0} h={LY1 - LY0} onFrac={setFrac} />

        <Label x={cx} y={36} anchor="middle" fill={INK}>
          参考圆 · 匀速圆周运动的投影
        </Label>
        <line x1={cx - radius - 10} x2={cx + radius + 10} y1={cy} y2={cy} stroke={HAIR} strokeWidth={1} />
        <line x1={cx} x2={cx} y1={cy - radius - 10} y2={cy + radius + 10} stroke={HAIR} strokeWidth={1} />
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke={HAIR} strokeWidth={1} strokeDasharray="3 3" />

        <line
          x1={cx}
          y1={cy}
          x2={circleX}
          y2={circleY}
          stroke={INK}
          strokeWidth={1.4}
        />
        <circle cx={circleX} cy={circleY} r={3.8} fill={YELLOW} stroke={INK} strokeWidth={1.1} />
        <line
          x1={circleX}
          x2={circleX}
          y1={circleY}
          y2={cy}
          stroke={MUTED}
          strokeWidth={0.9}
          strokeDasharray="2 3"
        />
        <circle cx={circleX} cy={cy} r={3} fill={RED} stroke={PAPER} strokeWidth={1.1} />
        <Label x={cx + radius + 12} y={cy + 3}>
          x 投影
        </Label>
        <Label x={cx} y={cy + radius + 24} anchor="middle">
          {`θ = ωt = ${fmt(theta % (2 * Math.PI), 2)} rad`}
        </Label>

        <Label x={26} y={250} fill={INK}>
          拖动曲线区的时间游标 · x(t) = A·cos(ωt)，T = 2π/ω = {fmt(period, 2)} s
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 3. 波的叠加                                                         */
/* ------------------------------------------------------------------ */

function PhyWave({ meta, compact }: ModelProps) {
  const [dphi, setDphi] = useState(120)
  const [ratio, setRatio] = useState(0.8)
  const [mode, setMode] = useState<'same' | 'opposite'>('same')
  const [tFrac, setTFrac] = useState(0.2)

  const reset = () => {
    setDphi(120)
    setRatio(0.8)
    setMode('same')
    setTFrac(0.2)
  }

  const A0 = 1
  const B = A0 * ratio
  const lambda = 2
  const k = (2 * Math.PI) / lambda
  const period = 1
  const omega = (2 * Math.PI) / period
  const phi = (dphi * Math.PI) / 180
  const t = tFrac * period
  const same = mode === 'same'

  const y1 = (x: number) => A0 * Math.sin(k * x - omega * t)
  const y2 = (x: number) =>
    same
      ? B * Math.sin(k * x - omega * t + phi)
      : B * Math.sin(k * x + omega * t + phi)
  const ySum = (x: number) => y1(x) + y2(x)
  const resultant = same
    ? Math.sqrt(A0 * A0 + B * B + 2 * A0 * B * Math.cos(phi))
    : A0 + B
  // 同向叠加时包络为水平线；反向叠加时形成驻波，包络随位置变化
  const envelope = (x: number) =>
    same
      ? resultant
      : Math.sqrt(
          Math.max(0, A0 * A0 + B * B + 2 * A0 * B * Math.cos(2 * k * x + phi)),
        )
  const cosPhi = Math.cos(phi)
  const relation = same
    ? cosPhi > 0.9
      ? '相长'
      : cosPhi < -0.9
        ? '相消'
        : '部分叠加'
    : '驻波'

  const PX0 = 40
  const PX1 = 500
  const PY0 = 40
  const PY1 = 212
  const sx = scaleLinear([0, 2 * lambda], [PX0, PX1])
  const sy = scaleLinear([-2.7, 2.7], [PY1, PY0])
  const c1 = svgFunctionPath(y1, 0, 2 * lambda, sx, sy)
  const c2 = svgFunctionPath(y2, 0, 2 * lambda, sx, sy)
  const cSum = svgFunctionPath(ySum, 0, 2 * lambda, sx, sy)
  const envUp = svgFunctionPath(envelope, 0, 2 * lambda, sx, sy)
  const envDown = svgFunctionPath((x) => -envelope(x), 0, 2 * lambda, sx, sy)

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'Δφ', value: `${fmt(dphi, 0)}°` },
        { label: 'B/A', value: fmt(B / A0, 2) },
        same
          ? { label: '合成振幅', value: fmt(resultant, 2) }
          : { label: '包络峰值', value: fmt(resultant, 2) },
        { label: 't', value: `${fmt(t, 2)} s` },
        { label: '状态', value: relation },
      ]}
      controls={
        <>
          <Choice
            label="传播方向"
            value={mode}
            options={[
              { value: 'same', label: '同向' },
              { value: 'opposite', label: '反向' },
            ]}
            onChange={setMode}
          />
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
            label="振幅比 B/A"
            value={ratio}
            min={0}
            max={1.5}
            step={0.05}
            onChange={setRatio}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：两列同频波的叠加与干涉`}
      >
        <Grid x={PX0} y={PY0} w={PX1 - PX0} h={PY1 - PY0} cols={8} rows={4} />

        {[0, 0.5, 1, 1.5, 2].map((value, index) => (
          <g key={`x-${index}`}>
            <line
              x1={sx(value * lambda)}
              x2={sx(value * lambda)}
              y1={PY1}
              y2={PY1 + 3}
              stroke={HAIR}
            />
            <Tick x={sx(value * lambda)} y={PY1 + 11}>
              {index === 0 ? '0' : index === 1 ? 'λ/2' : index === 2 ? 'λ' : index === 3 ? '3λ/2' : '2λ'}
            </Tick>
          </g>
        ))}
        {[-2, 0, 2].map((value) => (
          <g key={`y-${value}`}>
            <line x1={PX0 - 3} x2={PX0} y1={sy(value)} y2={sy(value)} stroke={HAIR} />
            <Tick x={PX0} y={sy(value) + 2.6} anchor="end">
              {fmt(value, 0)}
            </Tick>
          </g>
        ))}
        <Label x={PX0} y={32}>
          y / m
        </Label>
        <Label x={PX1} y={32} anchor="end">
          x / m
        </Label>

        <line x1={PX0} x2={PX1} y1={sy(0)} y2={sy(0)} stroke={INK} strokeWidth={0.9} />

        {!same && (
          <g>
            <path d={envUp} fill="none" stroke={MUTED} strokeWidth={0.9} strokeDasharray="3 4" />
            <path d={envDown} fill="none" stroke={MUTED} strokeWidth={0.9} strokeDasharray="3 4" />
            <Label x={PX1 - 4} y={PY0 + 12} anchor="end">
              包络 ±√(A²+B²−2ABcos(2kx+Δφ))
            </Label>
          </g>
        )}

        <path d={c1} fill="none" stroke={BLUE} strokeWidth={1.2} />
        <path d={c2} fill="none" stroke={RED} strokeWidth={1.2} strokeDasharray="4 3" />
        <path d={cSum} fill="none" stroke={INK} strokeWidth={2} />

        <g transform={`translate(${PX0 + 8} ${PY0 + 14})`}>
          <line x1={0} x2={13} y1={0} y2={0} stroke={BLUE} strokeWidth={1.2} />
          <Tick x={17} y={3} anchor="start">
            y₁
          </Tick>
          <line x1={0} x2={13} y1={12} y2={12} stroke={RED} strokeWidth={1.2} strokeDasharray="4 3" />
          <Tick x={17} y={15} anchor="start">
            y₂
          </Tick>
          <line x1={0} x2={13} y1={24} y2={24} stroke={INK} strokeWidth={2} />
          <Tick x={17} y={27} anchor="start">
            y₁ + y₂
          </Tick>
        </g>

        <Label x={PX1 - 4} y={PY1 - 8} anchor="end" fill={INK}>
          {`t = ${fmt(t, 2)} s · ${same ? '同向传播' : '反向传播 → 驻波'}`}
        </Label>

        <DragBand x={PX0} y={PY0} w={PX1 - PX0} h={PY1 - PY0} onFrac={setTFrac} />

        <Label x={26} y={250} fill={INK}>
          {same
            ? `同向叠加：Δφ=0 相长（振幅 ${fmt(A0 + B, 2)} m），Δφ=π 相消（振幅 ${fmt(Math.abs(A0 - B), 2)} m）`
            : `反向叠加：形成驻波，相邻波节间距 λ/2 = ${fmt(lambda / 2, 1)} m`}
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 4. 弹簧振子能量                                                     */
/* ------------------------------------------------------------------ */

function PhySpringEnergy({ meta, compact }: ModelProps) {
  const [amp, setAmp] = useState(1)
  const [xState, setXState] = useState(0.4)
  const [dir, setDir] = useState<1 | -1>(1)

  const reset = () => {
    setAmp(1)
    setXState(0.4)
    setDir(1)
  }

  const stiffness = 20
  const mass = 1
  const omega = Math.sqrt(stiffness / mass)
  const x = clamp(xState, -amp, amp)
  const speed = dir * omega * Math.sqrt(Math.max(0, amp * amp - x * x))
  const energy = springEnergy(stiffness, x, mass, speed)
  const total = 0.5 * stiffness * amp * amp

  const cx = 252
  const blockX = cx + x * 82
  const blockW = 36
  const blockY = 66

  const PX0 = 56
  const PX1 = 498
  const PY0 = 146
  const PY1 = 230
  const sx = scaleLinear([-amp, amp], [PX0, PX1])
  const sy = scaleLinear([0, total * 1.15], [PY1, PY0])
  const epCurve = svgFunctionPath(
    (pos) => 0.5 * stiffness * pos * pos,
    -amp,
    amp,
    sx,
    sy,
  )
  const ekCurve = svgFunctionPath(
    (pos) => 0.5 * stiffness * (amp * amp - pos * pos),
    -amp,
    amp,
    sx,
    sy,
  )
  const markerX = sx(x)
  const arrowLen = clamp(Math.abs(speed) * 5, 0, 36) * dir
  const arrowStart = blockX + (dir > 0 ? blockW / 2 : -blockW / 2)
  const xTickValues = [-amp, 0, amp]

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'x', value: `${fmt(x, 2)} m` },
        { label: 'v', value: `${fmt(speed, 2)} m/s` },
        { label: 'E_p = ½kx²', value: `${fmt(energy.potential, 2)} J` },
        { label: 'E_k = ½mv²', value: `${fmt(energy.kinetic, 2)} J` },
        { label: 'E_total', value: `${fmt(energy.total, 2)} J` },
        { label: 'ω', value: `${fmt(omega, 2)} rad/s` },
      ]}
      controls={
        <Slider
          label="振幅 A"
          value={amp}
          min={0.4}
          max={1.6}
          step={0.05}
          unit="m"
          onChange={setAmp}
        />
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：弹簧振子的动能、势能与总能量`}
      >
        <defs>
          <marker
            id={`vel-${meta.id}`}
            viewBox="0 0 8 8"
            refX={7}
            refY={4}
            markerWidth={5.5}
            markerHeight={5.5}
            orient="auto"
          >
            <path d="M0,0L8,4L0,8Z" fill={BLUE} />
          </marker>
        </defs>

        <line x1={52} x2={52} y1={48} y2={118} stroke={INK} strokeWidth={2} />
        <line x1={44} x2={52} y1={48} y2={48} stroke={INK} strokeWidth={2} />
        <line x1={44} x2={52} y1={118} y2={118} stroke={INK} strokeWidth={2} />
        <line x1={48} x2={476} y1={112} y2={112} stroke={INK} strokeWidth={1.2} />

        <path d={springPath(56, blockX - blockW / 2, 81)} fill="none" stroke={INK} strokeWidth={1.3} />
        <rect
          x={blockX - blockW / 2}
          y={blockY}
          width={blockW}
          height={30}
          fill={BLUE}
          stroke={INK}
          strokeWidth={1.2}
        />

        <line
          x1={cx}
          x2={cx}
          y1={44}
          y2={108}
          stroke={MUTED}
          strokeWidth={0.9}
          strokeDasharray="3 3"
        />
        <Label x={cx} y={40} anchor="middle">
          平衡位置 0
        </Label>

        {Math.abs(arrowLen) > 1 && (
          <>
            <line
              x1={arrowStart}
              y1={81}
              x2={arrowStart + arrowLen}
              y2={81}
              stroke={BLUE}
              strokeWidth={1.6}
              markerEnd={`url(#vel-${meta.id})`}
            />
            <Label
              x={arrowStart + arrowLen + (dir > 0 ? 5 : -5)}
              y={75}
              anchor={dir > 0 ? 'start' : 'end'}
            >
              v
            </Label>
          </>
        )}

        <Label x={blockX} y={56} anchor="middle" fill={INK}>
          {`x = ${fmt(x, 2)} m`}
        </Label>

        <Label x={456} y={126} anchor="end" fill={INK}>
          +x
        </Label>
        <line x1={456} x2={472} y1={121} y2={121} stroke={INK} strokeWidth={1} markerEnd={`url(#vel-${meta.id})`} />

        <DragBand x={48} y={44} w={428} h={74} onFrac={(frac) => {
          const next = -amp + 2 * amp * frac
          setDir(next >= x ? 1 : -1)
          setXState(next)
        }} />

        <Grid x={PX0} y={PY0} w={PX1 - PX0} h={PY1 - PY0} cols={4} rows={3} />
        {xTickValues.map((value, index) => (
          <g key={`ex-${index}`}>
            <line x1={sx(value)} x2={sx(value)} y1={PY1} y2={PY1 + 3} stroke={HAIR} />
            <Tick x={sx(value)} y={PY1 + 11}>
              {index === 0 ? '−A' : index === 1 ? '0' : 'A'}
            </Tick>
          </g>
        ))}
        {[0, total / 2, total].map((value, index) => (
          <g key={`ey-${index}`}>
            <line x1={PX0 - 3} x2={PX0} y1={sy(value)} y2={sy(value)} stroke={HAIR} />
            <Tick x={PX0} y={sy(value) + 2.6} anchor="end">
              {fmt(value, 1)}
            </Tick>
          </g>
        ))}
        <Label x={PX0} y={140}>
          E / J
        </Label>
        <Label x={PX1} y={140} anchor="end">
          x / m
        </Label>

        <path d={epCurve} fill="none" stroke={YELLOW} strokeWidth={1.9} />
        <path d={ekCurve} fill="none" stroke={BLUE} strokeWidth={1.9} />
        <line
          x1={PX0}
          x2={PX1}
          y1={sy(total)}
          y2={sy(total)}
          stroke={RED}
          strokeWidth={1.2}
          strokeDasharray="5 3"
        />

        <line
          x1={markerX}
          x2={markerX}
          y1={PY0}
          y2={PY1}
          stroke={INK}
          strokeWidth={1}
          strokeDasharray="2 3"
        />
        <circle cx={markerX} cy={sy(energy.potential)} r={3.4} fill={YELLOW} stroke={INK} strokeWidth={1.1} />
        <circle cx={markerX} cy={sy(energy.kinetic)} r={3.4} fill={BLUE} stroke={PAPER} strokeWidth={1.2} />
        <circle cx={markerX} cy={sy(total)} r={2.8} fill={RED} stroke={PAPER} strokeWidth={1.1} />

        <g transform={`translate(${PX0 + 8} ${PY0 + 12})`}>
          <line x1={0} x2={13} y1={0} y2={0} stroke={YELLOW} strokeWidth={1.9} />
          <Tick x={17} y={3} anchor="start">
            E_p = ½kx²
          </Tick>
          <line x1={0} x2={13} y1={12} y2={12} stroke={BLUE} strokeWidth={1.9} />
          <Tick x={17} y={15} anchor="start">
            E_k = ½mv²
          </Tick>
          <line x1={0} x2={13} y1={24} y2={24} stroke={RED} strokeWidth={1.2} strokeDasharray="5 3" />
          <Tick x={17} y={27} anchor="start">
            E = ½kA²
          </Tick>
        </g>

        <Label x={26} y={252} fill={INK}>
          拖动质量块改变位移 · x 处 v = ±ω√(A²−x²)，E_p + E_k = ½kA² 守恒
        </Label>
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'phy-projectile': PhyProjectile,
  'phy-shm': PhyShm,
  'phy-wave': PhyWave,
  'phy-spring-energy': PhySpringEnergy,
}
