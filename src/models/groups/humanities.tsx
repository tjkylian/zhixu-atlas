/**
 * 人文社科动态模型（M-62 ~ M-68）
 * --------------------------------
 * 法学、逻辑学、历史学与中国文学的结构示意。
 * 只呈现可检验的构成要素、形式规则与信息范围；
 * 不给出个案法律意见，不把形式有效等同于事实为真，
 * 不把历史解释当作唯一史实，也不宣称文学的唯一正确解读。
 * 纯 SVG，无动画库。
 */

import { useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { Choice, FIG_H, FIG_W, ModelFrame, Slider } from '../ui'
import { clamp } from '../math'
import type { ModelComponent, ModelId, ModelProps } from '../types'

const W = FIG_W
const H = FIG_H
const INK = '#1A1A1A'
const PAPER = '#FAF7EF'
const BLUE = '#002FA7'
const RED = '#C93A26'
const MUTED = 'rgba(26,26,26,0.62)'
const HAIR = 'rgba(26,26,26,0.22)'
const MONO = "'JetBrains Mono', ui-monospace, monospace"

function SvgText({
  x,
  y,
  children,
  size = 12,
  fill = INK,
  anchor = 'start',
  weight = 400,
}: {
  x: number
  y: number
  children: ReactNode
  size?: number
  fill?: string
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
}) {
  return (
    <text
      x={x}
      y={y}
      fontFamily={MONO}
      fontSize={size}
      fill={fill}
      textAnchor={anchor}
      fontWeight={weight}
    >
      {children}
    </text>
  )
}

function wrapText(text: string, perLine: number): string[] {
  const lines: string[] = []
  for (let index = 0; index < text.length; index += perLine) {
    lines.push(text.slice(index, index + perLine))
  }
  return lines.length > 0 ? lines : ['']
}

function Lines({
  x,
  y,
  text,
  perLine,
  size = 11,
  fill = MUTED,
  step = 14,
  max = 3,
}: {
  x: number
  y: number
  text: string
  perLine: number
  size?: number
  fill?: string
  step?: number
  max?: number
}) {
  return (
    <g>
      {wrapText(text, perLine)
        .slice(0, max)
        .map((line, index) => (
          <SvgText key={`${line}-${index}`} x={x} y={y + index * step} size={size} fill={fill}>
            {line}
          </SvgText>
        ))}
    </g>
  )
}

/* ------------------------------------------------------- M-62 法律关系 */
type LegalCase = 'sale' | 'tort' | 'permit'
type LegalElem = 'subject' | 'content' | 'object'

interface LegalElementText {
  label: string
  meaning: string
  missing: string
}

interface LegalCaseData {
  name: string
  subject: LegalElementText
  content: LegalElementText
  object: LegalElementText
}

const LEGAL: Record<LegalCase, LegalCaseData> = {
  sale: {
    name: '买卖合同',
    subject: {
      label: '买方 / 卖方',
      meaning: '合同当事人，享有权利并承担义务，须具备相应民事主体资格。',
      missing: '没有当事人，合同无从订立，法律关系无承担者。',
    },
    content: {
      label: '交付 / 付款',
      meaning: '一方请求交付标的物的权利，对应另一方交付与付款的义务。',
      missing: '缺少权利义务，关系只剩事实联系，不构成法律关系。',
    },
    object: {
      label: '标的物',
      meaning: '权利义务指向的对象，如货物、价款或权利，须合法、确定、可能。',
      missing: '标的不明或不能，权利义务失去指向，合同难以成立。',
    },
  },
  tort: {
    name: '侵权',
    subject: {
      label: '受害人 / 加害人',
      meaning: '侵权关系的双方；加害人须有责任能力，受害人享有救济请求权。',
      missing: '没有具体当事人，救济主张失去对象。',
    },
    content: {
      label: '赔偿请求 / 不侵害义务',
      meaning: '受害人请求停止侵害、赔偿损失的权利；加害人负有不侵害他人权益的义务。',
      missing: '缺少请求权与义务，损害无法通过法律关系救济。',
    },
    object: {
      label: '人身、财产权益',
      meaning: '受法律保护的权益，如健康权、所有权、名誉权等。',
      missing: '没有受保护的权益，即无侵权客体。',
    },
  },
  permit: {
    name: '行政许可',
    subject: {
      label: '申请人 / 行政机关',
      meaning: '申请人依法提出申请，行政机关在法定权限内审查并作出决定。',
      missing: '无申请人与职权机关，许可关系不成立。',
    },
    content: {
      label: '取得许可 / 依法审查',
      meaning: '申请人符合条件的权利；行政机关依法定程序审查、颁证或说明理由的职责。',
      missing: '缺少权利与职责，许可失去内容。',
    },
    object: {
      label: '被许可的特定活动',
      meaning: '许可指向的特定行为或资格，如经营、施工、执业等。',
      missing: '许可事项不明，无法确定许可范围。',
    },
  },
}

const LEGAL_ELEM_LABEL: Record<LegalElem, string> = {
  subject: '主体',
  content: '内容（权利 / 义务）',
  object: '客体',
}

function LegalNode({
  cx,
  cy,
  title,
  sub,
  active,
  accent,
  onSelect,
}: {
  cx: number
  cy: number
  title: string
  sub: string
  active: boolean
  accent: string
  onSelect: () => void
}) {
  const width = 118
  const height = 50
  return (
    <g
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onSelect()
      }}
      style={{ cursor: 'pointer' }}
    >
      <rect
        x={cx - width / 2}
        y={cy - height / 2}
        width={width}
        height={height}
        fill={active ? accent : PAPER}
        stroke={active ? accent : 'rgba(26,26,26,0.45)'}
        strokeWidth={active ? 1.8 : 1.2}
      />
      <SvgText x={cx} y={cy - 4} anchor="middle" size={13} weight={600} fill={active ? PAPER : INK}>
        {title}
      </SvgText>
      <SvgText x={cx} y={cy + 15} anchor="middle" size={11} fill={active ? PAPER : MUTED}>
        {sub}
      </SvgText>
    </g>
  )
}

