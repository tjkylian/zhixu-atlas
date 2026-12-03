/**
 * 电气自动化 · 动态科学模型
 * --------------------------
 * 仅用于软件内的理论教学：响应曲线均由传递函数逐点计算，
 * 不含真实控制器接线、调试或带电线路上手操作指引。
 */

import { useState, type PointerEvent, type ReactNode } from 'react'
import type { ModelComponent, ModelId, ModelProps } from '../types'
import { Choice, FIG_H, FIG_W, ModelFrame, PlotGrid, Slider, Tick } from '../ui'
import {
  clamp,
  firstOrderStep,
  fmt,
  linspace,
  pidMetrics,
  pidResponse,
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

/* ------------------------------------------------------------------ */
/* 1. 开环与闭环                                                       */
/* ------------------------------------------------------------------ */

function AutoOpenClosedLoop({ meta, compact }: ModelProps) {
  const [mode, setMode] = useState<'open' | 'closed'>('closed')
  const [k, setK] = useState(2)

  const reset = () => {
    setMode('closed')
    setK(2)
  }

  const closed = mode === 'closed'
  const yOpen = k
  const yClosed = k / (1 + k)
  const ySteady = closed ? yClosed : yOpen
  const error = 1 - ySteady

  const tMax = 6
  const PX0 = 58
  const PX1 = 498
  const PY0 = 140
  const PY1 = 230
  const yMax = Math.max(k, 1) * 1.12
  const sx = scaleLinear([0, tMax], [PX0, PX1])
  const sy = scaleLinear([0, yMax], [PY1, PY0])
  const openCurve = svgFunctionPath(
    (t) => firstOrderStep(t, k, 1),
    0,
    tMax,
    sx,
    sy,
  )
  const closedCurve = svgFunctionPath(
    (t) => firstOrderStep(t, k / (1 + k), 1 / (1 + k)),
    0,
    tMax,
    sx,
    sy,
  )
  const yTicks = linspace(0, yMax, 3)
  const xTicks = [0, 2, 4, 6]

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'K', value: fmt(k, 1) },
        { label: 'y∞', value: fmt(ySteady, 3) },
        { label: 'e_ss = 1 − y∞', value: fmt(error, 3) },
        { label: 'r', value: '1.000' },
      ]}
      controls={
        <>
          <Choice
            label="结构"
            value={mode}
            options={[
              { value: 'open', label: '开环' },
              { value: 'closed', label: '闭环' },
            ]}
            onChange={setMode}
          />
          <Slider
            label="控制器增益 K"
            value={k}
            min={0.2}
            max={5}
            step={0.1}
            onChange={setK}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：信号流框图与阶跃响应对比`}
      >
        <defs>
          <marker
            id={`flow-${meta.id}`}
            viewBox="0 0 8 8"
            refX={7}
            refY={4}
            markerWidth={5}
            markerHeight={5}
            orient="auto"
          >
            <path d="M0,0L8,4L0,8Z" fill={INK} />
          </marker>
        </defs>

        {/* 信号流框图 */}
        <Label x={30} y={68} fill={INK} size={10}>
          r
        </Label>
        <line
          x1={38}
          y1={64}
          x2={77}
          y2={64}
          stroke={INK}
          strokeWidth={1.2}
          markerEnd={`url(#flow-${meta.id})`}
        />
        <circle cx={90} cy={64} r={11} fill={PAPER} stroke={INK} strokeWidth={1.2} />
        <Label x={90} y={67} anchor="middle" fill={INK} size={10}>
          Σ
        </Label>
        <Label x={80} y={42} anchor="middle" fill={MUTED}>
          +
        </Label>
        {closed && (
          <Label x={80} y={88} anchor="middle" fill={MUTED}>
            −
          </Label>
        )}

        <line
          x1={101}
          y1={64}
          x2={109}
          y2={64}
          stroke={INK}
          strokeWidth={1.2}
          markerEnd={`url(#flow-${meta.id})`}
        />
        <rect
          x={110}
          y={50}
          width={62}
          height={28}
          fill={PAPER}
          stroke={INK}
          strokeWidth={1.2}
        />
        <Label x={141} y={68} anchor="middle" fill={INK} size={11}>
          K
        </Label>
        <Label x={141} y={94} anchor="middle">
          {`控制器 K=${fmt(k, 1)}`}
        </Label>

        <line
          x1={172}
          y1={64}
          x2={197}
          y2={64}
          stroke={INK}
          strokeWidth={1.2}
          markerEnd={`url(#flow-${meta.id})`}
        />
        <rect
          x={198}
          y={50}
          width={88}
          height={28}
          fill={PAPER}
          stroke={INK}
          strokeWidth={1.2}
        />
        <Label x={242} y={68} anchor="middle" fill={INK} size={10.5}>
          1/(s+1)
        </Label>
        <Label x={242} y={94} anchor="middle">
          被控对象
        </Label>

        <line
          x1={286}
          y1={64}
          x2={313}
          y2={64}
          stroke={INK}
          strokeWidth={1.2}
          markerEnd={`url(#flow-${meta.id})`}
        />
        <Label x={320} y={68} fill={INK} size={10}>
          y
        </Label>

        {closed ? (
          <g>
            <circle cx={300} cy={64} r={2.6} fill={INK} />
            <path
              d="M300,64L300,108L90,108L90,77"
              fill="none"
              stroke={INK}
              strokeWidth={1.1}
              markerEnd={`url(#flow-${meta.id})`}
            />
            <Label x={250} y={122} anchor="middle">
              H = 1（单位负反馈）
            </Label>
          </g>
        ) : (
          <Label x={250} y={122} anchor="middle">
            无反馈通路：输出不能反过来修正输入
          </Label>
        )}

        {/* 阶跃响应对比 */}
        <Grid x={PX0} y={PY0} w={PX1 - PX0} h={PY1 - PY0} cols={6} rows={4} />
        {xTicks.map((value) => (
          <g key={`x-${value}`}>
            <line
              x1={sx(value)}
              x2={sx(value)}
              y1={PY1}
              y2={PY1 + 3}
              stroke={HAIR}
            />
            <Tick x={sx(value)} y={PY1 + 11}>
              {fmt(value, 0)}
            </Tick>
          </g>
        ))}
        {yTicks.map((value, index) => (
          <g key={`y-${index}`}>
            <line
              x1={PX0 - 3}
              x2={PX0}
              y1={sy(value)}
              y2={sy(value)}
              stroke={HAIR}
            />
            <Tick x={PX0} y={sy(value) + 2.6} anchor="end">
              {fmt(value, 1)}
            </Tick>
          </g>
        ))}
        <Label x={PX0} y={134}>
          y(t)
        </Label>
        <Label x={PX1} y={134} anchor="end">
          t / s
        </Label>

        <line
          x1={PX0}
          x2={PX1}
          y1={sy(1)}
          y2={sy(1)}
          stroke={MUTED}
          strokeWidth={0.9}
          strokeDasharray="4 3"
        />
        <Label x={PX1 - 4} y={sy(1) - 4} anchor="end">
          r = 1
        </Label>

        <path
          d={openCurve}
          fill="none"
          stroke={BLUE}
          strokeWidth={1.5}
          strokeDasharray={closed ? '5 3' : undefined}
        />
        <path
          d={closedCurve}
          fill="none"
          stroke={RED}
          strokeWidth={1.9}
          strokeDasharray={closed ? undefined : '5 3'}
        />

        <Tick x={PX1 - 3} y={sy(k) - 3} anchor="end" fill={BLUE}>
          {`K = ${fmt(k, 1)}`}
        </Tick>
        <Tick
          x={PX1 - 3}
          y={Math.abs(sy(k) - sy(yClosed)) < 11 ? sy(yClosed) + 10 : sy(yClosed) - 3}
          anchor="end"
          fill={RED}
        >
          {`K/(1+K) = ${fmt(yClosed, 2)}`}
        </Tick>

        <g transform={`translate(${PX0 + 8} ${PY0 + 12})`}>
          <line x1={0} x2={13} y1={0} y2={0} stroke={BLUE} strokeWidth={1.6} strokeDasharray="4 3" />
          <Tick x={17} y={3} anchor="start">
            开环 y=K·r
          </Tick>
          <line x1={0} x2={13} y1={12} y2={12} stroke={RED} strokeWidth={1.9} />
          <Tick x={17} y={15} anchor="start">
            闭环 y=K·r/(1+K)
          </Tick>
        </g>

        <Label x={PX0} y={250} fill={INK}>
          {closed
            ? `闭环把输出送回 Σ 比较，增益越大静差越小（e_ss≈${fmt(1 / (1 + k), 2)}）`
            : `开环输出 y=K·r，无自校正；K 偏离 1 时静差为 ${fmt(1 - k, 2)}`}
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 2. PID 响应                                                         */
/* ------------------------------------------------------------------ */

function AutoPid({ meta, compact }: ModelProps) {
  const [mode, setMode] = useState<'P' | 'PI' | 'PID'>('PID')
  const [kp, setKp] = useState(2.4)
  const [kd, setKd] = useState(0.8)

  const reset = () => {
    setMode('PID')
    setKp(2.4)
    setKd(0.8)
  }

  const dt = 0.01
  const steps = 1201
  const tau = 0.6
  const ki = mode === 'P' ? 0 : 0.9
  const kdEff = mode === 'PID' ? clamp(kd, 0, 2.5) : 0
  const kpEff = clamp(kp, 0.2, 6)
  const simulation = pidResponse(steps, dt, kpEff, ki, kdEff, tau, 1)
  const series = simulation.values
  const metrics = pidMetrics(simulation, dt, 1)
  const tMax = (steps - 1) * dt
  const { peak, peakTime, finalValue, overshoot, riseTime, settled } = metrics

  // 发散或未达稳态时不放大坐标：固定视窗并明确提示超出范围
  const yMax = settled ? clamp(Math.max(1.2, peak * 1.12), 1.2, 6) : 6
  const sx = scaleLinear([0, tMax], [X0, X1])
  const sy = scaleLinear([0, yMax], [Y1, Y0])
  const curve = svgFunctionPath(
    (t) => series[Math.max(0, Math.min(series.length - 1, Math.round(t / dt)))] ?? NaN,
    0,
    tMax,
    sx,
    sy,
  )
  const showPeakMarker =
    peakTime !== null && Number.isFinite(peak) && peak <= yMax * 1.15

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        {
          label: '超调量 σ',
          value: overshoot === null ? '—' : `${fmt(overshoot, 1)} %`,
        },
        {
          label: '上升时间 t_r',
          value: riseTime === null ? '—' : `${fmt(riseTime, 2)} s`,
        },
        { label: '峰值时间 t_p', value: peakTime === null ? '—' : `${fmt(peakTime, 2)} s` },
        {
          label: '稳态值',
          value:
            finalValue === null
              ? simulation.diverged
                ? '发散'
                : '未达稳态'
              : fmt(finalValue, 3),
        },
        { label: '闭环', value: simulation.stable ? '稳定' : '不稳定' },
      ]}
      controls={
        <>
          <Choice
            label="控制器结构"
            value={mode}
            options={[
              { value: 'P', label: 'P' },
              { value: 'PI', label: 'PI' },
              { value: 'PID', label: 'PID' },
            ]}
            onChange={setMode}
          />
          <Slider
            label="比例 Kp"
            value={kp}
            min={0.2}
            max={6}
            step={0.1}
            onChange={setKp}
          />
          <Slider
            label="微分 Kd"
            value={kd}
            min={0}
            max={2.5}
            step={0.1}
            onChange={setKd}
            disabled={mode !== 'PID'}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：设定值与闭环响应曲线`}
      >
        <defs>
          <clipPath id={`clip-${meta.id}`}>
            <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} />
          </clipPath>
        </defs>

        <PlotGrid />
        {[0, 3, 6, 9, 12].map((value) => (
          <g key={`x-${value}`}>
            <line x1={sx(value)} x2={sx(value)} y1={Y1} y2={Y1 + 3} stroke={HAIR} />
            <Tick x={sx(value)} y={Y1 + 11}>
              {fmt(value, 0)}
            </Tick>
          </g>
        ))}
        {linspace(0, yMax, 3).map((value, index) => (
          <g key={`y-${index}`}>
            <line x1={X0 - 3} x2={X0} y1={sy(value)} y2={sy(value)} stroke={HAIR} />
            <Tick x={X0} y={sy(value) + 2.6} anchor="end">
              {fmt(value, 1)}
            </Tick>
          </g>
        ))}
        <Label x={X0} y={18}>
          y(t)
        </Label>
        <Label x={X1} y={18} anchor="end">
          t / s
        </Label>

        <line
          x1={X0}
          x2={X1}
          y1={sy(1)}
          y2={sy(1)}
          stroke={MUTED}
          strokeWidth={1}
          strokeDasharray="5 3"
        />
        <Label x={X1 - 4} y={sy(1) - 4} anchor="end">
          设定值 r = 1
        </Label>

        <g clipPath={`url(#clip-${meta.id})`}>
          <path d={curve} fill="none" stroke={BLUE} strokeWidth={1.9} />
          {peakTime !== null && (
            <>
              <line
                x1={sx(peakTime)}
                x2={sx(peakTime)}
                y1={Y1}
                y2={sy(peak)}
                stroke={RED}
                strokeWidth={0.9}
                strokeDasharray="3 3"
              />
              <line
                x1={X0}
                x2={sx(peakTime)}
                y1={sy(peak)}
                y2={sy(peak)}
                stroke={RED}
                strokeWidth={0.9}
                strokeDasharray="3 3"
              />
            </>
          )}
        </g>
        {showPeakMarker && peakTime !== null && (
          <>
            <circle
              cx={sx(peakTime)}
              cy={sy(peak)}
              r={3.4}
              fill={YELLOW}
              stroke={INK}
              strokeWidth={1.1}
            />
            <Label
              x={sx(peakTime) + (sx(peakTime) > X1 - 120 ? -6 : 6)}
              y={Math.max(sy(peak) - 7, Y0 + 10)}
              anchor={sx(peakTime) > X1 - 120 ? 'end' : 'start'}
              fill={INK}
            >
              {`峰值 ${fmt(peak, 2)}`}
            </Label>
          </>
        )}

        {riseTime !== null && (
          <g>
            <line
              x1={sx(riseTime)}
              x2={sx(riseTime)}
              y1={Y1}
              y2={Y1 - 8}
              stroke={INK}
              strokeWidth={1.2}
            />
            <Tick x={sx(riseTime)} y={Y1 - 12} anchor="middle" fill={INK}>
              {`t_r ${fmt(riseTime, 2)} s`}
            </Tick>
          </g>
        )}

        <g transform={`translate(${X0 + 8} ${Y0 + 14})`}>
          <line x1={0} x2={13} y1={0} y2={0} stroke={MUTED} strokeWidth={1} strokeDasharray="5 3" />
          <Tick x={17} y={3} anchor="start">
            设定值
          </Tick>
          <line x1={0} x2={13} y1={12} y2={12} stroke={BLUE} strokeWidth={1.9} />
          <Tick x={17} y={15} anchor="start">
            闭环响应
          </Tick>
        </g>

        <Label x={X0 + 66} y={16} fill={INK}>
          {simulation.stable
            ? '模型：G(s)=1/(τs+1)，单位负反馈，理想 PID（Kp>0，Ki,Kd≥0）'
            : '参数非法：需要 Kp>0、Ki≥0、Kd≥0、τ>0'}
        </Label>
        <Label x={X0} y={259} fill={simulation.stable ? MUTED : RED}>
          {simulation.stable
            ? settled
              ? `显式欧拉 dt=${fmt(dt, 3)} s · 未加执行器限幅 · τ=${fmt(tau, 2)} s`
              : '响应在 12 s 内尚未进入稳态，不展示稳态指标'
            : '参数超出模型定义域，曲线仅作边界提示'}
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* 3. 一阶系统阶跃响应                                                 */
/* ------------------------------------------------------------------ */

function AutoFirstOrder({ meta, compact }: ModelProps) {
  const [k, setK] = useState(1)
  const [tau, setTau] = useState(1)
  const [frac, setFrac] = useState(0.35)

  const reset = () => {
    setK(1)
    setTau(1)
    setFrac(0.35)
  }

  const tMax = 4 * tau
  const t = frac * tMax
  const y = firstOrderStep(t, k, tau)
  const sx = scaleLinear([0, tMax], [X0, X1])
  const sy = scaleLinear([0, k * 1.12], [Y1, Y0])
  const curve = svgFunctionPath((x) => firstOrderStep(x, k, tau), 0, tMax, sx, sy)

  const cursorX = sx(t)
  const cursorY = sy(y)
  const tauPoint = { x: sx(tau), y: sy(0.632 * k) }
  const threeTau = { x: sx(3 * tau), y: sy(0.95 * k) }
  const fourTau = { x: sx(4 * tau), y: sy(0.98 * k) }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'K（稳态）', value: fmt(k, 2) },
        { label: 'τ', value: `${fmt(tau, 2)} s` },
        { label: 'y(t)', value: fmt(y, 3) },
        { label: '3τ 处', value: `${fmt(0.95 * k, 3)}（95%）` },
        { label: 't', value: `${fmt(t, 2)} s` },
      ]}
      controls={
        <>
          <Slider
            label="时间常数 τ"
            value={tau}
            min={0.2}
            max={2.5}
            step={0.1}
            unit="s"
            onChange={setTau}
          />
          <Slider
            label="增益 K"
            value={k}
            min={0.5}
            max={3}
            step={0.1}
            onChange={setK}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`${meta.title}：一阶惯性系统的阶跃响应`}
      >
        <PlotGrid />
        {[0, tau, 2 * tau, 3 * tau, 4 * tau].map((value, index) => (
          <g key={`x-${index}`}>
            <line x1={sx(value)} x2={sx(value)} y1={Y1} y2={Y1 + 3} stroke={HAIR} />
            <Tick x={sx(value)} y={Y1 + 11}>
              {index === 0 ? '0' : index === 1 ? 'τ' : `${index}τ`}
            </Tick>
          </g>
        ))}
        {[0, k / 2, k].map((value, index) => (
          <g key={`y-${index}`}>
            <line x1={X0 - 3} x2={X0} y1={sy(value)} y2={sy(value)} stroke={HAIR} />
            <Tick x={X0} y={sy(value) + 2.6} anchor="end">
              {fmt(value, 2)}
            </Tick>
          </g>
        ))}
        <Label x={X0} y={18}>
          y(t)
        </Label>
        <Label x={X1} y={18} anchor="end">
          t / s
        </Label>

        <line
          x1={X0}
          x2={X1}
          y1={sy(k)}
          y2={sy(k)}
          stroke={MUTED}
          strokeWidth={0.9}
          strokeDasharray="4 3"
        />
        <Label x={X1 - 4} y={sy(k) - 4} anchor="end">
          {`K = ${fmt(k, 2)}`}
        </Label>

        <line
          x1={X0}
          x2={sx(tau)}
          y1={sy(0.632 * k)}
          y2={sy(0.632 * k)}
          stroke={YELLOW}
          strokeWidth={1.4}
          strokeDasharray="4 3"
        />
        <line
          x1={sx(tau)}
          x2={sx(tau)}
          y1={Y1}
          y2={sy(0.632 * k)}
          stroke={YELLOW}
          strokeWidth={1.4}
          strokeDasharray="4 3"
        />
        <Label x={X0 + 5} y={sy(0.632 * k) - 4} fill={INK}>
          63.2% K
        </Label>
        <circle cx={tauPoint.x} cy={tauPoint.y} r={3.4} fill={PAPER} stroke={INK} strokeWidth={1.1} />
        <Label x={tauPoint.x + 5} y={tauPoint.y - 6} fill={INK}>
          {`τ = ${fmt(tau, 2)} s`}
        </Label>

        {[threeTau, fourTau].map((point, index) => (
          <g key={`st-${index}`}>
            <line
              x1={point.x}
              x2={point.x}
              y1={Y1}
              y2={Y0}
              stroke={HAIR}
              strokeWidth={0.9}
              strokeDasharray="2 4"
            />
            <circle cx={point.x} cy={point.y} r={2.4} fill={PAPER} stroke={MUTED} strokeWidth={1} />
          </g>
        ))}
        <Label x={threeTau.x} y={Y0 + 10} anchor="middle">
          3τ
        </Label>
        <Label x={fourTau.x} y={Y0 + 10} anchor="middle">
          4τ
        </Label>

        <path d={curve} fill="none" stroke={BLUE} strokeWidth={1.9} />

        <line
          x1={cursorX}
          x2={cursorX}
          y1={Y0}
          y2={Y1}
          stroke={INK}
          strokeWidth={1}
          strokeDasharray="2 3"
        />
        <line
          x1={X0}
          x2={cursorX}
          y1={cursorY}
          y2={cursorY}
          stroke={INK}
          strokeWidth={0.8}
          strokeDasharray="2 3"
        />
        <circle cx={cursorX} cy={cursorY} r={3.6} fill={RED} stroke={PAPER} strokeWidth={1.3} />
        <Label
          x={cursorX + (cursorX > X1 - 110 ? -6 : 6)}
          y={Y0 + 24}
          anchor={cursorX > X1 - 110 ? 'end' : 'start'}
          fill={INK}
        >
          {`y = ${fmt(y, 3)} · t = ${fmt(t, 2)} s`}
        </Label>

        <DragBand x={X0} y={Y0} w={X1 - X0} h={Y1 - Y0} onFrac={setFrac} />
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'auto-open-closed-loop': AutoOpenClosedLoop,
  'auto-pid': AutoPid,
  'auto-first-order': AutoFirstOrder,
}
