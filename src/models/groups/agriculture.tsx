/**
 * 农学与环境动态模型（M-71 ~ M-73）
 * 教学近似示意：不给虚假精确数值；图形全部为纯 SVG。
 */

import { useState } from 'react'
import type { ReactNode } from 'react'
import { Choice, ModelFrame, Slider } from '../ui'
import type { ModelComponent, ModelId, ModelProps } from '../types'

const W = 520
const H = 260
const INK = '#1A1A1A'
const MUTED = 'rgba(26,26,26,0.62)'
const GRID = 'rgba(26,26,26,0.10)'
const PAPER = '#FAF7EF'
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

const percent = (value: number) =>
  value >= 1 ? `${value.toFixed(0)}%` : `${value.toFixed(2)}%`

/* ---------------------------------------------------------------- M-71 */
type Trophic = '2' | '3' | '4'

function FoodChain({ meta }: ModelProps) {
  const [trophic, setTrophic] = useState<Trophic>('3')
  const [efficiency, setEfficiency] = useState(10)
  const reset = () => {
    setTrophic('3')
    setEfficiency(10)
  }
  const eff = efficiency / 100
  const energy = [100, 100 * eff, 100 * eff * eff, 100 * eff ** 3]
  const names = ['生产者·草', '初级·兔', '次级·蛇', '顶级·鹰']
  const short = ['草', '兔', '蛇', '鹰']
  const picked = Number(trophic) - 1

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <>
          <Choice
            label="高亮营养级"
            value={trophic}
            options={[
              { value: '2', label: '第二' },
              { value: '3', label: '第三' },
              { value: '4', label: '第四' },
            ]}
            onChange={setTrophic}
          />
          <Slider
            label="能量传递效率"
            value={efficiency}
            min={5}
            max={20}
            step={1}
            unit="%"
            onChange={setEfficiency}
          />
        </>
      }
      readouts={names.map((name, index) => ({
        label: name,
        value: percent(energy[index]),
      }))}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="食物链各营养级相对能量">
        <defs>
          <marker id="chain-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
          </marker>
        </defs>

        {short.map((name, index) => {
          const cx = 82 + index * 112
          const on = index === 0 || index === picked
          return (
            <g key={name}>
              <rect
                x={cx - 31}
                y={30}
                width={62}
                height={30}
                fill={on ? meta.accent : PAPER}
                fillOpacity={on ? 0.14 : 1}
                stroke={on ? meta.accent : 'rgba(26,26,26,0.42)'}
              />
              <Label x={cx} y={49} anchor="middle" size={12} bold={on}>
                {name}
              </Label>
              {index < 3 && (
                <line x1={cx + 34} y1={45} x2={cx + 78} y2={45} stroke={INK} strokeOpacity={0.6} markerEnd="url(#chain-arrow)" />
              )}
            </g>
          )
        })}

        {energy.map((value, index) => {
          const cx = 82 + index * 112
          const height = 14 + 88 * Math.sqrt(value / 100)
          const on = index === 0 || index === picked
          return (
            <g key={index}>
              <rect
                x={cx - 26}
                y={214 - height}
                width={52}
                height={height}
                fill={meta.accent}
                fillOpacity={on ? 0.9 : 0.24}
              />
              <Label x={cx} y={214 - height - 7} anchor="middle" color={on ? meta.accent : MUTED} bold={on}>
                {percent(value)}
              </Label>
            </g>
          )
        })}
        <line x1={46} y1={214} x2={488} y2={214} stroke={INK} />
        <Label x={46} y={234} color={MUTED} size={11}>
          条形按平方根缩放，仅比较相对能量（生产者 = 100）
        </Label>
        <Label x={46} y={250} color={MUTED} size={11}>
          传递效率 {efficiency}%：每上升一级约剩 1/{Math.round(1 / eff)} 的能量
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-72 */
type CarbonFlux = 'photosynthesis' | 'respiration' | 'decomposition' | 'ocean' | 'fossil'
type CarbonNode = 'atmosphere' | 'plants' | 'soil' | 'ocean' | 'fossil'

const FLUX_NAME: Record<CarbonFlux, string> = {
  photosynthesis: '光合固定',
  respiration: '呼吸释放',
  decomposition: '分解作用',
  ocean: '海气交换',
  fossil: '化石燃料燃烧',
}

const FLUX_NOTE: Record<CarbonFlux, string> = {
  photosynthesis: '植物把大气中的 CO₂ 固定为有机物。',
  respiration: '生物氧化有机物，把 CO₂ 送回大气。',
  decomposition: '分解者分解残体，碳进入土壤与大气。',
  ocean: '海水溶解并储存大量碳，与大气缓慢交换。',
  fossil: '燃烧化石燃料，快速释放长期封存的碳。',
}