function LegalRelation({ meta, compact }: ModelProps) {
  const [caseId, setCaseId] = useState<LegalCase>('sale')
  const [focus, setFocus] = useState<LegalElem>('subject')
  const reset = () => {
    setCaseId('sale')
    setFocus('subject')
  }
  const data = LEGAL[caseId]
  const current = data[focus]

  const nodes: Array<{ key: LegalElem; cx: number; cy: number; title: string; sub: string }> = [
    { key: 'subject', cx: 86, cy: 134, title: '主体', sub: data.subject.label },
    { key: 'content', cx: 246, cy: 60, title: '内容', sub: '权利 · 义务' },
    { key: 'object', cx: 246, cy: 208, title: '客体', sub: data.object.label },
  ]

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      compact={compact}
      controls={
        <Choice
          label="示例（抽象示意）"
          value={caseId}
          options={[
            { value: 'sale', label: '买卖合同' },
            { value: 'tort', label: '侵权' },
            { value: 'permit', label: '行政许可' },
          ]}
          onChange={setCaseId}
        />
      }
      readouts={[
        { label: '示例', value: data.name },
        { label: '高亮', value: LEGAL_ELEM_LABEL[focus] },
        { label: '构成', value: '主体 · 内容 · 客体' },
        { label: '成立', value: '三要素齐备' },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <line x1={86} y1={134} x2={246} y2={60} stroke={HAIR} strokeWidth={1.2} />
        <line x1={86} y1={134} x2={246} y2={208} stroke={HAIR} strokeWidth={1.2} />
        <line x1={246} y1={82} x2={246} y2={186} stroke={HAIR} strokeWidth={1.2} />
        {nodes.map((node) => (
          <LegalNode
            key={node.key}
            cx={node.cx}
            cy={node.cy}
            title={node.title}
            sub={node.sub}
            active={focus === node.key}
            accent={meta.accent}
            onSelect={() => setFocus(node.key)}
          />
        ))}
        <SvgText x={166} y={86} anchor="middle" size={11} fill={MUTED}>
          享有 / 承担
        </SvgText>
        <SvgText x={256} y={146} size={11} fill={MUTED}>
          指向
        </SvgText>
        <rect x={324} y={26} width={172} height={208} fill={PAPER} stroke={HAIR} />
        <SvgText x={338} y={46} size={12} weight={600} fill={meta.accent}>
          要素：{LEGAL_ELEM_LABEL[focus]}
        </SvgText>
        <SvgText x={338} y={70} size={11} fill={BLUE}>
          含义
        </SvgText>
        <Lines
          x={338}
          y={86}
          text={current.meaning}
          perLine={14}
          max={compact ? 2 : 3}
          step={14}
          size={11}
        />
        <SvgText x={338} y={154} size={11} fill={RED}>
          缺失后果
        </SvgText>
        <Lines
          x={338}
          y={170}
          text={current.missing}
          perLine={14}
          max={compact ? 2 : 3}
          step={14}
          size={11}
        />
        <SvgText x={338} y={224} size={11} fill={MUTED}>
          仅示意构成要素，不评价具体案件。
        </SvgText>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------- M-63 三段论 */
type SyllForm = 'barbara' | 'affirm' | 'deny'
type PremiseTruth = 'true' | 'false'

interface SyllData {
  name: string
  valid: boolean
  major: string
  minor: string
  conclusion: string
  diagram: 'sets' | 'arrow'
  comment: string
}

const SYLL: Record<SyllForm, SyllData> = {
  barbara: {
    name: 'Barbara',
    valid: true,
    major: '所有 M 是 P',
    minor: 'S 是 M',
    conclusion: '∴ S 是 P',
    diagram: 'sets',
    comment: '形式有效：前提全真时结论必真。',
  },
  affirm: {
    name: '肯定后件',
    valid: false,
    major: '若 P 则 Q',
    minor: 'Q 成立',
    conclusion: '∴ P 成立',
    diagram: 'arrow',
    comment: '形式无效：Q 真不能反推 P 真。',
  },
  deny: {
    name: '否定前件',
    valid: false,
    major: '若 P 则 Q',
    minor: 'P 不成立',
    conclusion: '∴ Q 不成立',
    diagram: 'arrow',
    comment: '形式无效：¬P 不能推出 ¬Q。',
  },
}

type Tone = 'true' | 'false' | 'decided' | 'unknown'

function StmtCard({
  x,
  y,
  label,
  text,
  tone,
  accent,
}: {
  x: number
  y: number
  label: string
  text: string
  tone: Tone
  accent: string
}) {
  const width = 212
  const height = 50
  const background = tone === 'decided' ? accent : tone === 'false' ? '#FBE1DA' : PAPER
  const stroke =
    tone === 'decided'
      ? accent
      : tone === 'false'
        ? RED
        : tone === 'true'
          ? accent
          : 'rgba(26,26,26,0.42)'
  const textColor = tone === 'decided' ? PAPER : INK
  const badge = tone === 'decided' ? '必真' : tone === 'false' ? '假' : tone === 'true' ? '真' : '不定'
  const badgeColor = tone === 'decided' ? PAPER : tone === 'false' ? RED : accent

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={background}
        stroke={stroke}
        strokeWidth={1.2}
        strokeDasharray={tone === 'unknown' ? '4 3' : undefined}
      />
      <SvgText x={x + 12} y={y + 17} size={11} fill={tone === 'decided' ? PAPER : MUTED}>
        {label}
      </SvgText>
      <SvgText x={x + 12} y={y + 38} size={12.5} weight={600} fill={textColor}>
        {text}
      </SvgText>
      <SvgText x={x + width - 10} y={y + 17} anchor="end" size={11} fill={badgeColor}>
        {badge}
      </SvgText>
    </g>
  )
}

function Syllogism({ meta, compact }: ModelProps) {
  const [form, setForm] = useState<SyllForm>('barbara')
  const [truth, setTruth] = useState<PremiseTruth>('true')
  const reset = () => {
    setForm('barbara')
    setTruth('true')
  }
  const data = SYLL[form]
  const allTrue = truth === 'true'
  const decided = data.valid && allTrue
  const conclusionStatus = decided ? '必真' : '不确定'

  const cards: Array<{ key: string; label: string; text: string; tone: Tone }> = [
    {
      key: 'major',
      label: '大前提',
      text: data.major,
      tone: allTrue ? 'true' : 'false',
    },
    {
      key: 'minor',
      label: '小前提',
      text: data.minor,
      tone: 'true',
    },
    {
      key: 'conclusion',
      label: '结论',
      text: data.conclusion,
      tone: decided ? 'decided' : 'unknown',
    },
  ]

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      compact={compact}
      controls={
        <>
          <Choice
            label="三段论形式"
            value={form}
            options={[
              { value: 'barbara', label: 'Barbara' },
              { value: 'affirm', label: '肯定后件' },
              { value: 'deny', label: '否定前件' },
            ]}
            onChange={setForm}
          />
          <Choice
            label="前提赋值（假 = 大前提假）"
            value={truth}
            options={[
              { value: 'true', label: '真' },
              { value: 'false', label: '假' },
            ]}
            onChange={setTruth}
          />
        </>
      }
      readouts={[
        { label: '形式', value: data.name },
        { label: '形式有效性', value: data.valid ? '有效' : '无效' },
        { label: '前提', value: allTrue ? '全真' : '大前提假' },
        { label: '结论', value: conclusionStatus },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        {cards.map((card, index) => (
          <StmtCard
            key={card.key}
            x={24}
            y={44 + index * 60}
            label={card.label}
            text={card.text}
            tone={card.tone}
            accent={meta.accent}
          />
        ))}

        {data.diagram === 'sets' ? (
          <g>
            <circle cx={398} cy={110} r={74} fill="none" stroke={INK} strokeWidth={1.2} />
            <circle cx={386} cy={118} r={46} fill="none" stroke={BLUE} strokeWidth={1.2} />
            <circle
              cx={378}
              cy={124}
              r={22}
              fill={meta.accent}
              fillOpacity={0.26}
              stroke={meta.accent}
              strokeWidth={1.4}
            />
            <SvgText x={462} y={44} size={11.5} fill={MUTED}>
              P
            </SvgText>
            <SvgText x={386} y={64} anchor="middle" size={11.5} fill={BLUE}>
              M
            </SvgText>
            <SvgText x={378} y={128} anchor="middle" size={11.5} weight={600} fill={meta.accent}>
              S
            </SvgText>
            <SvgText x={398} y={184} anchor="middle" size={11} fill={MUTED}>
              S ⊂ M ⊂ P
            </SvgText>
          </g>
        ) : (
          <g>
            <line x1={372} y1={100} x2={410} y2={100} stroke={INK} strokeWidth={1.4} />
            <polygon points="406,95 416,100 406,105" fill={INK} />
            <SvgText x={391} y={86} anchor="middle" size={11} fill={MUTED}>
              若 P 则 Q
            </SvgText>
            <circle
              cx={330}
              cy={100}
              r={42}
              fill={form === 'deny' ? '#FBE1DA' : PAPER}
              stroke={form === 'deny' ? RED : INK}
              strokeDasharray={form === 'affirm' ? '4 3' : undefined}
              strokeWidth={1.2}
            />
            <circle
              cx={452}
              cy={100}
              r={42}
              fill={form === 'affirm' ? meta.accent : PAPER}
              fillOpacity={form === 'affirm' ? 0.26 : 1}
              stroke={form === 'affirm' ? meta.accent : 'rgba(26,26,26,0.45)'}
              strokeDasharray={form === 'deny' ? '4 3' : undefined}
              strokeWidth={1.2}
            />
            <SvgText x={330} y={104} anchor="middle" size={13} weight={600} fill={INK}>
              P
            </SvgText>
            <SvgText x={452} y={104} anchor="middle" size={13} weight={600} fill={INK}>
              Q
            </SvgText>
            {form === 'deny' && (
              <g stroke={RED} strokeWidth={1.2}>
                <line x1={306} y1={76} x2={354} y2={124} />
                <line x1={354} y1={76} x2={306} y2={124} />
              </g>
            )}
            <SvgText x={form === 'affirm' ? 330 : 452} y={150} anchor="middle" size={11} fill={RED}>
              真值未知
            </SvgText>
            <SvgText x={form === 'affirm' ? 452 : 330} y={52} anchor="middle" size={11} fill={meta.accent}>
              已知
            </SvgText>
          </g>
        )}

        <SvgText x={252} y={206} size={11} fill={INK}>
          {data.comment}
        </SvgText>
        {!compact && (
          <SvgText x={252} y={226} size={11.5} weight={600} fill={BLUE}>
            形式有效 ≠ 前提事实为真
          </SvgText>
        )}
        {!allTrue && (
          <SvgText x={252} y={244} size={11} fill={RED}>
            大前提不真 → 结论真假不定
          </SvgText>
        )}
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------- M-64 真值表 */
type ConnKey = 'not' | 'and' | 'or' | 'imp' | 'iff'

interface ConnInfo {
  symbol: string
  arity: 1 | 2
  rule: string
  apply: (p: boolean, q: boolean) => boolean
}

const CONNS: Record<ConnKey, ConnInfo> = {
  not: { symbol: '¬P', arity: 1, rule: '一元否定：真值相反。', apply: (p) => !p },
  and: { symbol: 'P ∧ Q', arity: 2, rule: '两支都为真时才为真。', apply: (p, q) => p && q },
  or: { symbol: 'P ∨ Q', arity: 2, rule: '至少一支为真即为真（相容或）。', apply: (p, q) => p || q },
  imp: { symbol: 'P → Q', arity: 2, rule: '仅当前件真、后件假时为假。', apply: (p, q) => !p || q },
  iff: { symbol: 'P ↔ Q', arity: 2, rule: '同真同假时才为真。', apply: (p, q) => p === q },
}

function TruthTable({ meta, compact }: ModelProps) {
  const [connKey, setConnKey] = useState<ConnKey>('imp')
  const [p, setP] = useState(true)
  const [q, setQ] = useState(false)
  const reset = () => {
    setConnKey('imp')
    setP(true)
    setQ(false)
  }
  const conn = CONNS[connKey]
  const rows = Array.from({ length: 2 ** conn.arity }, (_, index) => {
    const rowP = conn.arity === 1 ? index === 0 : index < 2
    const rowQ = conn.arity === 2 ? index % 2 === 0 : false
    return { p: rowP, q: rowQ, value: conn.apply(rowP, rowQ) }
  })
  const activeIndex = rows.findIndex(
    (row) => row.p === p && (conn.arity === 1 || row.q === q),
  )
  const value = conn.apply(p, q)
  const rowTop = conn.arity === 1 ? 108 : 76
  const tableBottom = rowTop + rows.length * 36
  const colP = conn.arity === 1 ? 150 : 90
  const colQ = 165
  const colE = conn.arity === 1 ? 310 : 272

  const readouts: Array<{ label: string; value: string }> = [
    { label: '命题', value: conn.symbol },
    { label: 'P', value: p ? '真' : '假' },
  ]
  if (conn.arity === 2) readouts.push({ label: 'Q', value: q ? '真' : '假' })
  readouts.push({ label: '整式', value: value ? '真' : '假' })

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      compact={compact}
      controls={
        <>
          <Choice
            label="复合命题"
            value={connKey}
            options={[
              { value: 'not', label: '¬P' },
              { value: 'and', label: 'P∧Q' },
              { value: 'or', label: 'P∨Q' },
              { value: 'imp', label: 'P→Q' },
              { value: 'iff', label: 'P↔Q' },
            ]}
            onChange={setConnKey}
          />
          {conn.arity === 2 && (
            <>
              <Choice
                label="P 赋值"
                value={p ? 'true' : 'false'}
                options={[
                  { value: 'true', label: '真' },
                  { value: 'false', label: '假' },
                ]}
                onChange={(next) => setP(next === 'true')}
              />
              <Choice
                label="Q 赋值"
                value={q ? 'true' : 'false'}
                options={[
                  { value: 'true', label: '真' },
                  { value: 'false', label: '假' },
                ]}
                onChange={(next) => setQ(next === 'true')}
              />
            </>
          )}
        </>
      }
      readouts={readouts}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <rect x={48} y={36} width={288} height={tableBottom - 36 + 8} fill={PAPER} stroke={HAIR} />
        <line x1={48} y1={68} x2={336} y2={68} stroke={INK} strokeWidth={1.2} />
        {conn.arity === 2 && (
          <line x1={128} y1={36} x2={128} y2={tableBottom + 8} stroke={HAIR} />
        )}
        <line x1={conn.arity === 2 ? 210 : 220} y1={36} x2={conn.arity === 2 ? 210 : 220} y2={tableBottom + 8} stroke={HAIR} />
        <SvgText x={colP} y={58} anchor="middle" size={12} weight={600}>
          P
        </SvgText>
        {conn.arity === 2 && (
          <SvgText x={colQ} y={58} anchor="middle" size={12} weight={600}>
            Q
          </SvgText>
        )}
        <SvgText x={colE} y={58} anchor="middle" size={12} weight={600} fill={meta.accent}>
          {conn.symbol}
        </SvgText>
        {rows.map((row, index) => {
          const top = rowTop + index * 36
          const active = index === activeIndex
          return (
            <g key={`row-${index}`}>
              {active && (
                <rect
                  x={50}
                  y={top}
                  width={284}
                  height={34}
                  fill={meta.accent}
                  fillOpacity={0.16}
                  stroke={meta.accent}
                  strokeWidth={1.2}
                />
              )}
              <SvgText x={colP} y={top + 23} anchor="middle" size={12} fill={row.p ? INK : MUTED}>
                {row.p ? '真' : '假'}
              </SvgText>
              {conn.arity === 2 && (
                <SvgText x={colQ} y={top + 23} anchor="middle" size={12} fill={row.q ? INK : MUTED}>
                  {row.q ? '真' : '假'}
                </SvgText>
              )}
              <SvgText
                x={colE}
                y={top + 23}
                anchor="middle"
                size={12}
                weight={600}
                fill={row.value ? meta.accent : RED}
              >
                {row.value ? '真' : '假'}
              </SvgText>
            </g>
          )
        })}

        <SvgText x={352} y={62} size={18} weight={600} fill={meta.accent}>
          {conn.symbol}
        </SvgText>
        <SvgText x={352} y={88} size={11} fill={MUTED}>
          规则
        </SvgText>
        <Lines
          x={352}
          y={106}
          text={conn.rule}
          perLine={12}
          max={compact ? 2 : 3}
          step={14}
          size={11}
          fill={INK}
        />
        <SvgText x={352} y={156} size={11} fill={MUTED}>
          行数 2ⁿ
        </SvgText>
        <SvgText x={352} y={174} size={13} weight={600}>
          2^{conn.arity} = {rows.length}
        </SvgText>
        <rect
          x={352}
          y={190}
          width={148}
          height={48}
          fill={meta.accent}
          fillOpacity={0.12}
          stroke={meta.accent}
          strokeWidth={1}
        />
        <SvgText x={362} y={208} size={11} fill={MUTED}>
          当前赋值
        </SvgText>
        <SvgText x={362} y={226} size={12} weight={600} fill={meta.accent}>
          P {p ? '真' : '假'}
          {conn.arity === 2 ? ` · Q ${q ? '真' : '假'}` : ''} → {value ? '真' : '假'}
        </SvgText>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------- M-65 条件关系 */
type CondView = 'suff' | 'need' | 'converse'

const COND_ROWS: ReadonlyArray<{ p: boolean; q: boolean }> = [
  { p: true, q: true },
  { p: true, q: false },
  { p: false, q: true },
  { p: false, q: false },
]

const COND_VIEW: Record<
  CondView,
  { name: string; highlight: number[]; counter: number; row: string; verdict: string; note: string }
> = {
  suff: {
    name: 'P 充分',
    highlight: [0, 1],
    counter: 1,
    row: 'P 真 → Q 真',
    verdict: 'P 充分',
    note: 'P 真时 Q 必真：P 是 Q 的充分条件。',
  },
  need: {
    name: 'Q 必要',
    highlight: [3],
    counter: -1,
    row: 'Q 假 → P 假',
    verdict: 'Q 必要',
    note: 'Q 假时 P 必假：Q 是 P 的必要条件。',
  },
  converse: {
    name: '逆命题 Q→P',
    highlight: [2],
    counter: 2,
    row: 'Q 真 → P 真？',
    verdict: '不必然',
    note: 'Q 真不保证 P 真：逆命题不必然成立。',
  },
}

function Conditions({ meta, compact }: ModelProps) {
  const [view, setView] = useState<CondView>('suff')
  const reset = () => {
    setView('suff')
  }
  const info = COND_VIEW[view]

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      compact={compact}
      controls={
        <Choice
          label="观察视角"
          value={view}
          options={[
            { value: 'suff', label: 'P 充分' },
            { value: 'need', label: 'Q 必要' },
            { value: 'converse', label: '逆命题' },
          ]}
          onChange={setView}
        />
      }
      readouts={[
        { label: '视角', value: info.name },
        { label: '高亮行', value: info.row },
        { label: '结论', value: info.verdict },
        { label: '逆命题', value: '需另行检验' },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <SvgText x={24} y={46} size={11} fill={MUTED}>
          P → Q 的真值表
        </SvgText>
        <rect x={24} y={58} width={272} height={160} fill={PAPER} stroke={HAIR} />
        <line x1={24} y1={88} x2={296} y2={88} stroke={INK} strokeWidth={1.2} />
        <line x1={110} y1={58} x2={110} y2={218} stroke={HAIR} />
        <line x1={176} y1={58} x2={176} y2={218} stroke={HAIR} />
        <SvgText x={67} y={78} anchor="middle" size={12} weight={600}>
          P
        </SvgText>
        <SvgText x={143} y={78} anchor="middle" size={12} weight={600}>
          Q
        </SvgText>
        <SvgText x={236} y={78} anchor="middle" size={12} weight={600} fill={meta.accent}>
          P → Q
        </SvgText>
        {COND_ROWS.map((row, index) => {
          const top = 88 + index * 32
          const highlighted = info.highlight.includes(index)
          const counter = info.counter === index
          const result = !row.p || row.q
          return (
            <g key={`cond-${index}`}>
              {highlighted && (
                <rect
                  x={25}
                  y={top}
                  width={270}
                  height={32}
                  fill={counter ? RED : meta.accent}
                  fillOpacity={0.14}
                />
              )}
              {counter && <rect x={25} y={top} width={4} height={32} fill={RED} />}
              <SvgText x={67} y={top + 22} anchor="middle" size={12} fill={row.p ? INK : MUTED}>
                {row.p ? '真' : '假'}
              </SvgText>
              <SvgText x={143} y={top + 22} anchor="middle" size={12} fill={row.q ? INK : MUTED}>
                {row.q ? '真' : '假'}
              </SvgText>
              <SvgText
                x={236}
                y={top + 22}
                anchor="middle"
                size={12}
                weight={600}
                fill={result ? meta.accent : RED}
              >
                {result ? '真' : '假'}
              </SvgText>
            </g>
          )
        })}

        <SvgText x={310} y={48} size={15} weight={600} fill={meta.accent}>
          P → Q
        </SvgText>
        <circle
          cx={410}
          cy={116}
          r={68}
          fill={view === 'converse' ? RED : meta.accent}
          fillOpacity={view === 'converse' ? 0.12 : 0.06}
          stroke={INK}
          strokeWidth={1.2}
        />
        <circle
          cx={410}
          cy={116}
          r={34}
          fill={meta.accent}
          fillOpacity={0.32}
          stroke={meta.accent}
          strokeWidth={1.3}
        />
        <SvgText x={410} y={121} anchor="middle" size={12} weight={600} fill={INK}>
          P
        </SvgText>
        <SvgText x={410} y={60} anchor="middle" size={12} weight={600} fill={MUTED}>
          Q
        </SvgText>
        {view === 'converse' && (
          <g>
            <circle cx={458} cy={72} r={5} fill={RED} />
            <SvgText x={446} y={66} anchor="end" size={11} fill={RED}>
              反例
            </SvgText>
          </g>
        )}
        <Lines
          x={310}
          y={200}
          text={info.note}
          perLine={17}
          max={2}
          step={15}
          size={11}
          fill={INK}
        />
        {!compact && (
          <SvgText x={310} y={236} size={11} fill={BLUE}>
            逆命题 Q→P 需另行检验
          </SvgText>
        )}
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------- M-66 时间轴 */
interface HistNode {
  year: number
  name: string
  fact: string
  interp: string
}

const HIST: HistNode[] = [
  {
    year: 1840,
    name: '鸦片战争',
    fact: '英国发动鸦片战争，清政府战败，1842 年签订《南京条约》。',
    interp: '常被视为中国近代史开端的标志之一，分期选择并不唯一。',
  },
  {
    year: 1860,
    name: '洋务运动',
    fact: '19 世纪 60 至 90 年代，洋务派创办军事与民用工业、新式学堂。',
    interp: '常被解释为技术层面的自强尝试，评价随研究视角而变。',
  },
  {
    year: 1895,
    name: '甲午战争',
    fact: '1894 至 1895 年中日甲午战争，清政府战败，签订《马关条约》。',
    interp: '常被视为洋务运动局限的暴露，但原因分析存在不同侧重。',
  },
  {
    year: 1911,
    name: '辛亥革命',
    fact: '1911 年武昌起义，1912 年中华民国成立，清帝退位。',
    interp: '学界对革命性质与历史影响有不同概括，不宜简化成单一结论。',
  },
  {
    year: 1919,
    name: '五四运动',
    fact: '1919 年因巴黎和会外交失败爆发学生示威，随后扩展至社会各界。',
    interp: '常被放在新文化运动与民族觉醒的脉络中理解。',
  },
  {
    year: 1931,
    name: '九一八事变',
    fact: '1931 年日本关东军发动九一八事变，侵占中国东北。',
    interp: '把 1931 年作为局部抗战起点，是常见的分期主张之一。',
  },
  {
    year: 1937,
    name: '全面抗战',
    fact: '1937 年七七事变后，中日全面战争爆发。',
    interp: '抗战起点存在 1931 与 1937 等不同分期主张。',
  },
  {
    year: 1949,
    name: '新中国成立',
    fact: '1949 年 10 月 1 日，中华人民共和国中央人民政府成立。',
    interp: '常作为中国近现代史的分期节点，分期本身是史学选择。',
  },
]

const TIME_MIN = 1840
const TIME_MAX = 1949
const TIME_X0 = 48
const TIME_X1 = 492
const TIME_AXIS = 104

function Timeline({ meta, compact }: ModelProps) {
  const [year, setYear] = useState(1911)
  const reset = () => {
    setYear(1911)
  }
  const sxTime = (value: number) =>
    TIME_X0 + ((value - TIME_MIN) / (TIME_MAX - TIME_MIN)) * (TIME_X1 - TIME_X0)
  const activeIndex = HIST.reduce<number>(
    (best, node, index) =>
      Math.abs(node.year - year) < Math.abs(HIST[best].year - year) ? index : best,
    0,
  )
  const active = HIST[activeIndex]

  const updateYear = (event: ReactPointerEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const u = clamp((event.clientX - rect.left) / Math.max(rect.width, 1), 0, 1)
    setYear(Math.round(TIME_MIN + u * (TIME_MAX - TIME_MIN)))
  }

  const ticks = [1840, 1860, 1880, 1900, 1920, 1940, 1949]

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      compact={compact}
      controls={
        <Slider
          label="时间游标（年）"
          value={year}
          min={TIME_MIN}
          max={TIME_MAX}
          step={1}
          onChange={setYear}
        />
      }
      readouts={[
        { label: '年份', value: `${year}` },
        { label: '最近节点', value: active.name },
        { label: '节点数', value: `${HIST.length}` },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <line
          x1={sxTime(year)}
          y1={70}
          x2={sxTime(year)}
          y2={150}
          stroke={BLUE}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <line x1={TIME_X0} y1={TIME_AXIS} x2={TIME_X1} y2={TIME_AXIS} stroke={INK} strokeWidth={1.4} />
        {ticks.map((tick) => (
          <g key={`tick-${tick}`}>
            <line x1={sxTime(tick)} y1={TIME_AXIS} x2={sxTime(tick)} y2={TIME_AXIS + 5} stroke={INK} />
            <SvgText x={sxTime(tick)} y={TIME_AXIS - 14} anchor="middle" size={11} fill={MUTED}>
              {tick}
            </SvgText>
          </g>
        ))}
        {HIST.map((node, index) => {
          const x = sxTime(node.year)
          const isActive = index === activeIndex
          const row = index % 2 === 0 ? 126 : 144
          return (
            <g key={`hist-${node.year}`}>
              <line x1={x} y1={TIME_AXIS + 5} x2={x} y2={row - 12} stroke={isActive ? meta.accent : HAIR} />
              <circle
                cx={x}
                cy={TIME_AXIS}
                r={isActive ? 6.5 : 4.5}
                fill={isActive ? meta.accent : PAPER}
                stroke={isActive ? meta.accent : INK}
                strokeWidth={1.2}
              />
              <SvgText
                x={x}
                y={row}
                anchor="middle"
                size={11}
                weight={isActive ? 600 : 400}
                fill={isActive ? meta.accent : MUTED}
              >
                {node.name}
              </SvgText>
            </g>
          )
        })}
        <SvgText x={sxTime(year)} y={62} anchor="middle" size={12} weight={600} fill={BLUE}>
          {year}
        </SvgText>

        <rect x={24} y={154} width={472} height={94} fill={PAPER} stroke={HAIR} />
        <SvgText x={38} y={172} size={12.5} weight={600} fill={meta.accent}>
          {active.name}（{active.year}）
        </SvgText>
        <SvgText x={486} y={172} anchor="end" size={11} fill={MUTED}>
          教学选取，非唯一分期
        </SvgText>
        <SvgText x={38} y={190} size={11} fill={BLUE}>
          史实
        </SvgText>
        <Lines
          x={72}
          y={190}
          text={active.fact}
          perLine={33}
          max={2}
          step={14}
          size={11}
          fill={INK}
        />
        <SvgText x={38} y={220} size={11} fill={RED}>
          解释
        </SvgText>
        <Lines
          x={72}
          y={220}
          text={active.interp}
          perLine={33}
          max={2}
          step={14}
          size={11}
          fill={INK}
        />
        <rect
          x={TIME_X0}
          y={58}
          width={TIME_X1 - TIME_X0}
          height={94}
          fill="transparent"
          style={{ cursor: 'ew-resize', touchAction: 'none' }}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId)
            updateYear(event)
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) updateYear(event)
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

/* ------------------------------------------------------- M-67 叙事视角 */
type NarMode = 'first' | 'omni' | 'limited'

interface NarInfo {
  name: string
  visible: { a: boolean; b: boolean; event: boolean }
  scope: { cx: number; cy: number; r: number }
  focus: string
  note: string
  limit: string
}

const NAR: Record<NarMode, NarInfo> = {
  first: {
    name: '第一人称限知',
    visible: { a: true, b: false, event: false },
    scope: { cx: 128, cy: 124, r: 88 },
    focus: '人物 A',
    note: '直接呈现“我”的所见所感，信息受限却更具代入感。',
    limit: '他人内心',
  },
  omni: {
    name: '第三人称全知',
    visible: { a: true, b: true, event: true },
    scope: { cx: 190, cy: 140, r: 118 },
    focus: '多个人物',
    note: '可进入多个人物内心并交代多处场景，信息范围最广。',
    limit: '无',
  },
  limited: {
    name: '第三人称限知',
    visible: { a: true, b: false, event: true },
    scope: { cx: 160, cy: 140, r: 104 },
    focus: '人物 A',
    note: '跟随一个聚焦人物的感知，兼顾外部场景与内心。',
    limit: '他人内心',
  },
}

function InfoBubble({
  cx,
  cy,
  r,
  label,
  visible,
  accent,
}: {
  cx: number
  cy: number
  r: number
  label: string
  visible: boolean
  accent: string
}) {
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={visible ? accent : '#E7E2D6'}
        fillOpacity={visible ? 0.26 : 1}
        stroke={visible ? accent : 'rgba(26,26,26,0.35)'}
        strokeWidth={visible ? 1.4 : 1}
        strokeDasharray={visible ? undefined : '4 3'}
      />
      <SvgText x={cx} y={cy - 2} anchor="middle" size={12} weight={600} fill={visible ? INK : MUTED}>
        {label}
      </SvgText>
      <SvgText x={cx} y={cy + 16} anchor="middle" size={11} fill={visible ? MUTED : RED}>
        {visible ? '可见' : '遮蔽'}
      </SvgText>
    </g>
  )
}

function Narrative({ meta, compact }: ModelProps) {
  const [mode, setMode] = useState<NarMode>('first')
  const reset = () => {
    setMode('first')
  }
  const info = NAR[mode]
  const visibleCount = [info.visible.a, info.visible.b, info.visible.event].filter(Boolean).length
  const items: Array<{ key: string; label: string; visible: boolean }> = [
    { key: 'a', label: 'A 的内心', visible: info.visible.a },
    { key: 'b', label: 'B 的内心', visible: info.visible.b },
    { key: 'event', label: '事件全貌', visible: info.visible.event },
  ]

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      compact={compact}
      controls={
        <Choice
          label="叙述人称与视角"
          value={mode}
          options={[
            { value: 'first', label: '第一人称限知' },
            { value: 'omni', label: '第三人称全知' },
            { value: 'limited', label: '第三人称限知' },
          ]}
          onChange={setMode}
        />
      }
      readouts={[
        { label: '视角', value: info.name },
        { label: '可见信息', value: `${visibleCount} / 3` },
        { label: '聚焦', value: info.focus },
        { label: '受限', value: info.limit },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        <circle
          cx={info.scope.cx}
          cy={info.scope.cy}
          r={info.scope.r}
          fill="none"
          stroke={BLUE}
          strokeWidth={1.2}
          strokeDasharray="5 3"
        />
        <SvgText
          x={info.scope.cx - info.scope.r + 6}
          y={info.scope.cy - info.scope.r + 14}
          size={11}
          fill={BLUE}
        >
          叙述者可达信息
        </SvgText>
        <InfoBubble cx={128} cy={112} r={44} label="A 的内心" visible={info.visible.a} accent={meta.accent} />
        <InfoBubble cx={252} cy={112} r={44} label="B 的内心" visible={info.visible.b} accent={meta.accent} />
        <InfoBubble cx={190} cy={198} r={36} label="事件全貌" visible={info.visible.event} accent={meta.accent} />
        <SvgText x={24} y={244} size={11} fill={MUTED}>
          同一情节，视角不同 → 读者获得的信息不同
        </SvgText>

        <rect x={326} y={24} width={170} height={214} fill={PAPER} stroke={HAIR} />
        <SvgText x={340} y={46} size={12.5} weight={600} fill={meta.accent}>
          {info.name}
        </SvgText>
        {items.map((item, index) => (
          <g key={item.key}>
            <SvgText x={340} y={80 + index * 28} size={11.5} fill={INK}>
              {item.label}
            </SvgText>
            <SvgText
              x={484}
              y={80 + index * 28}
              anchor="end"
              size={11}
              weight={600}
              fill={item.visible ? meta.accent : RED}
            >
              {item.visible ? '可见' : '遮蔽'}
            </SvgText>
          </g>
        ))}
        <line x1={340} y1={158} x2={484} y2={158} stroke={HAIR} />
        {!compact && (
          <Lines x={340} y={176} text={info.note} perLine={13} max={4} step={15} size={11} fill={MUTED} />
        )}
        <SvgText x={340} y={228} size={11} fill={MUTED}>
          不宣称唯一解读
        </SvgText>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------------------------------- M-68 修辞 */
type TropeKey = 'metaphor' | 'personify' | 'hyperbole' | 'parallel'

interface TropeInfo {
  name: string
  example: string
  leftLabel: string
  leftValue: string
  rightLabel: string
  rightValue: string
  keyLabel: string
  keyText: string
  effect: string
}

const TROPES: Record<TropeKey, TropeInfo> = {
  metaphor: {
    name: '比喻',
    example: '旧信纸薄得像一层蝉翼。',
    leftLabel: '本体',
    leftValue: '旧信纸',
    rightLabel: '喻体',
    rightValue: '蝉翼',
    keyLabel: '相似点',
    keyText: '相似点：薄而透',
    effect: '把“薄”变得可见可触，增强质感与想象空间；两物须本质不同而有相似点。',
  },
  personify: {
    name: '拟人',
    example: '老挂钟不紧不慢地数着午后的时光。',
    leftLabel: '对象',
    leftValue: '老挂钟',
    rightLabel: '人的特征',
    rightValue: '耐心数时光',
    keyLabel: '拟人点',
    keyText: '拟人点：物的动作与情态',
    effect: '赋予物以人的性情，营造安静、怀旧的氛围；并非真的认为物有人格。',
  },
  hyperbole: {
    name: '夸张',
    example: '他跑得鞋底都要冒烟了。',
    leftLabel: '实际程度',
    leftValue: '快速奔跑',
    rightLabel: '夸张表达',
    rightValue: '鞋底冒烟',
    keyLabel: '参照',
    keyText: '以现实程度为基准放大',
    effect: '强化速度感与情绪强度；夸张是修辞表达，不等于事实陈述。',
  },
  parallel: {
    name: '排比',
    example: '风从麦田来，风从河面来，风从屋顶的瓦缝里来。',
    leftLabel: '结构',
    leftValue: '三个“风从…来”',
    rightLabel: '替换成分',
    rightValue: '麦田 / 河面 / 瓦缝',
    keyLabel: '排比点',
    keyText: '同构成分重复三次',
    effect: '形成节奏与铺陈，强化“风无处不在”的感受；判断排比要看结构而非字数。',
  },
}

function LinkDiagram({ info, accent }: { info: TropeInfo; accent: string }) {
  return (
    <g>
      <SvgText x={118} y={44} anchor="middle" size={11} weight={600} fill={accent}>
        {info.leftLabel}
      </SvgText>
      <SvgText x={370} y={44} anchor="middle" size={11} weight={600} fill={accent}>
        {info.rightLabel}
      </SvgText>
      <rect x={48} y={52} width={140} height={46} fill={PAPER} stroke={HAIR} />
      <rect x={300} y={52} width={140} height={46} fill={PAPER} stroke={HAIR} />
      <SvgText x={118} y={81} anchor="middle" size={13} weight={600}>
        {info.leftValue}
      </SvgText>
      <SvgText x={370} y={81} anchor="middle" size={13} weight={600}>
        {info.rightValue}
      </SvgText>
      <line x1={192} y1={75} x2={292} y2={75} stroke={INK} strokeWidth={1.4} />
      <polygon points="292,70 302,75 292,80" fill={INK} />
      <SvgText x={247} y={120} anchor="middle" size={12} fill={accent}>
        {info.keyText}
      </SvgText>
    </g>
  )
}

function ParallelDiagram({ accent }: { accent: string }) {
  const rows = [
    { place: '麦田', y: 42 },
    { place: '河面', y: 72 },
    { place: '屋顶的瓦缝', y: 102 },
  ]
  return (
    <g>
      {rows.map((row) => (
        <g key={row.place}>
          <rect
            x={56}
            y={row.y}
            width={82}
            height={26}
            fill={accent}
            fillOpacity={0.16}
            stroke={accent}
            strokeWidth={1}
          />
          <SvgText x={97} y={row.y + 18} anchor="middle" size={13} weight={600}>
            风从
          </SvgText>
          <rect x={146} y={row.y} width={144} height={26} fill={PAPER} stroke={HAIR} />
          <SvgText x={218} y={row.y + 18} anchor="middle" size={13}>
            {row.place}
          </SvgText>
          <rect
            x={298}
            y={row.y}
            width={54}
            height={26}
            fill={accent}
            fillOpacity={0.16}
            stroke={accent}
            strokeWidth={1}
          />
          <SvgText x={325} y={row.y + 18} anchor="middle" size={13} weight={600}>
            来
          </SvgText>
        </g>
      ))}
      <SvgText x={376} y={70} size={11} fill={MUTED}>
        同构成分
      </SvgText>
      <SvgText x={376} y={86} size={11} fill={MUTED}>
        重复三次
      </SvgText>
      <SvgText x={218} y={142} anchor="middle" size={11.5} fill={accent}>
        结构相同，替换内容
      </SvgText>
    </g>
  )
}

function Rhetoric({ meta, compact }: ModelProps) {
  const [trope, setTrope] = useState<TropeKey>('metaphor')
  const reset = () => {
    setTrope('metaphor')
  }
  const info = TROPES[trope]

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      compact={compact}
      controls={
        <Choice
          label="修辞手法"
          value={trope}
          options={[
            { value: 'metaphor', label: '比喻' },
            { value: 'personify', label: '拟人' },
            { value: 'hyperbole', label: '夸张' },
            { value: 'parallel', label: '排比' },
          ]}
          onChange={setTrope}
        />
      }
      readouts={[
        { label: '手法', value: info.name },
        { label: '本体 / 对象', value: info.leftValue },
        { label: '喻体 / 特征', value: info.rightValue },
        { label: info.keyLabel, value: info.keyText.split('：')[1] ?? info.keyText },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <rect x={0} y={0} width={W} height={H} fill={PAPER} />
        {trope === 'parallel' ? (
          <ParallelDiagram accent={meta.accent} />
        ) : (
          <LinkDiagram info={info} accent={meta.accent} />
        )}

        <rect x={24} y={146} width={472} height={102} fill={PAPER} stroke={HAIR} />
        <line x1={264} y1={154} x2={264} y2={240} stroke={HAIR} />
        <SvgText x={28} y={162} size={11} weight={600} fill={meta.accent}>
          教学自拟示例
        </SvgText>
        <Lines x={28} y={180} text={info.example} perLine={17} max={2} step={15} size={11.5} fill={INK} />
        <SvgText x={28} y={216} size={11} fill={BLUE}>
          {info.keyLabel} / 结构
        </SvgText>
        <Lines x={28} y={232} text={info.keyText} perLine={17} max={2} step={14} size={11} fill={INK} />
        <SvgText x={276} y={162} size={11} weight={600} fill={meta.accent}>
          表达效果
        </SvgText>
        <Lines
          x={276}
          y={180}
          text={info.effect}
          perLine={18}
          max={compact ? 2 : 4}
          step={15}
          size={11}
          fill={INK}
        />
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'law-legal-relation': LegalRelation,
  'phil-syllogism': Syllogism,
  'logic-truth-table': TruthTable,
  'logic-conditions': Conditions,
  'hist-timeline': Timeline,
  'lit-narrative': Narrative,
  'lit-rhetoric': Rhetoric,
}
