/**
 * 经济学与金融学动态模型（M-43 ~ M-47）
 * 所有曲线由公式逐点计算，纯 SVG，无动画。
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
import { clamp, fmt, linspace, scaleLinear, svgFunctionPath } from '../math'
import type { ModelComponent, ModelId, ModelProps } from '../types'

const W = FIG_W
const H = FIG_H
const PAD = 26
const INK = '#1A1A1A'
const BLUE = '#002FA7'
const RED = '#C93A26'
const YELLOW = '#F2C200'
const PAPER = '#FAF7EF'
const MUTED = 'rgba(26,26,26,0.66)'
const MONO = "'JetBrains Mono', monospace"

function Label({
  x,
  y,
  children,
  color = INK,
  anchor = 'start',
  size = 11,
  bold = false,
}: {
  x: number
  y: number
  children: ReactNode
  color?: string
  anchor?: 'start' | 'middle' | 'end'
  size?: number
  bold?: boolean
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={MONO}
      fontSize={size}
      fontWeight={bold ? 600 : 400}
      fill={color}
    >
      {children}
    </text>
  )
}

function useClipId(): string {
  return useId().replace(/:/g, '')
}

function Axes({
  sx,
  sy,
  xTicks,
  yTicks,
  xLabel,
  yLabel,
  digits = 0,
}: {
  sx: (value: number) => number
  sy: (value: number) => number
  xTicks: number[]
  yTicks: number[]
  xLabel: string
  yLabel: string
  digits?: number
}) {
  return (
    <g>
      <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke={INK} strokeWidth={1} />
      <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke={INK} strokeWidth={1} />
      {xTicks.map((value) => (
        <g key={`x-${value}`}>
          <line x1={sx(value)} y1={H - PAD} x2={sx(value)} y2={H - PAD + 3} stroke={INK} />
          <Tick x={sx(value)} y={H - PAD + 14}>
            {fmt(value, digits)}
          </Tick>
        </g>
      ))}
      {yTicks.map((value) => (
        <g key={`y-${value}`}>
          <line x1={PAD - 3} y1={sy(value)} x2={PAD} y2={sy(value)} stroke={INK} />
          <Tick x={PAD - 5} y={sy(value) + 4} anchor="end">
            {fmt(value, digits)}
          </Tick>
        </g>
      ))}
      <Tick x={W - PAD} y={H - PAD - 8} anchor="end">
        {xLabel}
      </Tick>
      <Tick x={PAD + 4} y={PAD - 7}>
        {yLabel}
      </Tick>
    </g>
  )
}

/** 价格 P 为纵轴、数量 Q 为横轴 */
function priceQuantityScales(xMax = 130, yMax = 110) {
  return {
    sx: scaleLinear([0, xMax], [PAD, W - PAD]),
    sy: scaleLinear([0, yMax], [H - PAD, PAD]),
  }
}

function moneyCompact(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return Math.abs(value) >= 10000 ? `${fmt(value / 10000, 1)}万` : fmt(value, 0)
}

