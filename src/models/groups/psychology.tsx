/**
 * 心理学与教育学动态模型（M-58 ~ M-61）
 * 只做理论示意，不预测任何个人表现；图形全部为纯 SVG。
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
const WARN = '#C93A26'
const AMBER = '#B07C00'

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

/* ---------------------------------------------------------------- M-58 */
function Forgetting({ meta }: ModelProps) {
  const [days, setDays] = useState(7)
  const [stability, setStability] = useState(5)
  const reset = () => {
    setDays(7)
    setStability(5)
  }

  const xOf = (t: number) => 44 + (t / 30) * 440
  const yOf = (r: number) => 214 - (r / 100) * 176
  const retention = (t: number, s: number) => 100 * Math.exp(-t / s)

  const base: string[] = []
  for (let t = 0; t <= 30 + 1e-9; t += 0.5) {
    base.push(`${xOf(t).toFixed(1)},${yOf(retention(t, stability)).toFixed(1)}`)
  }

  const review: string[] = []
  for (let seg = 0; seg < 30; seg += 6) {
    const end = Math.min(30, seg + 6)
    for (let t = seg; t <= end + 1e-9; t += 0.5) {
      review.push(
        `${xOf(t).toFixed(1)},${yOf(retention(t - seg, stability * 1.3)).toFixed(1)}`,
      )
    }
  }

  const now = retention(days, stability)
  const afterReview = retention(days % 6, stability * 1.3)

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <>
          <Slider
            label="学习后天数"
            value={days}
            min={0}
            max={30}
            step={1}
            unit="天"
            onChange={setDays}
          />
          <Slider
            label="稳定度 S"
            value={stability}
            min={1}
            max={15}
            step={0.5}
            onChange={setStability}
          />
        </>
      }
      readouts={[
        { label: '当前保持率', value: `${now.toFixed(0)}%` },
        { label: '最近复习后', value: `${afterReview.toFixed(0)}%` },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="遗忘曲线与间隔复习示意">
        {[25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={44} y1={yOf(v)} x2={484} y2={yOf(v)} stroke={GRID} />
            <Label x={38} y={yOf(v) + 4} anchor="end" color={MUTED}>
              {v}
            </Label>
          </g>
        ))}
        <line x1={44} y1={214} x2={484} y2={214} stroke={INK} />
        <line x1={44} y1={34} x2={44} y2={214} stroke={INK} />
        <Label x={44} y={28} color={MUTED}>
          保持率 %
        </Label>
        <Label x={264} y={240} anchor="middle" color={MUTED}>
          学习后天数 t
        </Label>
        {[0, 6, 12, 18, 24, 30].map((t) => (
          <Label key={t} x={xOf(t)} y={230} anchor="middle" color={MUTED}>
            {t}
          </Label>
        ))}
        <polyline
          points={review.join(' ')}
          fill="none"
          stroke={meta.accent}
          strokeOpacity={0.38}
          strokeWidth={1.6}
          strokeDasharray="5 3"
        />
        <polyline points={base.join(' ')} fill="none" stroke={meta.accent} strokeWidth={2.6} />
        <line
          x1={xOf(days)}
          y1={yOf(now)}
          x2={xOf(days)}
          y2={214}
          stroke={meta.accent}
          strokeOpacity={0.45}
          strokeDasharray="3 3"
        />
        <circle cx={xOf(days)} cy={yOf(now)} r={4.5} fill={meta.accent} />
        <Label
          x={days > 20 ? xOf(days) - 8 : xOf(days) + 8}
          y={yOf(now) - 8}
          anchor={days > 20 ? 'end' : 'start'}
          color={meta.accent}
          bold
        >
          无复习 {now.toFixed(0)}%
        </Label>
        <Label x={484} y={yOf(retention(30, stability)) - 10} anchor="end" color={MUTED}>
          不复习
        </Label>
        <Label x={484} y={54} anchor="end" color={meta.accent}>
          间隔复习（每 6 天重学）
        </Label>
        <Label x={44} y={248} color={MUTED} size={11}>
          曲线只表达「先快后慢」的群体趋势，非个人预测
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-59 */
function WorkingMemory({ meta }: ModelProps) {
  const [load, setLoad] = useState(6)
  const reset = () => {
    setLoad(6)
  }
  const status = load <= 5 ? '舒适' : load <= 7 ? '临界' : '溢出风险'
  const tone = load <= 5 ? meta.accent : load <= 7 ? AMBER : WARN
  const segW = 43.8

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <Slider
          label="同时处理的信息量"
          value={load}
          min={1}
          max={10}
          step={1}
          unit=" 组块"
          onChange={setLoad}
        />
      }
      readouts={[
        { label: '负荷', value: `${load} 组块` },
        { label: '状态', value: status },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="工作记忆多成分结构示意图">
        <defs>
          <marker
            id="wm-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
          </marker>
        </defs>
        <rect x={30} y={24} width={460} height={178} fill={PAPER} stroke="rgba(26,26,26,0.28)" />
        <Label x={42} y={40} color={MUTED}>
          注意资源在多子系统间分配
        </Label>

        <rect x={170} y={52} width={180} height={44} fill={meta.accent} fillOpacity={0.12} stroke={meta.accent} strokeWidth={1.6} />
        <Label x={260} y={72} anchor="middle" bold size={12}>
          中央执行
        </Label>
        <Label x={260} y={88} anchor="middle" color={MUTED}>
          分配注意 · 控制加工
        </Label>

        {[
          { x: 50, name: '语音环路', note: '言语 / 声音' },
          { x: 195, name: '情景缓冲', note: '跨模态整合' },
          { x: 340, name: '视空间画板', note: '图像 / 空间' },
        ].map((box) => (
          <g key={box.name}>
            <line x1={260} y1={96} x2={box.x + 65} y2={120} stroke={INK} strokeOpacity={0.55} markerEnd="url(#wm-arrow)" />
            <rect x={box.x} y={120} width={130} height={46} fill={PAPER} stroke="rgba(26,26,26,0.45)" />
            <Label x={box.x + 65} y={140} anchor="middle" size={12}>
              {box.name}
            </Label>
            <Label x={box.x + 65} y={156} anchor="middle" color={MUTED} size={11}>
              {box.note}
            </Label>
          </g>
        ))}

        <Label x={44} y={210} color={MUTED}>
          即时负荷
        </Label>
        <Label x={482} y={210} anchor="end" color={tone} bold>
          {status}
        </Label>
        {Array.from({ length: 10 }, (_, index) => (
          <rect
            key={index}
            x={44 + index * segW}
            y={216}
            width={segW - 3}
            height={12}
            fill={index < load ? tone : 'rgba(26,26,26,0.10)'}
          />
        ))}
        <line x1={44 + 5 * segW} y1={212} x2={44 + 5 * segW} y2={236} stroke={WARN} strokeDasharray="3 3" />
        <Label x={44 + 5 * segW} y={246} anchor="middle" color={MUTED} size={11}>
          常见上限 ≈ 5
        </Label>
        <Label x={44} y={256} color={MUTED} size={11}>
          容量估计有争议：7±2（Miller）与约 4 个组块（Cowan）
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-60 */
type ConditionPhase = 'before' | 'pairing' | 'conditioned' | 'extinction'

const CONDITION_STRENGTH: Record<ConditionPhase, number> = {
  before: 0,
  pairing: 0.45,
  conditioned: 0.9,
  extinction: 0.12,
}

const CONDITION_LABEL: Record<ConditionPhase, string> = {
  before: '配对前',
  pairing: '配对中',
  conditioned: '条件反应',
  extinction: '消退',
}

const CONDITION_TEXT: Record<ConditionPhase, string> = {
  before: '配对前：铃声是中性刺激，单独出现不引发唾液分泌。',
  pairing: '配对中：铃声与食物反复同时出现，联结逐步建立。',
  conditioned: '条件反应：单独铃声即可引发唾液分泌。',
  extinction: '消退：只给铃声不再给食物，条件反应逐渐减弱。',
}

function Conditioning({ meta }: ModelProps) {
  const [phase, setPhase] = useState<ConditionPhase>('pairing')
  const reset = () => {
    setPhase('pairing')
  }
  const strength = CONDITION_STRENGTH[phase]
  const responseOn = strength > 0.3

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <Choice
          label="实验阶段"
          value={phase}
          options={[
            { value: 'before', label: '配对前' },
            { value: 'pairing', label: '配对中' },
            { value: 'conditioned', label: '条件反应' },
            { value: 'extinction', label: '消退' },
          ]}
          onChange={setPhase}
        />
      }
      readouts={[
        { label: '阶段', value: CONDITION_LABEL[phase] },
        { label: '反应强度', value: `${Math.round(strength * 100)}%` },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="经典条件反射流程与反应强度">
        <defs>
          <marker id="cond-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
          </marker>
          <marker id="cond-arrow-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={meta.accent} />
          </marker>
        </defs>

        <Label x={60} y={22} color={MUTED}>
          条件反应强度
        </Label>
        <Label x={460} y={22} anchor="end" color={meta.accent} bold>
          {Math.round(strength * 100)}%
        </Label>
        <rect x={60} y={28} width={400} height={10} fill="none" stroke="rgba(26,26,26,0.35)" />
        <rect x={60} y={28} width={400 * strength} height={10} fill={meta.accent} />

        <rect x={60} y={72} width={120} height={56} fill={PAPER} stroke={INK} strokeOpacity={0.6} />
        <Label x={120} y={96} anchor="middle" bold size={12}>
          CS 铃声
        </Label>
        <Label x={120} y={114} anchor="middle" color={MUTED}>
          中性刺激
        </Label>

        <g opacity={responseOn ? 1 : 0.4}>
          <rect x={340} y={72} width={120} height={56} fill={PAPER} stroke={INK} strokeOpacity={0.6} />
          <Label x={400} y={96} anchor="middle" bold size={12}>
            US 食物
          </Label>
          <Label x={400} y={114} anchor="middle" color={MUTED}>
            无条件刺激
          </Label>
        </g>

        <rect
          x={200}
          y={152}
          width={120}
          height={54}
          fill={responseOn ? meta.accent : PAPER}
          fillOpacity={responseOn ? 0.14 : 1}
          stroke={responseOn ? meta.accent : 'rgba(26,26,26,0.35)'}
          strokeDasharray={responseOn ? undefined : '4 3'}
        />
        <Label x={260} y={176} anchor="middle" bold size={12}>
          CR 唾液
        </Label>
        <Label x={260} y={194} anchor="middle" color={MUTED}>
          {responseOn ? '条件反应出现' : '尚未出现'}
        </Label>

        {phase === 'pairing' && (
          <>
            <line x1={180} y1={100} x2={340} y2={100} stroke={INK} strokeWidth={2} markerEnd="url(#cond-arrow)" />
            <line x1={400} y1={128} x2={320} y2={152} stroke={INK} strokeWidth={2} markerEnd="url(#cond-arrow)" />
            <Label x={260} y={92} anchor="middle" color={MUTED}>
              反复配对
            </Label>
          </>
        )}
        {phase === 'conditioned' && (
          <line x1={120} y1={128} x2={200} y2={170} stroke={meta.accent} strokeWidth={2.4} markerEnd="url(#cond-arrow-accent)" />
        )}
        {phase === 'extinction' && (
          <line x1={120} y1={128} x2={200} y2={170} stroke={INK} strokeOpacity={0.3} strokeWidth={1.6} strokeDasharray="5 4" markerEnd="url(#cond-arrow)" />
        )}
        {phase === 'before' && (
          <Label x={260} y={130} anchor="middle" color={MUTED}>
            无联结
          </Label>
        )}

        <Label x={60} y={236} color={MUTED} size={11}>
          {CONDITION_TEXT[phase]}
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-61 */
const BLOOM = [
  { id: 'remember', name: '记忆', verb: '识别 / 回忆', task: '说出光合作用的原料与产物' },
  { id: 'understand', name: '理解', verb: '解释 / 举例', task: '用自己的话解释光合作用' },
  { id: 'apply', name: '应用', verb: '运用 / 执行', task: '用光合作用解释植物生长' },
  { id: 'analyze', name: '分析', verb: '比较 / 区分', task: '比较光反应与暗反应的异同' },
  { id: 'evaluate', name: '评价', verb: '判断 / 批判', task: '评价该实验设计是否合理' },
  { id: 'create', name: '创造', verb: '设计 / 建构', task: '设计提高作物产量的方案' },
] as const

type BloomLevel = (typeof BLOOM)[number]['id']

function Bloom({ meta }: ModelProps) {
  const [level, setLevel] = useState<BloomLevel>('apply')
  const reset = () => {
    setLevel('apply')
  }
  const index = BLOOM.findIndex((item) => item.id === level)
  const current = BLOOM[index]

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <Choice
          label="目标层级"
          value={level}
          options={BLOOM.map((item) => ({ value: item.id, label: item.name }))}
          onChange={setLevel}
        />
      }
      readouts={[
        { label: '层级', value: `第 ${index + 1} 层 · ${current.name}` },
        { label: '目标动词', value: current.verb },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="布鲁姆认知目标六层阶梯">
        <Label x={44} y={24} color={MUTED}>
          修订版认知目标分类
        </Label>
        <Label x={44} y={46} color={meta.accent} bold size={13}>
          第 {index + 1} 层 · {current.name}
        </Label>
        <Label x={44} y={66} color={MUTED}>
          动词：{current.verb}
        </Label>
        <Label x={44} y={86} color={MUTED}>
          任务：{current.task}
        </Label>
        <Label x={44} y={108} color={MUTED} size={11}>
          由低阶到高阶排列，层级并非严格线性
        </Label>

        {BLOOM.map((item, i) => {
          const active = item.id === level
          return (
            <g key={item.id}>
              <rect
                x={44 + i * 74}
                y={214 - (i + 1) * 27}
                width={68}
                height={27}
                fill={active ? meta.accent : PAPER}
                stroke={active ? meta.accent : 'rgba(26,26,26,0.40)'}
                strokeWidth={active ? 1.8 : 1}
              />
              <Label
                x={44 + i * 74 + 34}
                y={214 - (i + 1) * 27 + 18}
                anchor="middle"
                color={active ? PAPER : INK}
                size={12}
                bold={active}
              >
                {item.name}
              </Label>
            </g>
          )
        })}
        <line x1={44} y1={214} x2={488} y2={214} stroke={INK} />
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'psy-forgetting': Forgetting,
  'psy-working-memory': WorkingMemory,
  'psy-conditioning': Conditioning,
  'edu-bloom': Bloom,
}
