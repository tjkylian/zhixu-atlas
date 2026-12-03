/**
 * 管理学与会计学动态模型（M-48 ~ M-51）
 * 全部数值由会计恒等式、分录与成本公式直接计算，纯 SVG。
 */

import { useState } from 'react'
import type { ReactNode } from 'react'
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

function group(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function moneyCompact(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return Math.abs(value) >= 10000 ? `${fmt(value / 10000, 1)}万` : fmt(value, 0)
}

/* ---------------------------------------------------------------- M-48 */
function AccIdentity({ meta, compact }: ModelProps) {
  const [assets, setAssets] = useState(600)
  const [liabilities, setLiabilities] = useState(250)
  const [equity, setEquity] = useState(350)
  const diff = assets - (liabilities + equity)
  const rightTotal = liabilities + equity
  const maxTotal = Math.max(1000, assets, rightTotal)
  const unit = 150 / maxTotal
  const baseY = 214
  const leftX = 132
  const rightX = 300
  const barWidth = 92

  const balance = () => setEquity(clamp(assets - liabilities, 0, 1000))
  const reset = () => {
    setAssets(600)
    setLiabilities(250)
    setEquity(350)
  }
  const assetHeight = assets * unit
  const liabilityHeight = liabilities * unit
  const equityHeight = equity * unit
  const status = Math.abs(diff) < 0.5 ? '平衡' : '不平衡'

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Slider label="资产 A" value={assets} min={0} max={1000} step={10} onChange={setAssets} />
          <Slider label="负债 L" value={liabilities} min={0} max={800} step={10} onChange={setLiabilities} />
          <Slider label="所有者权益 E" value={equity} min={0} max={1000} step={10} onChange={setEquity} />
          <button
            type="button"
            onClick={balance}
            className="min-h-[34px] border-2 border-ink px-3 text-[13px] font-medium text-ink hover:bg-yellow"
          >
            平衡（E = A − L）
          </button>
        </>
      }
      readouts={[
        { label: '资产 A', value: group(assets) },
        { label: '负债 + 权益', value: group(rightTotal) },
        { label: '差额', value: group(diff) },
        { label: '状态', value: status },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <Label x={W / 2} y={38} anchor="middle" size={12} bold>
          资产 A = 负债 L + 所有者权益 E
        </Label>
        <line x1={70} y1={baseY} x2={W - 60} y2={baseY} stroke={INK} strokeWidth={1.2} />
        {!compact &&
          [0, 500, 1000].map((value) => (
            <g key={`scale-${value}`}>
              <line x1={70} y1={baseY - value * unit} x2={W - 60} y2={baseY - value * unit} stroke="rgba(26,26,26,0.12)" strokeWidth={1} />
              <Label x={66} y={baseY - value * unit + 3} anchor="end" size={9} color={MUTED}>
                {fmt(value, 0)}
              </Label>
            </g>
          ))}

        <rect x={leftX} y={baseY - assetHeight} width={barWidth} height={assetHeight} fill={meta.accent} opacity={0.86} />
        <rect x={rightX} y={baseY - liabilityHeight} width={barWidth} height={liabilityHeight} fill={BLUE} opacity={0.82} />
        <rect x={rightX} y={baseY - liabilityHeight - equityHeight} width={barWidth} height={equityHeight} fill={YELLOW} opacity={0.9} stroke={INK} strokeWidth={0.8} />
        <line x1={leftX} y1={baseY - assetHeight} x2={rightX + barWidth} y2={baseY - assetHeight} stroke={RED} strokeWidth={1} strokeDasharray="4 3" />

        <Label x={leftX + barWidth / 2} y={baseY - assetHeight - 7} anchor="middle" bold size={10}>
          A = {group(assets)}
        </Label>
        <Label x={rightX + barWidth / 2} y={baseY - liabilityHeight - equityHeight - 7} anchor="middle" bold size={10}>
          L + E = {group(rightTotal)}
        </Label>
        <Label x={leftX + barWidth / 2} y={baseY + 16} anchor="middle" size={10}>
          资产
        </Label>
        <Label x={rightX + barWidth / 2} y={baseY + 16} anchor="middle" size={10}>
          负债 + 所有者权益
        </Label>
        <Label x={leftX + barWidth / 2} y={baseY - assetHeight / 2 + 4} anchor="middle" color={PAPER} size={10}>
          资产
        </Label>
        <Label x={rightX + barWidth / 2} y={baseY - liabilityHeight / 2 + 4} anchor="middle" color={PAPER} size={9.5}>
          负债 {group(liabilities)}
        </Label>
        <Label x={rightX + barWidth / 2} y={baseY - liabilityHeight - equityHeight / 2 + 3} anchor="middle" color={INK} size={9.5}>
          权益 {group(equity)}
        </Label>
        <Label x={W / 2} y={H - 12} anchor="middle" color={Math.abs(diff) < 0.5 ? BLUE : RED} size={11}>
          差额 = A − (L + E) = {group(diff)}
          {Math.abs(diff) < 0.5 ? ' · 恒等式成立' : ' · 调整任一项使等式恢复'}
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-49 */
function TAccount({
  x,
  y,
  width,
  title,
  side,
  amount,
  accent,
}: {
  x: number
  y: number
  width: number
  title: string
  side: 'debit' | 'credit'
  amount: number
  accent: string
}) {
  const height = 88
  const center = x + width / 2
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={PAPER} stroke={INK} strokeWidth={1.3} />
      {side === 'debit' ? (
        <rect x={x + 2} y={y + 30} width={width / 2 - 4} height={height - 38} fill={accent} opacity={0.1} />
      ) : (
        <rect x={center + 2} y={y + 30} width={width / 2 - 4} height={height - 38} fill={accent} opacity={0.1} />
      )}
      <text x={center} y={y + 19} textAnchor="middle" fontFamily={MONO} fontSize={12.5} fontWeight={600} fill={INK}>
        {title}
      </text>
      <line x1={x + 8} y1={y + 29} x2={x + width - 8} y2={y + 29} stroke={INK} strokeWidth={1} />
      <line x1={center} y1={y + 29} x2={center} y2={y + height - 6} stroke={INK} strokeWidth={0.8} />
      <Label x={x + width / 4} y={y + 45} anchor="middle" color={MUTED} size={10}>
        借
      </Label>
      <Label x={x + (3 * width) / 4} y={y + 45} anchor="middle" color={MUTED} size={10}>
        贷
      </Label>
      <Label
        x={side === 'debit' ? x + width / 4 : x + (3 * width) / 4}
        y={y + 68}
        anchor="middle"
        bold
        size={11}
      >
        {group(amount)}
      </Label>
    </g>
  )
}

type BusinessKey = 'purchase' | 'collect' | 'invest'

const BUSINESS = {
  purchase: { label: '赊购存货', debit: '存货', credit: '应付账款', amount: 20000, note: '资产↑，负债↑' },
  collect: { label: '收回应收账款', debit: '银行存款', credit: '应收账款', amount: 15000, note: '资产内部一增一减' },
  invest: { label: '所有者投入', debit: '银行存款', credit: '实收资本', amount: 50000, note: '资产↑，所有者权益↑' },
} as const

const BUSINESS_OPTIONS: Array<{ value: BusinessKey; label: string }> = [
  { value: 'purchase', label: '赊购存货' },
  { value: 'collect', label: '收回应收账款' },
  { value: 'invest', label: '所有者投入' },
]

function AccDoubleEntry({ meta, compact }: ModelProps) {
  const [kind, setKind] = useState<BusinessKey>('purchase')
  const [amount, setAmount] = useState<number>(BUSINESS.purchase.amount)
  const business = BUSINESS[kind]
  const debitTotal = amount
  const creditTotal = amount
  const balanced = Math.abs(debitTotal - creditTotal) < 0.5
  const choose = (value: BusinessKey) => {
    setKind(value)
    setAmount(BUSINESS[value].amount)
  }
  const reset = () => {
    setKind('purchase')
    setAmount(BUSINESS.purchase.amount)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Choice label="业务" value={kind} options={BUSINESS_OPTIONS} onChange={choose} />
          <Slider label="金额" value={amount} min={1000} max={60000} step={1000} unit=" 元" onChange={setAmount} />
        </>
      }
      readouts={[
        { label: '借方合计', value: group(debitTotal) },
        { label: '贷方合计', value: group(creditTotal) },
        { label: '平衡校验', value: balanced ? '✓ 相等' : '✗ 不等' },
        { label: '业务影响', value: business.note },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <Label x={W / 2} y={32} anchor="middle" size={11} bold>
          {business.label}：借贷金额必须相等
        </Label>
        <TAccount
          x={45}
          y={46}
          width={190}
          title={`${business.debit}（借）`}
          side="debit"
          amount={amount}
          accent={meta.accent}
        />
        <TAccount
          x={285}
          y={46}
          width={190}
          title={`${business.credit}（贷）`}
          side="credit"
          amount={amount}
          accent={meta.accent}
        />
        <line x1={45} y1={154} x2={W - 45} y2={154} stroke="rgba(26,26,26,0.25)" strokeWidth={1} />
        <Label x={45} y={176} size={11}>
          借：{business.debit}
        </Label>
        <Label x={W - 45} y={176} anchor="end" size={11}>
          {group(amount)}
        </Label>
        <Label x={45} y={196} size={11}>
          贷：{business.credit}
        </Label>
        <Label x={W - 45} y={196} anchor="end" size={11}>
          {group(amount)}
        </Label>
        <line x1={45} y1={208} x2={W - 45} y2={208} stroke={INK} strokeWidth={1} />
        <Label x={45} y={228} size={11} bold>
          合计
        </Label>
        <Label x={W - 45} y={228} anchor="end" size={11} bold color={balanced ? BLUE : RED}>
          借 {group(debitTotal)} = 贷 {group(creditTotal)}
          {balanced ? ' ✓' : ' ✗'}
        </Label>
        {!compact && (
          <Label x={W / 2} y={246} anchor="middle" color={MUTED} size={10}>
            记账规则：资产增加记借方；负债与所有者权益增加记贷方
          </Label>
        )}
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-50 */
function AccCvp({ meta, compact }: ModelProps) {
  const [price, setPrice] = useState(50)
  const [unitCost, setUnitCost] = useState(30)
  const [fixed, setFixed] = useState(20000)
  const [qty, setQty] = useState(1200)
  const qMax = 2000
  const contribution = price - unitCost
  const qStar = contribution > 0 ? fixed / contribution : NaN
  const profit = contribution * qty - fixed
  const yMax = Math.max(price * qMax, fixed + unitCost * qMax, 1)
  const sx = scaleLinear([0, qMax], [PAD, W - PAD])
  const sy = scaleLinear([0, yMax * 1.06], [H - PAD, PAD])
  const revenue = (value: number) => price * value
  const cost = (value: number) => fixed + unitCost * value

  const region = (from: number, to: number) => {
    const quantities = linspace(from, to, 24)
    const forward = quantities
      .map((value) => `L${sx(value).toFixed(2)},${sy(revenue(value)).toFixed(2)}`)
      .join('')
    const backward = quantities
      .slice()
      .reverse()
      .map((value) => `L${sx(value).toFixed(2)},${sy(cost(value)).toFixed(2)}`)
      .join('')
    return `M${sx(from).toFixed(2)},${sy(revenue(from)).toFixed(2)}${forward}${backward}Z`
  }

  const status =
    contribution <= 0 ? '无法盈亏平衡' : profit > 0.5 ? '盈利' : profit < -0.5 ? '亏损' : '盈亏平衡'
  const reset = () => {
    setPrice(50)
    setUnitCost(30)
    setFixed(20000)
    setQty(1200)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Slider label="单价 P" value={price} min={10} max={100} step={1} unit=" 元" onChange={setPrice} />
          <Slider label="单位变动成本 V" value={unitCost} min={5} max={80} step={1} unit=" 元" onChange={setUnitCost} />
          <Slider label="固定成本 F" value={fixed} min={5000} max={50000} step={1000} unit=" 元" onChange={setFixed} />
          <Slider label="销量 Q" value={qty} min={100} max={2000} step={50} unit=" 件" onChange={setQty} />
        </>
      }
      readouts={[
        { label: '单位边际贡献', value: `${fmt(contribution, 0)} 元` },
        { label: '盈亏平衡量 Q*', value: contribution > 0 ? `${fmt(qStar, 0)} 件` : '—' },
        { label: '当前利润', value: `${group(profit)} 元` },
        { label: '状态', value: status },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <PlotGrid />
        {contribution > 0 && Number.isFinite(qStar) && (
          <>
            {qStar > 0 && qStar < qMax && (
              <path d={region(0, qStar)} fill={RED} opacity={0.1} />
            )}
            {qStar > 0 && qStar < qMax && (
              <path d={region(qStar, qMax)} fill={meta.accent} opacity={0.12} />
            )}
          </>
        )}
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke={INK} strokeWidth={1} />
        <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke={INK} strokeWidth={1} />
        {[0, 500, 1000, 1500, 2000].map((value) => (
          <g key={`q-${value}`}>
            <line x1={sx(value)} y1={H - PAD} x2={sx(value)} y2={H - PAD + 3} stroke={INK} />
            <Tick x={sx(value)} y={H - PAD + 14}>
              {fmt(value, 0)}
            </Tick>
          </g>
        ))}
        <Tick x={W - PAD} y={PAD - 7} anchor="end">
          销量 Q
        </Tick>
        <Tick x={PAD + 4} y={PAD - 7}>
          金额
        </Tick>
        <path d={svgFunctionPath(revenue, 0, qMax, sx, sy, 20)} fill="none" stroke={meta.accent} strokeWidth={2} />
        <path d={svgFunctionPath(cost, 0, qMax, sx, sy, 20)} fill="none" stroke={BLUE} strokeWidth={1.8} />
        {[0, yMax / 2, yMax].map((value) => (
          <g key={`v-${value}`}>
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
        {contribution > 0 && Number.isFinite(qStar) && qStar > 0 && qStar < qMax && (
          <>
            <line x1={sx(qStar)} y1={H - PAD} x2={sx(qStar)} y2={sy(revenue(qStar))} stroke={INK} strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={sx(qStar)} cy={sy(revenue(qStar))} r={4.5} fill={YELLOW} stroke={INK} strokeWidth={1.2} />
            <Label
              x={qStar > 1800 ? sx(qStar) - 6 : sx(qStar) + 6}
              y={sy(revenue(qStar)) - 7}
              anchor={qStar > 1800 ? 'end' : 'start'}
              bold
              size={10}
            >
              Q* = {fmt(qStar, 0)}
            </Label>
          </>
        )}
        <line x1={sx(qty)} y1={H - PAD} x2={sx(qty)} y2={sy(Math.max(revenue(qty), cost(qty)))} stroke={MUTED} strokeWidth={1} strokeDasharray="2 3" />
        <circle cx={sx(qty)} cy={sy(revenue(qty))} r={3.6} fill={meta.accent} stroke={PAPER} strokeWidth={1} />
        <circle cx={sx(qty)} cy={sy(cost(qty))} r={3.6} fill={BLUE} stroke={PAPER} strokeWidth={1} />
        <Label
          x={qty > 1700 ? sx(qty) - 6 : sx(qty) + 6}
          y={H - PAD - 6}
          anchor={qty > 1700 ? 'end' : 'start'}
          color={MUTED}
          size={10}
        >
          Q = {fmt(qty, 0)}
        </Label>
        {!compact && (
          <>
            <Label x={PAD + 80} y={PAD + 15} color={meta.accent} size={10}>
              收入 R = P·Q
            </Label>
            <Label x={PAD + 80} y={PAD + 29} color={BLUE} size={10}>
              总成本 C = F + V·Q
            </Label>
          </>
        )}
        {contribution <= 0 && (
          <Label x={W / 2} y={PAD + 58} anchor="middle" color={RED} size={11} bold>
            P ≤ V：边际贡献 ≤ 0，无法盈亏平衡
          </Label>
        )}
        <Label x={W - PAD - 4} y={H - PAD - 26} anchor="end" color={status === '盈利' ? meta.accent : RED} size={11}>
          {status}：利润 = {group(profit)} 元
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-51 */
type PdcaStage = 'plan' | 'do' | 'check' | 'act'

interface StageInfo {
  id: PdcaStage
  name: string
  en: string
  task: string
  output: string
}

const PDCA: StageInfo[] = [
  { id: 'plan', name: '计划 Plan', en: 'P', task: '设定目标·分析现状', output: '计划与指标' },
  { id: 'do', name: '执行 Do', en: 'D', task: '执行方案·记录数据', output: '执行记录' },
  { id: 'check', name: '检查 Check', en: 'C', task: '对比结果·找出偏差', output: '检查报告' },
  { id: 'act', name: '处理 Act', en: 'A', task: '固化经验·修正标准', output: '新标准/新问题' },
]

const PDCA_POS: Record<PdcaStage, { x: number; y: number }> = {
  plan: { x: 52, y: 46 },
  do: { x: 336, y: 46 },
  check: { x: 336, y: 162 },
  act: { x: 52, y: 162 },
}

function MgmtPdca({ meta, compact }: ModelProps) {
  const [stage, setStage] = useState<PdcaStage>('plan')
  const current = PDCA.find((item) => item.id === stage) ?? PDCA[0]
  const reset = () => setStage('plan')

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <Choice
          label="阶段"
          value={stage}
          options={PDCA.map((item) => ({ value: item.id, label: `${item.en} · ${item.name.split(' ')[0]}` }))}
          onChange={setStage}
        />
      }
      readouts={[
        { label: '当前阶段', value: current.name },
        { label: '关键任务', value: current.task },
        { label: '阶段输出', value: current.output },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <defs>
          <marker id="pdca-arrow" markerWidth="9" markerHeight="9" refX="6.5" refY="3.2" orient="auto">
            <path d="M0,0 L7,3.2 L0,6.4 Z" fill={INK} />
          </marker>
        </defs>
        {!compact && (
          <rect x={38} y={32} width={444} height={198} rx={18} fill="none" stroke={INK} strokeOpacity={0.2} strokeDasharray="6 5" />
        )}
        <line x1={188} y1={73} x2={330} y2={73} stroke={INK} strokeWidth={1.4} markerEnd="url(#pdca-arrow)" />
        <line x1={402} y1={100} x2={402} y2={158} stroke={INK} strokeWidth={1.4} markerEnd="url(#pdca-arrow)" />
        <line x1={332} y1={188} x2={190} y2={188} stroke={INK} strokeWidth={1.4} markerEnd="url(#pdca-arrow)" />
        <line x1={118} y1={158} x2={118} y2={100} stroke={INK} strokeWidth={1.4} markerEnd="url(#pdca-arrow)" />

        {PDCA.map((item, index) => {
          const position = PDCA_POS[item.id]
          const active = item.id === stage
          return (
            <g
              key={item.id}
              onClick={() => setStage(item.id)}
              style={{ cursor: 'pointer' }}
              role="button"
              aria-label={item.name}
            >
              <rect
                x={position.x}
                y={position.y}
                width={132}
                height={52}
                fill={active ? meta.accent : PAPER}
                fillOpacity={active ? 0.16 : 1}
                stroke={active ? meta.accent : INK}
                strokeWidth={active ? 2.2 : 1.2}
              />
              <Label x={position.x + 8} y={position.y + 14} color={MUTED} size={9.5}>
                0{index + 1}
              </Label>
              <Label x={position.x + 66} y={position.y + 27} anchor="middle" bold size={13} color={active ? meta.accent : INK}>
                {item.name}
              </Label>
              <Label x={position.x + 66} y={position.y + 42} anchor="middle" color={MUTED} size={9.5}>
                {item.en}
              </Label>
            </g>
          )
        })}

        <Label x={260} y={92} anchor="middle" bold size={14} color={meta.accent}>
          {current.name}
        </Label>
        <Label x={260} y={112} anchor="middle" color={MUTED} size={10}>
          任务
        </Label>
        <Label x={260} y={126} anchor="middle" size={10.5}>
          {current.task}
        </Label>
        <Label x={260} y={150} anchor="middle" color={MUTED} size={10}>
          输出
        </Label>
        <Label x={260} y={164} anchor="middle" size={10.5}>
          {current.output}
        </Label>
        <Label x={260} y={182} anchor="middle" color={MUTED} size={9.5}>
          → 下一轮改进
        </Label>
        <Label x={W / 2} y={H - 12} anchor="middle" color={BLUE} size={10.5}>
          循环闭环：每轮把有效做法固化，再进入下一轮
        </Label>
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'acc-identity': AccIdentity,
  'acc-double-entry': AccDoubleEntry,
  'acc-cvp': AccCvp,
  'mgmt-pdca': MgmtPdca,
}