/* ---------------------------------------------------------------- M-43 */
function SupplyDemand({ meta, compact }: ModelProps) {
  const [b, setB] = useState(1)
  const [d, setD] = useState(1)
  const [a, setA] = useState(100)
  const [marketPrice, setMarketPrice] = useState(60)
  const c = 20
  const clip = useClipId()
  const { sx, sy } = priceQuantityScales()
  const demand = (price: number) => a - b * price
  const supply = (price: number) => c + d * price
  const pStar = (a - c) / (b + d)
  const qStar = c + d * pStar

  const lensPath = (from: number, to: number) => {
    const prices = linspace(from, to, 18)
    const forward = prices
      .map((price) => `L${sx(demand(price)).toFixed(2)},${sy(price).toFixed(2)}`)
      .join('')
    const backward = prices
      .slice()
      .reverse()
      .map((price) => `L${sx(supply(price)).toFixed(2)},${sy(price).toFixed(2)}`)
      .join('')
    return `M${sx(demand(from)).toFixed(2)},${sy(from).toFixed(2)}${forward}${backward}Z`
  }

  const surplusPrice = clamp((pStar + 100) / 2, pStar + 3, 97)
  const shortagePrice = clamp(pStar / 2, 8, 92)
  const surplusQ = (demand(surplusPrice) + supply(surplusPrice)) / 2
  const shortageQ = (demand(shortagePrice) + supply(shortagePrice)) / 2
  const marketExcess = supply(marketPrice) - demand(marketPrice)

  const reset = () => {
    setB(1)
    setD(1)
    setA(100)
    setMarketPrice(60)
  }

  const dragPrice = (event: ReactPointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const v = clamp((event.clientY - rect.top) / Math.max(rect.height, 1), 0, 1)
    setMarketPrice(clamp(Math.round((1 - v) * 110), 10, 100))
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Slider label="需求斜率 b" value={b} min={0.5} max={2} step={0.1} onChange={setB} />
          <Slider label="供给斜率 d" value={d} min={0.5} max={2} step={0.1} onChange={setD} />
          <Slider label="需求截距 a（收入）" value={a} min={80} max={120} step={1} onChange={setA} />
          <Slider label="市场价格 P" value={marketPrice} min={10} max={100} step={1} onChange={setMarketPrice} />
        </>
      }
      readouts={[
        { label: '均衡价格 P*', value: fmt(pStar, 1) },
        { label: '均衡数量 Q*', value: fmt(qStar, 1) },
        { label: `P=${fmt(marketPrice, 0)} 差额`, value: `${fmt(Math.abs(marketExcess), 1)} ${marketExcess >= 0 ? '超额供给' : '超额需求'}` },
        { label: 'P=70 超额供给', value: fmt(Math.max(0, supply(70) - demand(70)), 1) },
        { label: 'P=20 超额需求', value: fmt(Math.max(0, demand(20) - supply(20)), 1) },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <defs>
          <clipPath id={clip}>
            <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
          </clipPath>
        </defs>
        <Axes
          sx={sx}
          sy={sy}
          xTicks={[0, 40, 80, 120]}
          yTicks={[25, 50, 75, 100]}
          xLabel="数量 Q"
          yLabel="价格 P"
        />
        <g clipPath={`url(#${clip})`}>
          <path d={lensPath(pStar, 110)} fill={RED} opacity={0.12} />
          <path d={lensPath(0, pStar)} fill={BLUE} opacity={0.1} />
          <path
            d={svgFunctionPath(demand, 0, 110, sx, sy, 20)}
            fill="none"
            stroke={meta.accent}
            strokeWidth={2}
          />
          <path
            d={svgFunctionPath(supply, 0, 110, sx, sy, 20)}
            fill="none"
            stroke={BLUE}
            strokeWidth={1.8}
          />
          <line x1={sx(qStar)} y1={sy(pStar)} x2={sx(qStar)} y2={sy(0)} stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
          <line x1={sx(0)} y1={sy(pStar)} x2={sx(qStar)} y2={sy(pStar)} stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
          <line x1={PAD} y1={sy(marketPrice)} x2={W - PAD} y2={sy(marketPrice)} stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
          <circle cx={sx(demand(marketPrice))} cy={sy(marketPrice)} r={3.5} fill={meta.accent} />
          <circle cx={sx(supply(marketPrice))} cy={sy(marketPrice)} r={3.5} fill={BLUE} />
        </g>
        <circle cx={sx(qStar)} cy={sy(pStar)} r={5} fill={YELLOW} stroke={INK} strokeWidth={1.3} />
        <Label x={sx(qStar) + 8} y={sy(pStar) - 8} bold>
          E*（{fmt(qStar, 0)}, {fmt(pStar, 0)}）
        </Label>
        {pStar < 94 && (
          <Label
            x={clamp(sx(surplusQ), PAD + 40, W - PAD - 40)}
            y={sy(surplusPrice)}
            anchor="middle"
            color={RED}
            size={10}
          >
            超额供给
          </Label>
        )}
        <Label
          x={clamp(sx(shortageQ), PAD + 40, W - PAD - 40)}
          y={sy(shortagePrice)}
          anchor="middle"
          color={BLUE}
          size={10}
        >
          超额需求
        </Label>
        {!compact && (
          <>
            <Label x={PAD + 8} y={PAD + 15} color={meta.accent}>
              需求 Qd = a − bP
            </Label>
            <Label x={PAD + 8} y={PAD + 29} color={BLUE}>
              供给 Qs = c + dP（c = 20）
            </Label>
          </>
        )}
        <Label x={W - PAD - 4} y={sy(marketPrice) - 5} anchor="end" color={INK} size={10}>
          市场价 P = {fmt(marketPrice, 0)}
        </Label>
        <rect
          x={PAD}
          y={PAD}
          width={W - 2 * PAD}
          height={H - 2 * PAD}
          fill="transparent"
          style={{ cursor: 'ns-resize', touchAction: 'none' }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            dragPrice(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) dragPrice(event)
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
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-44 */
type ShiftKind = 'demand' | 'supply' | 'none'

function CurveShift({ meta, compact }: ModelProps) {
  const [kind, setKind] = useState<ShiftKind>('demand')
  const [shift, setShift] = useState(15)
  const clip = useClipId()
  const { sx, sy } = priceQuantityScales(140, 110)
  const a0 = 100
  const b = 1
  const c0 = 20
  const d = 1
  const a = kind === 'demand' ? a0 + shift : a0
  const c = kind === 'supply' ? c0 + shift : c0
  const pOld = (a0 - c0) / (b + d)
  const qOld = c0 + d * pOld
  const pNew = (a - c) / (b + d)
  const qNew = c + d * pNew

  const direction = kind === 'demand' ? '需求右移' : kind === 'supply' ? '供给右移' : '曲线不动'
  const newLabelRight = qNew > 88

  const reset = () => {
    setKind('demand')
    setShift(15)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Choice
            label="外生变化"
            value={kind}
            options={[
              { value: 'demand', label: '需求右移' },
              { value: 'supply', label: '供给右移' },
              { value: 'none', label: '不变' },
            ]}
            onChange={setKind}
          />
          <Slider
            label="移动幅度"
            value={shift}
            min={5}
            max={30}
            step={1}
            disabled={kind === 'none'}
            onChange={setShift}
          />
        </>
      }
      readouts={[
        { label: '原均衡', value: `(${fmt(qOld, 0)}, ${fmt(pOld, 0)})` },
        { label: '新均衡价格', value: fmt(pNew, 1) },
        { label: '新均衡数量', value: fmt(qNew, 1) },
        { label: '移动方向', value: direction },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <defs>
          <clipPath id={clip}>
            <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
          </clipPath>
        </defs>
        <Axes
          sx={sx}
          sy={sy}
          xTicks={[0, 40, 80, 120]}
          yTicks={[25, 50, 75, 100]}
          xLabel="数量 Q"
          yLabel="价格 P"
        />
        <g clipPath={`url(#${clip})`}>
          <path
            d={svgFunctionPath((price) => a0 - b * price, 0, 110, sx, sy, 20)}
            fill="none"
            stroke={MUTED}
            strokeWidth={1.2}
            strokeDasharray="5 4"
          />
          <path
            d={svgFunctionPath((price) => c0 + d * price, 0, 110, sx, sy, 20)}
            fill="none"
            stroke={MUTED}
            strokeWidth={1.2}
            strokeDasharray="5 4"
          />
          <path
            d={svgFunctionPath((price) => a - b * price, 0, 110, sx, sy, 20)}
            fill="none"
            stroke={meta.accent}
            strokeWidth={kind === 'demand' ? 2.4 : 1.6}
          />
          <path
            d={svgFunctionPath((price) => c + d * price, 0, 110, sx, sy, 20)}
            fill="none"
            stroke={BLUE}
            strokeWidth={kind === 'supply' ? 2.4 : 1.6}
          />
        </g>
        <circle cx={sx(qOld)} cy={sy(pOld)} r={4.5} fill={PAPER} stroke={INK} strokeWidth={1.4} />
        <Label x={sx(qOld) + 7} y={sy(pOld) + 14} color={MUTED} size={10}>
          E₀
        </Label>
        <circle cx={sx(qNew)} cy={sy(pNew)} r={5} fill={YELLOW} stroke={INK} strokeWidth={1.3} />
        <Label
          x={newLabelRight ? sx(qNew) - 7 : sx(qNew) + 7}
          y={sy(pNew) - 7}
          anchor={newLabelRight ? 'end' : 'start'}
          bold
          size={10}
        >
          E₁（{fmt(qNew, 0)}, {fmt(pNew, 0)}）
        </Label>
        {!compact && (
          <g>
            <line x1={PAD + 10} y1={PAD + 16} x2={PAD + 28} y2={PAD + 16} stroke={MUTED} strokeWidth={1.2} strokeDasharray="5 4" />
            <Label x={PAD + 33} y={PAD + 20} color={MUTED} size={10}>
              原曲线
            </Label>
            <line x1={PAD + 10} y1={PAD + 32} x2={PAD + 28} y2={PAD + 32} stroke={meta.accent} strokeWidth={2} />
            <Label x={PAD + 33} y={PAD + 36} color={meta.accent} size={10}>
              新曲线
            </Label>
          </g>
        )}
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-45 */
function Elasticity({ meta, compact }: ModelProps) {
  const [price, setPrice] = useState(60)
  const a = 100
  const b = 1
  const clip = useClipId()
  const { sx, sy } = priceQuantityScales(110, 110)
  const quantity = a - b * price
  const quantityNext = a - b * (price + 1)
  const priceMid = price + 0.5
  const quantityMid = (quantity + quantityNext) / 2
  const elasticity = Math.abs((quantityNext - quantity) / quantityMid) / (1 / priceMid)
  const revenue = price * quantity
  const verdict = elasticity > 1.05 ? '富有弹性' : elasticity < 0.95 ? '缺乏弹性' : '单位弹性'
  const reset = () => setPrice(60)

  const dragPrice = (event: ReactPointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const u = clamp((event.clientX - rect.left) / Math.max(rect.width, 1), 0, 1)
    const quantityAt = clamp(u * 110, 5, 95)
    setPrice(clamp(Math.round(100 - quantityAt), 5, 95))
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={<Slider label="价格 P" value={price} min={5} max={95} step={1} onChange={setPrice} />}
      readouts={[
        { label: '价格 P', value: fmt(price, 0) },
        { label: '需求量 Q', value: fmt(quantity, 0) },
        { label: '|Ed|（中点法）', value: fmt(elasticity, 2) },
        { label: '总收益 TR', value: fmt(revenue, 0) },
        { label: '判断', value: verdict },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <defs>
          <clipPath id={clip}>
            <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
          </clipPath>
        </defs>
        <Axes
          sx={sx}
          sy={sy}
          xTicks={[0, 25, 50, 75, 100]}
          yTicks={[25, 50, 75, 100]}
          xLabel="需求量 Q"
          yLabel="价格 P"
        />
        <g clipPath={`url(#${clip})`}>
          <rect
            x={sx(0)}
            y={sy(price)}
            width={sx(quantity) - sx(0)}
            height={sy(0) - sy(price)}
            fill={meta.accent}
            opacity={0.12}
            stroke={meta.accent}
            strokeWidth={1}
            strokeDasharray="4 3"
          />
          <path
            d={svgFunctionPath((p) => a - b * p, 0, 100, sx, sy, 20)}
            fill="none"
            stroke={meta.accent}
            strokeWidth={2}
          />
          <line x1={sx(quantity)} y1={sy(price)} x2={sx(quantity)} y2={sy(0)} stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
          <line x1={sx(0)} y1={sy(price)} x2={sx(quantity)} y2={sy(price)} stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
        </g>
        <circle cx={sx(quantity)} cy={sy(price)} r={5} fill={YELLOW} stroke={INK} strokeWidth={1.3} />
        <Label x={sx(quantity) + 7} y={sy(price) - 7} bold size={10}>
          （{fmt(quantity, 0)}, {fmt(price, 0)}）
        </Label>
        <circle cx={sx(50)} cy={sy(50)} r={3.5} fill={PAPER} stroke={BLUE} strokeWidth={1.4} />
        {!compact && (
          <>
            <Label x={sx(50) + 7} y={sy(50) + 15} color={BLUE} size={10}>
              |Ed| ≈ 1
            </Label>
            <Label x={sx(24)} y={sy(82)} color={meta.accent} size={10}>
              富有弹性（|Ed| &gt; 1）
            </Label>
            <Label x={sx(72)} y={sy(30)} color={BLUE} size={10}>
              缺乏弹性（|Ed| &lt; 1）
            </Label>
          </>
        )}
        <Label x={PAD + 8} y={H - PAD - 10} color={INK} size={10}>
          TR = P·Q = {fmt(revenue, 0)}（阴影面积）
        </Label>
        <Label x={W - PAD - 4} y={PAD + 14} anchor="end" color={meta.accent} size={10}>
          |Ed| = {fmt(elasticity, 2)} · {verdict}
        </Label>
        <rect
          x={PAD}
          y={PAD}
          width={W - 2 * PAD}
          height={H - 2 * PAD}
          fill="transparent"
          style={{ cursor: 'ew-resize', touchAction: 'none' }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            dragPrice(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) dragPrice(event)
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
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-46 */
function Ppf({ meta, compact }: ModelProps) {
  const [theta, setTheta] = useState(45)
  const rad = (theta * Math.PI) / 180
  const px = 10 * Math.cos(rad)
  const py = 8 * Math.sin(rad)
  const back = clamp(rad - 0.14, 0.04, Math.PI / 2 - 0.04)
  const ahead = clamp(rad + 0.14, 0.04, Math.PI / 2 - 0.04)
  const ax = 10 * Math.cos(back)
  const ay = 8 * Math.sin(back)
  const bx = 10 * Math.cos(ahead)
  const by = 8 * Math.sin(ahead)
  const deltaX = ax - bx
  const deltaY = by - ay
  const opportunity = deltaX > 1e-9 ? deltaY / deltaX : NaN
  const sx = scaleLinear([0, 11], [PAD, W - PAD])
  const sy = scaleLinear([0, 9], [H - PAD, PAD])
  const ppf = linspace(0, Math.PI / 2, 121)
    .map((angle, index) => {
      const point = `${sx(10 * Math.cos(angle)).toFixed(2)},${sy(8 * Math.sin(angle)).toFixed(2)}`
      return `${index === 0 ? 'M' : 'L'}${point}`
    })
    .join('')
  const reset = () => setTheta(45)

  const dragTo = (event: ReactPointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const u = clamp((event.clientX - rect.left) / Math.max(rect.width, 1), 0, 1)
    const v = clamp((event.clientY - rect.top) / Math.max(rect.height, 1), 0, 1)
    const x = clamp(u * 11, 0, 10)
    const y = clamp((1 - v) * 9, 0, 8)
    const angle = Math.atan2(y / 8, x / 10)
    setTheta(clamp((angle * 180) / Math.PI, 3, 87))
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={<Slider label="边界上位置 θ" value={theta} min={3} max={87} step={1} unit="°" onChange={setTheta} />}
      readouts={[
        { label: 'X 产量', value: fmt(px, 2) },
        { label: 'Y 产量', value: fmt(py, 2) },
        { label: '机会成本 ≈', value: fmt(opportunity, 2) },
        { label: 'θ', value: `${fmt(theta, 0)}°` },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <Axes
          sx={sx}
          sy={sy}
          xTicks={[0, 5, 10]}
          yTicks={[0, 4, 8]}
          xLabel="产品 X"
          yLabel="产品 Y"
        />
        <path d={ppf} fill="none" stroke={meta.accent} strokeWidth={2.2} />
        <line x1={sx(ax)} y1={sy(ay)} x2={sx(bx)} y2={sy(by)} stroke={BLUE} strokeWidth={1.3} />
        <line x1={sx(ax)} y1={sy(ay)} x2={sx(bx)} y2={sy(ay)} stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
        <line x1={sx(bx)} y1={sy(ay)} x2={sx(bx)} y2={sy(by)} stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
        <circle cx={sx(ax)} cy={sy(ay)} r={3} fill={BLUE} />
        <circle cx={sx(bx)} cy={sy(by)} r={3} fill={BLUE} />
        <Label x={(sx(ax) + sx(bx)) / 2} y={sy(ay) + 13} anchor="middle" color={INK} size={10}>
          ΔX
        </Label>
        <Label x={sx(bx) + 5} y={(sy(ay) + sy(by)) / 2} color={INK} size={10}>
          ΔY
        </Label>
        <circle cx={sx(px)} cy={sy(py)} r={5.5} fill={YELLOW} stroke={INK} strokeWidth={1.3} />
        <Label x={sx(px) + 8} y={sy(py) - 8} bold size={10}>
          （{fmt(px, 1)}, {fmt(py, 1)}）
        </Label>
        <circle cx={sx(4)} cy={sy(3)} r={4} fill={PAPER} stroke={INK} strokeWidth={1.2} />
        <Label x={sx(4) + 7} y={sy(3) + 14} color={MUTED} size={10}>
          边界内：低效
        </Label>
        <circle cx={sx(9)} cy={sy(7.2)} r={4} fill="none" stroke={RED} strokeWidth={1.2} strokeDasharray="2 2" />
        <Label x={sx(9) - 6} y={sy(7.2) - 7} anchor="end" color={RED} size={10}>
          边界外：不可达
        </Label>
        {!compact && (
          <>
            <Label x={PAD + 8} y={PAD + 15} color={INK} size={10}>
              PPF：x²/100 + y²/64 = 1
            </Label>
            <Label x={PAD + 8} y={PAD + 29} color={BLUE} size={10}>
              机会成本 ≈ ΔY/ΔX（相邻点差商近似）
            </Label>
          </>
        )}
        <rect
          x={PAD}
          y={PAD}
          width={W - 2 * PAD}
          height={H - 2 * PAD}
          fill="transparent"
          style={{ cursor: 'crosshair', touchAction: 'none' }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            dragTo(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) dragTo(event)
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
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-47 */
type Freq = 'year' | 'quarter' | 'month' | 'cont'

const FREQ_N: Record<Freq, number | null> = {
  year: 1,
  quarter: 4,
  month: 12,
  cont: null,
}

const FREQ_LABEL: Record<Freq, string> = {
  year: '按年 n=1',
  quarter: '按季 n=4',
  month: '按月 n=12',
  cont: '连续复利',
}

function futureValue(pv: number, ratePct: number, years: number, freq: Freq): number {
  const rate = ratePct / 100
  const n = FREQ_N[freq]
  if (n === null) return pv * Math.exp(rate * years)
  return pv * (1 + rate / n) ** (n * years)
}

function group(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function Compound({ meta, compact }: ModelProps) {
  const [pv, setPv] = useState(5000)
  const [rate, setRate] = useState(8)
  const [years, setYears] = useState(20)
  const [freq, setFreq] = useState<Freq>('month')
  const fvNow = futureValue(pv, rate, years, freq)
  const maxFv = Math.max(pv, futureValue(pv, rate, years, 'cont'))
  const sx = scaleLinear([0, Math.max(years, 1)], [PAD, W - PAD])
  const sy = scaleLinear([0, maxFv * 1.06], [H - PAD, PAD])
  const effective = FREQ_N[freq] === null ? Math.exp(rate / 100) - 1 : (1 + rate / 100 / (FREQ_N[freq] ?? 1)) ** (FREQ_N[freq] ?? 1) - 1
  const series: Array<{ key: Freq; color: string }> = [
    { key: 'year', color: BLUE },
    { key: 'quarter', color: INK },
    { key: 'month', color: RED },
    { key: 'cont', color: meta.accent },
  ]
  const reset = () => {
    setPv(5000)
    setRate(8)
    setYears(20)
    setFreq('month')
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Slider label="现值 PV" value={pv} min={1000} max={10000} step={500} unit=" 元" onChange={setPv} />
          <Slider label="年利率 r" value={rate} min={1} max={15} step={0.5} unit="%" onChange={setRate} />
          <Slider label="年数 t" value={years} min={1} max={30} step={1} unit=" 年" onChange={setYears} />
          <Choice
            label="计息频率"
            value={freq}
            options={[
              { value: 'year', label: '年' },
              { value: 'quarter', label: '季' },
              { value: 'month', label: '月' },
              { value: 'cont', label: '连续' },
            ]}
            onChange={setFreq}
          />
        </>
      }
      readouts={[
        { label: '终值 FV', value: `${group(fvNow)} 元` },
        { label: '利息', value: `${group(fvNow - pv)} 元` },
        { label: '有效年利率', value: `${fmt(effective * 100, 2)}%` },
        { label: '计息', value: FREQ_LABEL[freq] },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        <Axes
          sx={sx}
          sy={sy}
          xTicks={[0, Math.round(years / 2), years]}
          yTicks={[]}
          xLabel="年数 t"
          yLabel="终值"
          digits={1}
        />
        {series.map((item) => (
          <path
            key={item.key}
            d={svgFunctionPath((year) => futureValue(pv, rate, year, item.key), 0, Math.max(years, 1), sx, sy, 120)}
            fill="none"
            stroke={item.color}
            strokeWidth={item.key === freq ? 2.4 : 1.2}
            opacity={item.key === freq ? 1 : 0.32}
          />
        ))}
        {[0, maxFv / 2, maxFv].map((value) => (
          <g key={`fv-tick-${value}`}>
            <line x1={PAD - 3} y1={sy(value)} x2={PAD} y2={sy(value)} stroke={INK} />
            <text
              x={PAD + 4}
              y={sy(value) + 3}
              textAnchor="start"
              fontFamily={MONO}
              fontSize={9.5}
              fill={MUTED}
              stroke={PAPER}
              strokeWidth={2.4}
              paintOrder="stroke"
            >
              {moneyCompact(value)}
            </text>
          </g>
        ))}
        <line x1={sx(years)} y1={sy(0)} x2={sx(years)} y2={sy(fvNow)} stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
        <circle cx={sx(years)} cy={sy(fvNow)} r={5} fill={YELLOW} stroke={INK} strokeWidth={1.3} />
        <Label x={sx(years) - 6} y={sy(fvNow) - 8} anchor="end" bold size={10}>
          FV = {group(fvNow)}
        </Label>
        {!compact && (
          <g>
            {series.map((item, index) => (
              <g key={`legend-${item.key}`}>
                <line
                  x1={PAD + 10}
                  y1={PAD + 16 + index * 14}
                  x2={PAD + 28}
                  y2={PAD + 16 + index * 14}
                  stroke={item.color}
                  strokeWidth={item.key === freq ? 2.4 : 1.4}
                  opacity={item.key === freq ? 1 : 0.5}
                />
                <Label x={PAD + 33} y={PAD + 20 + index * 14} color={MUTED} size={9.5}>
                  {FREQ_LABEL[item.key]}
                </Label>
              </g>
            ))}
          </g>
        )}
        <Label x={W - PAD - 4} y={H - PAD - 26} anchor="end" color={meta.accent} size={10}>
          FV = PV(1 + r/n)^(nt)
        </Label>
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'eco-supply-demand': SupplyDemand,
  'eco-curve-shift': CurveShift,
  'eco-elasticity': Elasticity,
  'eco-ppf': Ppf,
  'fin-compound': Compound,
}
