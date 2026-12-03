/**
 * 概率论与数理统计 · 动态科学模型
 * 所有图形由真实概率关系计算，无装饰性动画。
 */

import { useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { ModelComponent, ModelId, ModelProps } from '../types'
import { Choice, FIG_H, FIG_W, ModelFrame, Slider, Tick } from '../ui'
import {
  bayesPosterior,
  binomialPmf,
  clamp,
  fmt,
  linspace,
  normalCdf,
  normalPdf,
  scaleLinear,
  svgFunctionPath,
} from '../math'

const INK = '#1A1A1A'
const BLUE = '#002FA7'
const YELLOW = '#F2C200'
const RED = '#C93A26'
const MUTED = 'rgba(26,26,26,0.7)'

/** 把视口坐标换算成 SVG 内部坐标 */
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

/** 统一的指针拖动：按下后监听 window，抬起时解除 */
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

/* ------------------------------------------------------------------ */
/* M-19 条件概率：单位正方形面积 + 2×2 频数表                           */
/* ------------------------------------------------------------------ */

function ProbConditional({ meta, compact }: ModelProps) {
  const [pA, setPA] = useState(0.55)
  const [pBgivenA, setPBgivenA] = useState(0.7)
  const [pBgivenAc, setPBgivenAc] = useState(0.25)

  const reset = () => {
    setPA(0.55)
    setPBgivenA(0.7)
    setPBgivenAc(0.25)
  }

  const pAandB = pA * pBgivenA
  const pAcandB = (1 - pA) * pBgivenAc
  const pB = pAandB + pAcandB
  const pAgivenB = pB > 1e-9 ? pAandB / pB : NaN
  const pAgivenBc = 1 - pB > 1e-9 ? (pA * (1 - pBgivenA)) / (1 - pB) : NaN

  const x0 = 44
  const y0 = 34
  const size = 186
  const splitX = x0 + pA * size
  const heightA = pBgivenA * size
  const heightAc = pBgivenAc * size
  const rightX = x0 + size

  const onDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const point = svgPoint(svg, event.clientX, event.clientY)
    if (
      point.x < x0 - 40 ||
      point.x > rightX + 40 ||
      point.y < y0 - 24 ||
      point.y > y0 + size + 40
    ) {
      return
    }
    const update = (p: { x: number; y: number }) =>
      setPA(clamp((p.x - x0) / size, 0.02, 0.98))
    update(point)
    startDrag(svg, update)
  }

  const tableX = 300
  const tableY = 56
  const labelW = 46
  const colW = 64
  const rowH = 26

  const rows = [
    {
      name: 'A',
      hit: pAandB,
      miss: pA * (1 - pBgivenA),
    },
    {
      name: 'Aᶜ',
      hit: pAcandB,
      miss: (1 - pA) * (1 - pBgivenAc),
    },
  ]

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: 'P(A∩B)', value: fmt(pAandB, 3) },
        { label: 'P(B)', value: fmt(pB, 3) },
        { label: 'P(A|B)', value: fmt(pAgivenB, 3) },
        { label: 'P(A|Bᶜ)', value: fmt(pAgivenBc, 3) },
      ]}
      controls={
        <>
          <Slider
            label="P(B|A)"
            value={pBgivenA}
            min={0.02}
            max={0.98}
            step={0.01}
            onChange={setPBgivenA}
          />
          <Slider
            label="P(B|Aᶜ)"
            value={pBgivenAc}
            min={0.02}
            max={0.98}
            step={0.01}
            onChange={setPBgivenAc}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="条件概率的单位正方形面积表示"
        onPointerDown={onDrag}
      >
        <Tick x={x0 - 16} y={y0 - 9} anchor="start">
          Ω
        </Tick>

        <rect
          x={x0}
          y={y0}
          width={size}
          height={size}
          fill={YELLOW}
          fillOpacity={0.14}
          stroke={INK}
          strokeWidth={1}
        />
        <rect
          x={splitX}
          y={y0}
          width={rightX - splitX}
          height={size}
          fill={INK}
          fillOpacity={0.05}
        />
        <rect
          x={x0}
          y={y0 + size - heightA}
          width={Math.max(0, splitX - x0)}
          height={heightA}
          fill={BLUE}
          fillOpacity={0.3}
          stroke={BLUE}
          strokeWidth={0.8}
        />
        <rect
          x={splitX}
          y={y0 + size - heightAc}
          width={Math.max(0, rightX - splitX)}
          height={heightAc}
          fill={YELLOW}
          fillOpacity={0.75}
          stroke={INK}
          strokeWidth={0.8}
        />

        <line
          x1={splitX}
          y1={y0}
          x2={splitX}
          y2={y0 + size}
          stroke={BLUE}
          strokeWidth={1.6}
        />
        <circle
          cx={splitX}
          cy={y0}
          r={4}
          fill={BLUE}
          stroke="#FAF7EF"
          strokeWidth={1.5}
        />

        <Tick x={(x0 + splitX) / 2} y={y0 + 13} fill={MUTED}>
          A
        </Tick>
        <Tick x={(splitX + rightX) / 2} y={y0 + 13} fill={MUTED}>
          Aᶜ
        </Tick>
        {splitX - x0 > 44 && heightA > 22 && (
          <Tick x={(x0 + splitX) / 2} y={y0 + size - heightA / 2 + 3}>
            A∩B
          </Tick>
        )}
        {rightX - splitX > 44 && heightAc > 22 && (
          <Tick x={(splitX + rightX) / 2} y={y0 + size - heightAc / 2 + 3}>
            Aᶜ∩B
          </Tick>
        )}

        <Tick x={x0} y={y0 + size + 15} anchor="start">
          单位正方形面积 = 1；拖动竖线改变 P(A)，底部条带为 B
        </Tick>
        <Tick x={x0} y={y0 + size + 29} anchor="start">
          P(A|B) = {fmt(pAandB, 3)} / {fmt(pB, 3)} ={' '}
          {pB > 1e-9 ? fmt(pAgivenB, 3) : '—'}
        </Tick>

        <Tick x={tableX} y={tableY - 8} anchor="start">
          2×2 频数表（合计 = 1）
        </Tick>
        <rect
          x={tableX}
          y={tableY}
          width={labelW + colW * 2}
          height={rowH * 3}
          fill="none"
          stroke={INK}
          strokeWidth={1}
        />
        <line
          x1={tableX}
          y1={tableY + rowH}
          x2={tableX + labelW + colW * 2}
          y2={tableY + rowH}
          stroke={INK}
          strokeWidth={0.8}
        />
        <line
          x1={tableX}
          y1={tableY + rowH * 2}
          x2={tableX + labelW + colW * 2}
          y2={tableY + rowH * 2}
          stroke={INK}
          strokeWidth={0.8}
        />
        <line
          x1={tableX + labelW}
          y1={tableY}
          x2={tableX + labelW}
          y2={tableY + rowH * 3}
          stroke={INK}
          strokeWidth={0.8}
        />
        <line
          x1={tableX + labelW + colW}
          y1={tableY}
          x2={tableX + labelW + colW}
          y2={tableY + rowH * 3}
          stroke={INK}
          strokeWidth={0.8}
        />
        <Tick x={tableX + labelW + colW / 2} y={tableY + 17}>
          B
        </Tick>
        <Tick x={tableX + labelW + colW * 1.5} y={tableY + 17}>
          Bᶜ
        </Tick>
        {rows.map((row, index) => {
          const cy = tableY + rowH * (index + 1.5) + 3
          return (
            <g key={row.name}>
              <Tick x={tableX + labelW / 2} y={cy}>
                {row.name}
              </Tick>
              <Tick x={tableX + labelW + colW / 2} y={cy}>
                {fmt(row.hit, 3)}
              </Tick>
              <Tick x={tableX + labelW + colW * 1.5} y={cy}>
                {fmt(row.miss, 3)}
              </Tick>
            </g>
          )
        })}
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* M-20 贝叶斯公式：先验 → 证据 → 后验                                  */
/* ------------------------------------------------------------------ */

function ProbBayes({ meta, compact }: ModelProps) {
  const [prior, setPrior] = useState(0.02)
  const [sensitivity, setSensitivity] = useState(0.94)
  const [falsePositive, setFalsePositive] = useState(0.08)

  const reset = () => {
    setPrior(0.02)
    setSensitivity(0.94)
    setFalsePositive(0.08)
  }

  const evidence = sensitivity * prior + falsePositive * (1 - prior)
  const posterior = bayesPosterior(prior, sensitivity, falsePositive)
  const falseShare =
    evidence > 1e-9 ? (falsePositive * (1 - prior)) / evidence : NaN

  const left = 128
  const width = 300
  const barH = 26
  const rows = [
    { label: '先验 P(H)', y: 54 },
    { label: '证据 P(E)', y: 112 },
    { label: '后验 P(H|E)', y: 170 },
  ]
  const axisY = 208

  const truePositive = sensitivity * prior
  const falseAlarm = falsePositive * (1 - prior)

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: '后验 P(H|E)', value: fmt(posterior, 3) },
        { label: 'P(E)', value: fmt(evidence, 3) },
        { label: '假阳性占比', value: fmt(falseShare, 3) },
      ]}
      controls={
        <>
          <Slider
            label="先验 P(H)"
            value={prior}
            min={0.01}
            max={0.99}
            step={0.01}
            onChange={setPrior}
          />
          <Slider
            label="灵敏度 P(E|H)"
            value={sensitivity}
            min={0.05}
            max={0.99}
            step={0.01}
            onChange={setSensitivity}
          />
          <Slider
            label="假阳性 P(E|Hᶜ)"
            value={falsePositive}
            min={0.01}
            max={0.5}
            step={0.01}
            onChange={setFalsePositive}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        role="img"
        aria-label="贝叶斯先验与后验条形图"
      >
        <Tick x={left} y={20} anchor="start">
          先验 → 证据 → 后验（同一证据下归一化）
        </Tick>

        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <line
            key={t}
            x1={left + t * width}
            y1={34}
            x2={left + t * width}
            y2={axisY}
            stroke="rgba(26,26,26,0.1)"
          />
        ))}

        {rows.map((row) => (
          <Tick key={row.label} x={left - 8} y={row.y + 17} anchor="end">
            {row.label}
          </Tick>
        ))}

        <rect
          x={left}
          y={rows[0].y}
          width={Math.max(0, prior * width)}
          height={barH}
          fill={YELLOW}
          stroke={INK}
          strokeWidth={1}
        />
        <Tick x={left + prior * width + 6} y={rows[0].y + 17}>
          {fmt(prior, 3)}
        </Tick>

        <rect
          x={left}
          y={rows[1].y}
          width={Math.max(0, truePositive * width)}
          height={barH}
          fill={BLUE}
        />
        <rect
          x={left + truePositive * width}
          y={rows[1].y}
          width={Math.max(0, falseAlarm * width)}
          height={barH}
          fill={RED}
        />
        <rect
          x={left}
          y={rows[1].y}
          width={Math.max(0, evidence * width)}
          height={barH}
          fill="none"
          stroke={INK}
          strokeWidth={1}
        />
        <Tick x={left + evidence * width + 6} y={rows[1].y + 17}>
          {fmt(evidence, 3)}
        </Tick>

        <rect
          x={left}
          y={rows[2].y}
          width={Math.max(0, (Number.isFinite(posterior) ? posterior : 0) * width)}
          height={barH}
          fill={BLUE}
          stroke={INK}
          strokeWidth={1}
        />
        <Tick x={left + posterior * width + 6} y={rows[2].y + 17} fill={BLUE}>
          {fmt(posterior, 3)}
        </Tick>

        <line
          x1={left}
          y1={axisY}
          x2={left + width}
          y2={axisY}
          stroke={INK}
          strokeWidth={1}
        />
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line
              x1={left + t * width}
              y1={axisY}
              x2={left + t * width}
              y2={axisY + 4}
              stroke={INK}
            />
            <Tick x={left + t * width} y={axisY + 14}>
              {fmt(t, 1)}
            </Tick>
          </g>
        ))}

        <Tick x={left} y={238} anchor="start">
          P(H|E) = {fmt(sensitivity, 2)}×{fmt(prior, 2)} / {fmt(evidence, 3)} ={' '}
          {fmt(posterior, 3)}
        </Tick>
        <Tick x={left} y={252} anchor="start" fill={RED}>
          蓝：真实命中　红：假阳性（P(E) 中混入的部分）
        </Tick>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* M-21 二项分布：真实 PMF 柱形 + 区间累加                              */