const FLUX_ENDS: Record<CarbonFlux, [CarbonNode, CarbonNode]> = {
  photosynthesis: ['atmosphere', 'plants'],
  respiration: ['plants', 'atmosphere'],
  decomposition: ['soil', 'atmosphere'],
  ocean: ['ocean', 'atmosphere'],
  fossil: ['fossil', 'atmosphere'],
}

const NODES: Record<CarbonNode, { x: number; y: number; title: string; note: string }> = {
  atmosphere: { x: 260, y: 46, title: '大气', note: 'CO₂ 库' },
  plants: { x: 342, y: 104, title: '植物', note: '光合 / 呼吸' },
  soil: { x: 310, y: 198, title: '土壤', note: '分解者' },
  ocean: { x: 210, y: 198, title: '海洋', note: '溶解碳' },
  fossil: { x: 178, y: 104, title: '化石燃料', note: '封存碳' },
}

function CarbonCycle({ meta }: ModelProps) {
  const [flux, setFlux] = useState<CarbonFlux>('photosynthesis')
  const reset = () => {
    setFlux('photosynthesis')
  }
  const [from, to] = FLUX_ENDS[flux]

  const segment = (a: CarbonNode, b: CarbonNode) => {
    const p = NODES[a]
    const q = NODES[b]
    const dx = q.x - p.x
    const dy = q.y - p.y
    const len = Math.hypot(dx, dy) || 1
    const ux = dx / len
    const uy = dy / len
    return { x1: p.x + ux * 38, y1: p.y + uy * 24, x2: q.x - ux * 38, y2: q.y - uy * 24 }
  }

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <Choice
          label="高亮碳通量"
          value={flux}
          options={[
            { value: 'photosynthesis', label: '光合' },
            { value: 'respiration', label: '呼吸' },
            { value: 'decomposition', label: '分解' },
            { value: 'ocean', label: '海洋' },
            { value: 'fossil', label: '化石' },
          ]}
          onChange={setFlux}
        />
      }
      readouts={[
        { label: '当前通量', value: FLUX_NAME[flux] },
        { label: '类型', value: flux === 'fossil' ? '人为扰动' : '自然通量' },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="碳在库与通量之间的循环">
        <defs>
          <marker id="carbon-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill="rgba(26,26,26,0.45)" />
          </marker>
          <marker id="carbon-arrow-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={meta.accent} />
          </marker>
        </defs>

        <line
          x1={segment('plants', 'soil').x1}
          y1={segment('plants', 'soil').y1}
          x2={segment('plants', 'soil').x2}
          y2={segment('plants', 'soil').y2}
          stroke={INK}
          strokeOpacity={0.18}
          strokeDasharray="4 4"
          markerEnd="url(#carbon-arrow)"
        />
        {(Object.keys(FLUX_ENDS) as CarbonFlux[]).map((key) => {
          const on = key === flux
          const line = segment(...FLUX_ENDS[key])
          return (
            <line
              key={key}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke={on ? meta.accent : INK}
              strokeOpacity={on ? 1 : 0.25}
              strokeWidth={on ? 2.4 : 1.2}
              markerEnd={on ? 'url(#carbon-arrow-accent)' : 'url(#carbon-arrow)'}
            />
          )
        })}

        {(Object.keys(NODES) as CarbonNode[]).map((key) => {
          const node = NODES[key]
          const on = key === from || key === to
          return (
            <g key={key}>
              <rect
                x={node.x - 35}
                y={node.y - 17}
                width={70}
                height={34}
                fill={on ? meta.accent : PAPER}
                fillOpacity={on ? 0.14 : 1}
                stroke={on ? meta.accent : 'rgba(26,26,26,0.45)'}
                strokeWidth={on ? 1.8 : 1}
              />
              <Label x={node.x} y={node.y - 2} anchor="middle" size={12} bold={on}>
                {node.title}
              </Label>
              <Label x={node.x} y={node.y + 12} anchor="middle" color={MUTED} size={11}>
                {node.note}
              </Label>
            </g>
          )
        })}

        <rect x={186} y={122} width={148} height={38} fill={PAPER} />
        <Label x={260} y={136} anchor="middle" color={meta.accent} bold size={13}>
          碳循环
        </Label>
        <Label x={260} y={152} anchor="middle" color={MUTED} size={11}>
          自然状态下收支近似平衡
        </Label>
        <Label x={260} y={248} anchor="middle" color={MUTED} size={12}>
          {FLUX_NOTE[flux]}
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-73 */
type GrowthMode = 'logistic' | 'exponential'

function Population({ meta }: ModelProps) {
  const [r, setR] = useState(0.28)
  const [capacity, setCapacity] = useState(600)
  const [initial, setInitial] = useState(40)
  const [mode, setMode] = useState<GrowthMode>('logistic')

  const reset = () => {
    setR(0.28)
    setCapacity(600)
    setInitial(40)
    setMode('logistic')
  }

  const dt = 0.1
  const steps = 100
  const logistic: number[] = []
  const exponential: number[] = []
  let nl = initial
  let ne = initial
  for (let i = 0; i <= steps; i += 1) {
    logistic.push(nl)
    exponential.push(ne)
    nl += dt * r * nl * (1 - nl / capacity)
    ne += dt * r * ne
  }

  const yMax = Math.max(capacity, initial) * 1.15
  const xOf = (t: number) => 46 + (t / 10) * 436
  const yOf = (n: number) => 214 - (Math.min(n, yMax) / yMax) * 180
  const pathOf = (series: number[]) =>
    series
      .map((n, i) => `${xOf(i * dt).toFixed(1)},${yOf(n).toFixed(1)}`)
      .join(' ')
  const overflow = exponential[steps] > yMax

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <>
          <Choice
            label="增长模式"
            value={mode}
            options={[
              { value: 'logistic', label: '逻辑斯谛' },
              { value: 'exponential', label: '指数增长' },
            ]}
            onChange={setMode}
          />
          <Slider label="内禀增长率 r" value={r} min={0.05} max={0.5} step={0.01} onChange={setR} />
          <Slider label="环境容纳量 K" value={capacity} min={100} max={1000} step={10} onChange={setCapacity} />
          <Slider label="初始数量 N₀" value={initial} min={10} max={200} step={5} onChange={setInitial} />
        </>
      }
      readouts={[
        { label: '当前 N', value: `${Math.round(logistic[steps])}` },
        { label: '环境容纳量 K', value: `${Math.round(capacity)}` },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="种群逻辑斯谛与指数增长曲线">
        <defs>
          <clipPath id="pop-plot">
            <rect x={46} y={34} width={436} height={180} />
          </clipPath>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={46} y1={214 - f * 180} x2={482} y2={214 - f * 180} stroke={GRID} />
            <Label x={40} y={218 - f * 180} anchor="end" color={MUTED}>
              {Math.round(yMax * f)}
            </Label>
          </g>
        ))}
        <line x1={46} y1={214} x2={482} y2={214} stroke={INK} />
        <line x1={46} y1={34} x2={46} y2={214} stroke={INK} />
        <Label x={46} y={28} color={MUTED}>
          种群数量 N
        </Label>
        <Label x={264} y={246} anchor="middle" color={MUTED}>
          时间 t（100 步 × dt = 0.1）
        </Label>
        {[0, 5, 10].map((t) => (
          <Label key={t} x={xOf(t)} y={230} anchor="middle" color={MUTED}>
            {t}
          </Label>
        ))}

        <g clipPath="url(#pop-plot)">
          <polyline
            points={pathOf(exponential)}
            fill="none"
            stroke={mode === 'exponential' ? meta.accent : 'rgba(26,26,26,0.38)'}
            strokeWidth={mode === 'exponential' ? 2.6 : 1.4}
            strokeDasharray={mode === 'exponential' ? undefined : '5 4'}
          />
          <polyline
            points={pathOf(logistic)}
            fill="none"
            stroke={mode === 'logistic' ? meta.accent : 'rgba(26,26,26,0.38)'}
            strokeWidth={mode === 'logistic' ? 2.6 : 1.4}
            strokeDasharray={mode === 'logistic' ? undefined : '5 4'}
          />
        </g>

        <line x1={46} y1={yOf(capacity)} x2={480} y2={yOf(capacity)} stroke={meta.accent} strokeOpacity={0.55} strokeDasharray="6 4" />
        <Label x={486} y={yOf(capacity) - 5} anchor="end" color={meta.accent} size={11}>
          K
        </Label>
        <Label x={480} y={50} anchor="end" color={MUTED} size={11}>
          {mode === 'logistic' ? '逻辑斯谛：接近 K 时放缓' : '指数增长：无上限（现实不可持续）'}
        </Label>
        {overflow && (
          <Label x={480} y={66} anchor="end" color={MUTED} size={11}>
            指数曲线已超出纵轴量程
          </Label>
        )}
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'env-food-chain': FoodChain,
  'env-carbon-cycle': CarbonCycle,
  'env-population': Population,
}