/* ------------------------------------------------------------------ */

function ProbBinomial({ meta, compact }: ModelProps) {
  const [n, setN] = useState(12)
  const [p, setP] = useState(0.35)
  const [range, setRange] = useState<{ a: number; b: number } | null>({
    a: 3,
    b: 6,
  })

  const reset = () => {
    setN(12)
    setP(0.35)
    setRange({ a: 3, b: 6 })
  }

  const left = 40
  const right = 500
  const top = 32
  const bottom = 210

  const pmf = Array.from({ length: n + 1 }, (_, k) => binomialPmf(k, n, p))
  const maxP = Math.max(...pmf)
  const xScale = scaleLinear([-0.6, n + 0.6], [left, right])
  const yScale = scaleLinear([0, maxP * 1.2], [bottom, top])
  const barW = ((right - left) / (n + 1)) * 0.68

  const low = range ? Math.min(range.a, range.b) : null
  const high = range ? Math.max(range.a, range.b) : null
  const lowShown = low === null ? null : clamp(low, 0, n)
  const highShown = high === null ? null : clamp(high, 0, n)

  let bandSum = 0
  if (lowShown !== null && highShown !== null) {
    for (let k = lowShown; k <= highShown; k += 1) {
      const value = binomialPmf(k, n, p)
      if (Number.isFinite(value)) bandSum += value
    }
  }

  const mean = n * p
  const variance = n * p * (1 - p)
  const tickStep = Math.max(1, Math.ceil(n / 9))

  const onBarDrag = (event: ReactPointerEvent<SVGRectElement>) => {
    const svg = event.currentTarget.ownerSVGElement
    if (!svg) return
    const pick = (point: { x: number; y: number }) =>
      clamp(
        Math.round(((point.x - left) / (right - left)) * (n + 1.2) - 0.6),
        0,
        n,
      )
    const start = pick(svgPoint(svg, event.clientX, event.clientY))
    setRange({ a: start, b: start })
    startDrag(svg, (point) => {
      const k = pick(point)
      setRange((current) => ({ a: current ? current.a : k, b: k }))
    })
  }

  const xTicks: number[] = []
  for (let k = 0; k <= n; k += tickStep) xTicks.push(k)
  if (xTicks[xTicks.length - 1] !== n) xTicks.push(n)

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        { label: '均值 np', value: fmt(mean, 2) },
        { label: '方差 np(1−p)', value: fmt(variance, 2) },
        {
          label:
            lowShown !== null && highShown !== null
              ? `ΣP(${lowShown}≤k≤${highShown})`
              : 'ΣP(区间)',
          value:
            lowShown !== null && highShown !== null ? fmt(bandSum, 3) : '—',
        },
      ]}
      controls={
        <>
          <Slider
            label="试验次数 n"
            value={n}
            min={1}
            max={30}
            step={1}
            onChange={(value) => setN(Math.round(value))}
          />
          <Slider
            label="成功概率 p"
            value={p}
            min={0.05}
            max={0.95}
            step={0.01}
            onChange={setP}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="二项分布概率质量函数柱形图"
      >
        <Tick x={left} y={22} anchor="start">
          P(X = k) = C(n,k) pᵏ(1−p)ⁿ⁻ᵏ
        </Tick>
        <Tick x={right} y={22} anchor="end">
          σ² = {fmt(variance, 2)}
        </Tick>

        <line
          x1={left}
          y1={bottom}
          x2={right}
          y2={bottom}
          stroke={INK}
          strokeWidth={1}
        />

        {lowShown !== null && highShown !== null && (
          <rect
            x={xScale(lowShown - 0.5)}
            y={top}
            width={Math.max(0, xScale(highShown + 0.5) - xScale(lowShown - 0.5))}
            height={bottom - top}
            fill={YELLOW}
            fillOpacity={0.16}
          />
        )}

        {pmf.map((value, k) => {
          const selected =
            lowShown !== null && highShown !== null && k >= lowShown && k <= highShown
          const height = bottom - yScale(value)
          return (
            <rect
              key={k}
              x={xScale(k) - barW / 2}
              y={yScale(value)}
              width={barW}
              height={Math.max(0, height)}
              fill={selected ? YELLOW : INK}
              fillOpacity={selected ? 0.95 : 0.28}
              stroke={selected ? INK : 'none'}
              strokeWidth={0.8}
            />
          )
        })}

        <line
          x1={xScale(mean)}
          y1={top}
          x2={xScale(mean)}
          y2={bottom}
          stroke={BLUE}
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
        <Tick x={xScale(mean) + 4} y={top + 9} anchor="start" fill={BLUE}>
          μ = np = {fmt(mean, 2)}
        </Tick>

        {xTicks.map((k) => (
          <g key={k}>
            <line
              x1={xScale(k)}
              y1={bottom}
              x2={xScale(k)}
              y2={bottom + 4}
              stroke={INK}
            />
            <Tick x={xScale(k)} y={bottom + 14}>
              {k}
            </Tick>
          </g>
        ))}

        <rect
          x={left}
          y={top}
          width={right - left}
          height={bottom - top}
          fill="transparent"
          style={{ cursor: 'crosshair' }}
          onPointerDown={onBarDrag}
        />
        <Tick x={left} y={bottom + 28} anchor="start">
          在图上拖动以选择 k 区间
        </Tick>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* M-22 正态分布：密度曲线 + 可拖动区间                                  */
/* ------------------------------------------------------------------ */

type NormalPreset = 'k1' | 'k2' | 'k3' | 'custom'

const PRESET_OPTIONS: Array<{ value: NormalPreset; label: string }> = [
  { value: 'k1', label: '±1σ' },
  { value: 'k2', label: '±2σ' },
  { value: 'k3', label: '±3σ' },
]

function ProbNormal({ meta, compact }: ModelProps) {
  const [mu, setMu] = useState(0)
  const [sigma, setSigma] = useState(1)
  const [zLo, setZLo] = useState(-1)
  const [zHi, setZHi] = useState(1)

  const reset = () => {
    setMu(0)
    setSigma(1)
    setZLo(-1)
    setZHi(1)
  }

  const lo = mu + zLo * sigma
  const hi = mu + zHi * sigma
  const probability = clamp(
    normalCdf(hi, mu, sigma) - normalCdf(lo, mu, sigma),
    0,
    1,
  )

  let preset: NormalPreset = 'custom'
  if (Math.abs(zLo + 1) < 1e-9 && Math.abs(zHi - 1) < 1e-9) preset = 'k1'
  else if (Math.abs(zLo + 2) < 1e-9 && Math.abs(zHi - 2) < 1e-9) preset = 'k2'
  else if (Math.abs(zLo + 3) < 1e-9 && Math.abs(zHi - 3) < 1e-9) preset = 'k3'

  const left = 40
  const right = 500
  const top = 32
  const bottom = 208

  const xMin = mu - 4 * sigma
  const xMax = mu + 4 * sigma
  const peak = normalPdf(mu, mu, sigma)
  const xScale = scaleLinear([xMin, xMax], [left, right])
  const yScale = scaleLinear([0, peak * 1.18], [bottom, top])

  const curve = svgFunctionPath(
    (x) => normalPdf(x, mu, sigma),
    xMin,
    xMax,
    xScale,
    yScale,
    200,
  )

  let shade = `M${xScale(lo).toFixed(2)},${bottom}`
  for (const x of linspace(lo, hi, 80)) {
    shade += `L${xScale(x).toFixed(2)},${yScale(normalPdf(x, mu, sigma)).toFixed(2)}`
  }
  shade += `L${xScale(hi).toFixed(2)},${bottom}Z`

  const axisTicks = [-3, -2, -1, 0, 1, 2, 3].map((k) => mu + k * sigma)

  const onDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const point = svgPoint(svg, event.clientX, event.clientY)
    if (
      point.x < left - 10 ||
      point.x > right + 10 ||
      point.y < top - 10 ||
      point.y > bottom + 20
    ) {
      return
    }
    const useLo =
      Math.abs(point.x - xScale(lo)) <= Math.abs(point.x - xScale(hi))
    const update = (p: { x: number; y: number }) => {
      const z = clamp(((p.x - left) / (right - left)) * 8 - 4, -4, 4)
      if (useLo) setZLo(clamp(z, -4, zHi - 0.05))
      else setZHi(clamp(z, zLo + 0.05, 4))
    }
    update(point)
    startDrag(svg, update)
  }

  const handleChange = (value: NormalPreset) => {
    if (value === 'k1') {
      setZLo(-1)
      setZHi(1)
    } else if (value === 'k2') {
      setZLo(-2)
      setZHi(2)
    } else if (value === 'k3') {
      setZLo(-3)
      setZHi(3)
    }
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      readouts={[
        {
          label: `P(${fmt(lo, 2)} < X < ${fmt(hi, 2)})`,
          value: fmt(probability, 3),
        },
        { label: 'μ', value: fmt(mu, 2) },
        { label: 'σ', value: fmt(sigma, 2) },
        { label: '区间宽度', value: fmt(hi - lo, 2) },
      ]}
      controls={
        <>
          <Slider
            label="均值 μ"
            value={mu}
            min={-3}
            max={3}
            step={0.1}
            onChange={setMu}
          />
          <Slider
            label="标准差 σ"
            value={sigma}
            min={0.3}
            max={2.5}
            step={0.01}
            onChange={setSigma}
          />
          <Choice
            label="区间"
            value={preset}
            options={PRESET_OPTIONS}
            onChange={handleChange}
          />
        </>
      }
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="正态分布密度曲线与区间面积"
        onPointerDown={onDrag}
      >
        <Tick x={left} y={20} anchor="start">
          f(x) = 1/(σ√2π)·e^(−(x−μ)²/(2σ²))
        </Tick>
        <Tick x={right} y={20} anchor="end" fill={BLUE}>
          P = {fmt(probability, 3)}
        </Tick>

        {axisTicks.map((value) => (
          <g key={value}>
            <line
              x1={xScale(value)}
              y1={top}
              x2={xScale(value)}
              y2={bottom}
              stroke="rgba(26,26,26,0.08)"
            />
            <line
              x1={xScale(value)}
              y1={bottom}
              x2={xScale(value)}
              y2={bottom + 4}
              stroke={INK}
            />
            <Tick x={xScale(value)} y={bottom + 14}>
              {fmt(value, 1)}
            </Tick>
          </g>
        ))}

        <path d={shade} fill={BLUE} fillOpacity={0.22} stroke="none" />
        <path
          d={curve}
          fill="none"
          stroke={INK}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />

        <line
          x1={xScale(mu)}
          y1={top}
          x2={xScale(mu)}
          y2={bottom}
          stroke={INK}
          strokeWidth={1}
          strokeDasharray="4 3"
        />
        <Tick x={xScale(mu) + 4} y={bottom - 6} anchor="start" fill={MUTED}>
          μ
        </Tick>

        {[lo, hi].map((x) => (
          <g key={x}>
            <line
              x1={xScale(x)}
              y1={bottom}
              x2={xScale(x)}
              y2={yScale(normalPdf(x, mu, sigma))}
              stroke={BLUE}
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <circle
              cx={xScale(x)}
              cy={yScale(normalPdf(x, mu, sigma))}
              r={4.5}
              fill="#FAF7EF"
              stroke={BLUE}
              strokeWidth={1.6}
            />
          </g>
        ))}

        <line
          x1={left}
          y1={bottom}
          x2={right}
          y2={bottom}
          stroke={INK}
          strokeWidth={1}
        />
        <Tick x={left} y={bottom + 28} anchor="start">
          拖动两个端点调整区间面积
        </Tick>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------------------ */
/* M-23 最小二乘拟合：可拖动散点 + 实时回归                              */
/* ------------------------------------------------------------------ */

interface DataPoint {
  x: number
  y: number
}

const DEFAULT_POINTS: DataPoint[] = [
  { x: 1.0, y: 2.1 },
  { x: 2.7, y: 3.5 },
  { x: 4.4, y: 4.0 },
  { x: 6.3, y: 6.6 },
  { x: 8.1, y: 7.5 },
]

function ProbLeastSquares({ meta, compact }: ModelProps) {
  const [points, setPoints] = useState<DataPoint[]>(
    DEFAULT_POINTS.map((point) => ({ ...point })),
  )

  const reset = () =>
    setPoints(DEFAULT_POINTS.map((point) => ({ ...point })))

  const left = 44
  const right = 486
  const top = 28
  const bottom = 208

  const xScale = scaleLinear([0, 10], [left, right])
  const yScale = scaleLinear([0, 10], [bottom, top])

  const count = points.length
  const meanX = points.reduce((sum, point) => sum + point.x, 0) / count
  const meanY = points.reduce((sum, point) => sum + point.y, 0) / count
  const sxx = points.reduce((sum, point) => sum + (point.x - meanX) ** 2, 0)
  const syy = points.reduce((sum, point) => sum + (point.y - meanY) ** 2, 0)
  const sxy = points.reduce(
    (sum, point) => sum + (point.x - meanX) * (point.y - meanY),
    0,
  )
  const slope = sxx > 1e-9 ? sxy / sxx : NaN
  const intercept = Number.isFinite(slope) ? meanY - slope * meanX : NaN
  const fitted = Number.isFinite(slope) && Number.isFinite(intercept)
  const ssr = fitted
    ? points.reduce(
        (sum, point) =>
          sum + (point.y - (slope * point.x + intercept)) ** 2,
        0,
      )
    : NaN
  const r2 = fitted && syy > 1e-9 ? 1 - ssr / syy : NaN

  const clipId = `${meta.id}-ls-clip`

  const onDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const svg = event.currentTarget
    const point = svgPoint(svg, event.clientX, event.clientY)
    let index = 0
    let best = Number.POSITIVE_INFINITY
    points.forEach((item, itemIndex) => {
      const distance =
        (xScale(item.x) - point.x) ** 2 + (yScale(item.y) - point.y) ** 2
      if (distance < best) {
        best = distance
        index = itemIndex
      }
    })
    if (best > 1600) return
    const update = (p: { x: number; y: number }) => {
      const dataX = clamp(((p.x - left) / (right - left)) * 10, 0, 10)
      const dataY = clamp(((bottom - p.y) / (bottom - top)) * 10, 0, 10)
      setPoints((current) =>
        current.map((item, itemIndex) =>
          itemIndex === index ? { x: dataX, y: dataY } : item,
        ),
      )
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
        { label: '斜率 β₁', value: fmt(slope, 3) },
        { label: '截距 β₀', value: fmt(intercept, 3) },
        { label: 'R²', value: fmt(r2, 3) },
        { label: '残差平方和', value: fmt(ssr, 2) },
      ]}
    >
      <svg
        viewBox={`0 0 ${FIG_W} ${FIG_H}`}
        style={{ display: 'block', width: '100%', height: 'auto' }}
        className="touch-none select-none"
        role="img"
        aria-label="最小二乘散点拟合与残差"
        onPointerDown={onDrag}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={left} y={top} width={right - left} height={bottom - top} />
          </clipPath>
        </defs>

        <Tick x={left} y={18} anchor="start">
          y = β₁x + β₀（最小化 Σe²）
        </Tick>
        <Tick x={right} y={18} anchor="end" fill={BLUE}>
          Σe² = {fmt(ssr, 2)}
        </Tick>

        {[0, 2, 4, 6, 8, 10].map((value) => (
          <g key={value}>
            <line
              x1={xScale(value)}
              y1={top}
              x2={xScale(value)}
              y2={bottom}
              stroke="rgba(26,26,26,0.08)"
            />
            <line
              x1={left}
              y1={yScale(value)}
              x2={right}
              y2={yScale(value)}
              stroke="rgba(26,26,26,0.08)"
            />
            <Tick x={xScale(value)} y={bottom + 14}>
              {value}
            </Tick>
            <Tick x={left - 6} y={yScale(value) + 3} anchor="end">
              {value}
            </Tick>
          </g>
        ))}

        <line
          x1={left}
          y1={bottom}
          x2={right}
          y2={bottom}
          stroke={INK}
          strokeWidth={1}
        />
        <line
          x1={left}
          y1={top}
          x2={left}
          y2={bottom}
          stroke={INK}
          strokeWidth={1}
        />

        <g clipPath={`url(#${clipId})`}>
          {fitted &&
            points.map((point, index) => (
              <line
                key={`residual-${index}`}
                x1={xScale(point.x)}
                y1={yScale(point.y)}
                x2={xScale(point.x)}
                y2={yScale(slope * point.x + intercept)}
                stroke={RED}
                strokeWidth={1.2}
              />
            ))}
          {fitted && (
            <line
              x1={xScale(0)}
              y1={yScale(intercept)}
              x2={xScale(10)}
              y2={yScale(slope * 10 + intercept)}
              stroke={BLUE}
              strokeWidth={1.8}
            />
          )}
        </g>

        {points.map((point, index) => (
          <circle
            key={`point-${index}`}
            cx={xScale(point.x)}
            cy={yScale(point.y)}
            r={4.5}
            fill="#FAF7EF"
            stroke={INK}
            strokeWidth={1.6}
          />
        ))}

        {!fitted && (
          <Tick x={(left + right) / 2} y={(top + bottom) / 2} fill={RED}>
            x 值过于集中：无唯一拟合直线
          </Tick>
        )}
        <Tick x={left} y={bottom + 28} anchor="start">
          拖动任意散点，拟合直线与残差实时更新
        </Tick>
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'prob-conditional': ProbConditional,
  'prob-bayes': ProbBayes,
  'prob-binomial': ProbBinomial,
  'prob-normal': ProbNormal,
  'prob-least-squares': ProbLeastSquares,
}
