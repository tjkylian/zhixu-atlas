import { useMemo, useState } from 'react'
import type { ModelComponent, ModelId, ModelProps } from '../types'
import { Choice, ModelFrame, Slider } from '../ui'

const INK = '#1A1A1A'
const MUTED = '#5A5A5A'

/* ------------------------------ 原子结构 ------------------------------ */

const ELEMENTS = {
  H: { name: '氢', symbol: 'H', proton: 1, neutron: 0, shells: [1] },
  C: { name: '碳', symbol: 'C', proton: 6, neutron: 6, shells: [2, 4] },
  O: { name: '氧', symbol: 'O', proton: 8, neutron: 8, shells: [2, 6] },
  Na: { name: '钠', symbol: 'Na', proton: 11, neutron: 12, shells: [2, 8, 1] },
  Cl: { name: '氯', symbol: 'Cl', proton: 17, neutron: 18, shells: [2, 8, 7] },
} as const
type ElementKey = keyof typeof ELEMENTS

const SHELL_NAMES = ['K', 'L', 'M']
const ELEMENT_OPTIONS: Array<{ value: ElementKey; label: string }> = [
  { value: 'H', label: 'H' },
  { value: 'C', label: 'C' },
  { value: 'O', label: 'O' },
  { value: 'Na', label: 'Na' },
  { value: 'Cl', label: 'Cl' },
]

function Atom({ meta }: ModelProps) {
  const [key, setKey] = useState<ElementKey>('Na')
  const reset = () => {
    setKey('Na')
  }
  const el = ELEMENTS[key]
  const cx = 142
  const cy = 132
  const electrons = el.shells.flatMap((count, i) =>
    Array.from({ length: count }, (_, j) => {
      const r = 46 + i * 22
      const angle = -Math.PI / 2 + (2 * Math.PI * j) / count
      return {
        key: `${i}-${j}`,
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        outer: i === el.shells.length - 1,
      }
    }),
  )
  const valence = el.shells[el.shells.length - 1]

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <Choice
          label="元素"
          value={key}
          options={ELEMENT_OPTIONS}
          onChange={setKey}
        />
      }
      readouts={[
        { label: '质子 Z', value: String(el.proton) },
        { label: '中子 N', value: String(el.neutron) },
        { label: '电子 e⁻', value: String(el.proton) },
        { label: '最外层', value: `${valence} 个` },
      ]}
    >
      <svg viewBox="0 0 520 260" role="img" aria-label={`${el.name}原子结构示意`}>
        {el.shells.map((_, i) => (
          <circle
            key={`ring-${i}`}
            cx={cx}
            cy={cy}
            r={46 + i * 22}
            fill="none"
            stroke={INK}
            strokeOpacity={0.2}
            strokeDasharray="3 4"
          />
        ))}
        <circle cx={cx} cy={cy} r={23} fill={meta.accent} fillOpacity={0.16} stroke={meta.accent} strokeWidth={1.6} />
        <text x={cx} y={cy - 1} textAnchor="middle" fontSize={12} fontWeight={600} fill={INK}>
          核
        </text>
        <text x={cx} y={cy + 13} textAnchor="middle" fontSize={10} fill={MUTED}>
          {el.proton}p + {el.neutron}n
        </text>
        {electrons.map((dot) => (
          <circle
            key={dot.key}
            cx={dot.x}
            cy={dot.y}
            r={dot.outer ? 4 : 3.4}
            fill={dot.outer ? meta.accent : INK}
          />
        ))}
        <text x={310} y={46} fontSize={15} fontWeight={600} fill={meta.accent}>
          {el.name} {el.symbol}
        </text>
        {el.shells.map((count, i) => (
          <g key={`info-${i}`}>
            <text x={310} y={76 + i * 26} fontSize={12} fill={INK}>
              {SHELL_NAMES[i]} 层：{count} / {2 * Math.pow(i + 1, 2)}
            </text>
            <rect
              x={310}
              y={82 + i * 26}
              width={Math.min(1, count / (2 * Math.pow(i + 1, 2))) * 150}
              height={4}
              fill={i === el.shells.length - 1 ? meta.accent : 'rgba(26,26,26,0.35)'}
            />
          </g>
        ))}
        <text x={310} y={186} fontSize={12} fill={MUTED}>
          最外层电子：{valence} 个
        </text>
        <text x={310} y={208} fontSize={11} fill={MUTED}>
          第 n 层最多容纳 2n² 个电子
        </text>
        <text x={310} y={226} fontSize={11} fill={MUTED}>
          最外层电子参与化学反应
        </text>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------ 化学键 ------------------------------ */

const COMPOUNDS = {
  NaCl: { left: 'Na', right: 'Cl', chiL: 0.93, chiR: 3.16, order: 0 },
  H2O: { left: 'H', right: 'O', chiL: 2.2, chiR: 3.44, order: 1 },
  CO2: { left: 'C', right: 'O', chiL: 2.55, chiR: 3.44, order: 2 },
  CH4: { left: 'C', right: 'H', chiL: 2.55, chiR: 2.2, order: 1 },
} as const
type CompoundKey = keyof typeof COMPOUNDS

const COMPOUND_OPTIONS: Array<{ value: CompoundKey; label: string }> = [
  { value: 'NaCl', label: 'NaCl' },
  { value: 'H2O', label: 'H₂O' },
  { value: 'CO2', label: 'CO₂' },
  { value: 'CH4', label: 'CH₄' },
]

function Bond({ meta }: ModelProps) {
  const [key, setKey] = useState<CompoundKey>('NaCl')
  const reset = () => {
    setKey('NaCl')
  }
  const item = COMPOUNDS[key]
  const delta = Math.abs(item.chiR - item.chiL)
  const ionic = delta >= 1.7
  const kind = ionic ? '离子键' : delta >= 0.4 ? '极性共价键' : '非极性共价键'

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <Choice label="化合物" value={key} options={COMPOUND_OPTIONS} onChange={setKey} />
      }
      readouts={[
        { label: 'Δχ', value: delta.toFixed(2) },
        { label: '键型', value: kind },
        { label: '电子行为', value: ionic ? '转移' : '共享' },
      ]}
    >
      <svg viewBox="0 0 520 260" role="img" aria-label={`${key}成键示意`}>
        <circle cx={150} cy={128} r={42} fill="#FFFFFF" stroke={INK} strokeWidth={1.6} />
        <circle cx={370} cy={128} r={42} fill="#FFFFFF" stroke={INK} strokeWidth={1.6} />
        <text x={150} y={134} textAnchor="middle" fontSize={18} fontWeight={600} fill={INK}>
          {item.left}
        </text>
        <text x={370} y={134} textAnchor="middle" fontSize={18} fontWeight={600} fill={INK}>
          {item.right}
        </text>
        <text x={150} y={190} textAnchor="middle" fontSize={11} fill={MUTED}>
          χ = {item.chiL.toFixed(2)}
        </text>
        <text x={370} y={190} textAnchor="middle" fontSize={11} fill={MUTED}>
          χ = {item.chiR.toFixed(2)}
        </text>

        {ionic ? (
          <g>
            <line x1={200} y1={104} x2={306} y2={104} stroke={meta.accent} strokeWidth={2} />
            <polygon points="318,104 304,97 304,111" fill={meta.accent} />
            <text x={260} y={90} textAnchor="middle" fontSize={12} fill={meta.accent}>
              电子转移
            </text>
            <circle cx={202} cy={128} r={3.4} fill={INK} />
            <circle cx={214} cy={122} r={3.4} fill={INK} />
            <circle cx={218} cy={136} r={3.4} fill={INK} />
            <text x={150} y={76} textAnchor="middle" fontSize={12} fill={meta.accent}>
              失电子
            </text>
            <text x={370} y={76} textAnchor="middle" fontSize={12} fill={meta.accent}>
              得电子
            </text>
          </g>
        ) : (
          <g>
            <line x1={192} y1={128} x2={328} y2={128} stroke={INK} strokeOpacity={0.35} />
            {Array.from({ length: item.order }, (_, i) => (
              <g key={`pair-${i}`}>
                <circle cx={252} cy={118 + i * 10} r={3.4} fill={meta.accent} />
                <circle cx={268} cy={118 + i * 10} r={3.4} fill={meta.accent} />
              </g>
            ))}
            <text x={260} y={90} textAnchor="middle" fontSize={12} fill={meta.accent}>
              共用电子对
            </text>
          </g>
        )}

        <text x={260} y={222} textAnchor="middle" fontSize={12} fill={INK}>
          {ionic ? 'Δχ 大 → 电子转移 → 离子键' : 'Δχ 小 → 电子共享 → 共价键'}
        </text>
        <text x={260} y={242} textAnchor="middle" fontSize={11} fill={MUTED}>
          以电负性差作定性判断，实际键型是连续谱
        </text>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------ 细胞结构 ------------------------------ */

const CELL_INFO: Record<string, string[]> = {
  细胞膜: ['控制物质进出，', '维持内部环境稳定。'],
  细胞核: ['储存遗传信息，', '控制代谢与遗传。'],
  线粒体: ['有氧呼吸主要场所，', '为细胞提供能量。'],
  核糖体: ['合成蛋白质的场所，', '可附着于内质网。'],
  内质网: ['蛋白质与脂质的合成、', '加工和运输通道。'],
  高尔基体: ['对蛋白质加工、', '分类和包装。'],
  细胞壁: ['植物细胞特有，', '主要成分是纤维素。'],
  叶绿体: ['光合作用场所，', '把光能转为化学能。'],
  液泡: ['储存水分、养分和色素，', '维持细胞渗透压。'],
}

function Cell({ meta }: ModelProps) {
  const [kind, setKind] = useState<'animal' | 'plant'>('animal')
  const [sel, setSel] = useState('细胞核')
  const reset = () => {
    setKind('animal')
    setSel('细胞核')
  }
  const plant = kind === 'plant'
  const info = CELL_INFO[sel]
  const hi = (name: string) => (sel === name ? meta.accent : INK)

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <Choice
          label="细胞类型"
          value={kind}
          options={[
            { value: 'animal', label: '动物细胞' },
            { value: 'plant', label: '植物细胞' },
          ]}
          onChange={(value) => {
            setKind(value)
            setSel('细胞核')
          }}
        />
      }
      readouts={[
        { label: '类型', value: plant ? '植物细胞' : '动物细胞' },
        { label: '选中结构', value: sel },
      ]}
    >
      <svg viewBox="0 0 520 260" role="img" aria-label="细胞结构示意">
        {plant && (
          <ellipse
            cx={155}
            cy={130}
            rx={132}
            ry={98}
            fill="none"
            stroke={hi('细胞壁')}
            strokeWidth={sel === '细胞壁' ? 5 : 3}
            onClick={() => setSel('细胞壁')}
            className="cursor-pointer"
          />
        )}
        <ellipse
          cx={155}
          cy={130}
          rx={plant ? 120 : 118}
          ry={plant ? 86 : 88}
          fill="#FFFFFF"
          stroke={hi('细胞膜')}
          strokeWidth={sel === '细胞膜' ? 3.5 : 2}
          onClick={() => setSel('细胞膜')}
          className="cursor-pointer"
        />

        {plant ? (
          <g>
            <circle
              cx={92}
              cy={92}
              r={24}
              fill={meta.accent}
              fillOpacity={sel === '细胞核' ? 0.28 : 0.14}
              stroke={hi('细胞核')}
              strokeWidth={1.8}
              onClick={() => setSel('细胞核')}
              className="cursor-pointer"
            />
            <circle cx={85} cy={88} r={7} fill={meta.accent} fillOpacity={0.4} />
            <circle
              cx={205}
              cy={106}
              r={40}
              fill="#EAF2EC"
              stroke={hi('液泡')}
              strokeWidth={sel === '液泡' ? 3 : 1.8}
              onClick={() => setSel('液泡')}
              className="cursor-pointer"
            />
            <ellipse
              cx={82}
              cy={168}
              rx={17}
              ry={8}
              fill={meta.accent}
              fillOpacity={sel === '叶绿体' ? 0.4 : 0.18}
              stroke={hi('叶绿体')}
              strokeWidth={1.6}
              onClick={() => setSel('叶绿体')}
              className="cursor-pointer"
            />
            <ellipse
              cx={232}
              cy={176}
              rx={17}
              ry={8}
              fill={meta.accent}
              fillOpacity={sel === '叶绿体' ? 0.4 : 0.18}
              stroke={hi('叶绿体')}
              strokeWidth={1.6}
              onClick={() => setSel('叶绿体')}
              className="cursor-pointer"
            />
            <ellipse
              cx={250}
              cy={62}
              rx={15}
              ry={7}
              fill={meta.accent}
              fillOpacity={0.16}
              stroke={hi('线粒体')}
              strokeWidth={1.6}
              onClick={() => setSel('线粒体')}
              className="cursor-pointer"
            />
            <g onClick={() => setSel('内质网')} className="cursor-pointer">
              <path d="M108 140 q10 -8 20 0 q10 8 20 0" fill="none" stroke={hi('内质网')} strokeWidth={1.6} />
              <path d="M108 150 q10 -8 20 0 q10 8 20 0" fill="none" stroke={hi('内质网')} strokeWidth={1.6} />
            </g>
            <g onClick={() => setSel('高尔基体')} className="cursor-pointer">
              <path d="M150 190 q14 -10 28 0" fill="none" stroke={hi('高尔基体')} strokeWidth={1.8} />
              <path d="M150 198 q14 -10 28 0" fill="none" stroke={hi('高尔基体')} strokeWidth={1.8} />
            </g>
          </g>
        ) : (
          <g>
            <circle
              cx={135}
              cy={105}
              r={30}
              fill={meta.accent}
              fillOpacity={sel === '细胞核' ? 0.28 : 0.14}
              stroke={hi('细胞核')}
              strokeWidth={1.8}
              onClick={() => setSel('细胞核')}
              className="cursor-pointer"
            />
            <circle cx={128} cy={100} r={9} fill={meta.accent} fillOpacity={0.4} />
            <ellipse
              cx={205}
              cy={182}
              rx={22}
              ry={10}
              fill={meta.accent}
              fillOpacity={sel === '线粒体' ? 0.4 : 0.16}
              stroke={hi('线粒体')}
              strokeWidth={1.6}
              onClick={() => setSel('线粒体')}
              className="cursor-pointer"
            />
            <g onClick={() => setSel('内质网')} className="cursor-pointer">
              <path d="M182 78 q12 -9 24 0 q12 9 24 0" fill="none" stroke={hi('内质网')} strokeWidth={1.6} />
              <path d="M182 89 q12 -9 24 0 q12 9 24 0" fill="none" stroke={hi('内质网')} strokeWidth={1.6} />
            </g>
            <g onClick={() => setSel('高尔基体')} className="cursor-pointer">
              <path d="M196 140 q16 -11 32 0" fill="none" stroke={hi('高尔基体')} strokeWidth={1.8} />
              <path d="M196 149 q16 -11 32 0" fill="none" stroke={hi('高尔基体')} strokeWidth={1.8} />
            </g>
            {[0, 1, 2, 3, 4].map((i) => (
              <circle
                key={`ribo-${i}`}
                cx={92 + (i % 3) * 9}
                cy={162 + Math.floor(i / 3) * 9}
                r={2.6}
                fill={hi('核糖体')}
                onClick={() => setSel('核糖体')}
                className="cursor-pointer"
              />
            ))}
          </g>
        )}

        <rect x={318} y={32} width={186} height={198} fill="#FAF7EF" stroke="rgba(26,26,26,0.25)" />
        <text x={332} y={56} fontSize={13} fontWeight={600} fill={meta.accent}>
          {sel}
        </text>
        {info.map((line, i) => (
          <text key={`info-${i}`} x={332} y={80 + i * 18} fontSize={11.5} fill={INK}>
            {line}
          </text>
        ))}
        <text x={332} y={212} fontSize={10.5} fill={MUTED}>
          点击图形切换结构
        </text>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------ 有丝分裂 ------------------------------ */

const PHASES = ['间期', '前期', '中期', '后期', '末期']
const PHASE_TEXT = [
  ['间期：DNA 复制，', '染色质呈细长丝状。'],
  ['前期：染色质凝缩，', '核膜逐渐消失。'],
  ['中期：着丝点排列', '在赤道板上。'],
  ['后期：姐妹染色单体', '分开移向两极。'],
  ['末期：形成两个子细胞，', '染色体数不变。'],
]
type Segment = [number, number, number, number]
const SEGMENTS: Segment[][] = [
  [
    [152, 108, 164, 118],
    [172, 102, 184, 114],
    [148, 140, 164, 146],
    [178, 136, 192, 142],
  ],
  [
    [132, 96, 148, 110],
    [194, 92, 208, 106],
    [128, 160, 144, 150],
    [198, 158, 212, 146],
  ],
  [
    [154, 82, 182, 82],
    [154, 112, 182, 112],
    [154, 142, 182, 142],
    [154, 172, 182, 172],
  ],
  [
    [114, 82, 128, 82],
    [114, 112, 128, 112],
    [114, 142, 128, 142],
    [114, 172, 128, 172],
    [206, 82, 220, 82],
    [206, 112, 220, 112],
    [206, 142, 220, 142],
    [206, 172, 220, 172],
  ],
  [
    [104, 110, 116, 120],
    [126, 104, 138, 114],
    [190, 106, 202, 116],
    [212, 112, 224, 122],
  ],
]

function Mitosis({ meta }: ModelProps) {
  const [stage, setStage] = useState(0)
  const reset = () => {
    setStage(0)
  }
  const segments = SEGMENTS[stage]
  const chromatids = stage === 3 ? 8 : 0

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={
        <Slider
          label="分裂阶段"
          value={stage}
          min={0}
          max={4}
          step={1}
          onChange={(value) => setStage(Math.round(value))}
        />
      }
      readouts={[
        { label: '阶段', value: PHASES[stage] },
        { label: '染色体数', value: '4' },
        { label: '染色单体', value: String(chromatids) },
        { label: '子细胞', value: '各 4 条' },
      ]}
    >
      <svg viewBox="0 0 520 260" role="img" aria-label={`有丝分裂${PHASES[stage]}示意图`}>
        {stage < 4 ? (
          <ellipse cx={168} cy={130} rx={84} ry={80} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
        ) : (
          <g>
            <ellipse cx={126} cy={130} rx={48} ry={68} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
            <ellipse cx={210} cy={130} rx={48} ry={68} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
            <line x1={168} y1={58} x2={168} y2={202} stroke={INK} strokeOpacity={0.25} strokeDasharray="4 4" />
          </g>
        )}

        {(stage === 0 || stage === 1) && (
          <circle
            cx={168}
            cy={130}
            r={52}
            fill="none"
            stroke={INK}
            strokeOpacity={stage === 0 ? 0.5 : 0.25}
            strokeDasharray="5 4"
          />
        )}

        {(stage === 2 || stage === 3) && (
          <g stroke={INK} strokeOpacity={0.2}>
            <line x1={168} y1={52} x2={124} y2={96} />
            <line x1={168} y1={52} x2={124} y2={168} />
            <line x1={168} y1={208} x2={212} y2={96} />
            <line x1={168} y1={208} x2={212} y2={168} />
          </g>
        )}

        {segments.map((seg, i) => (
          <line
            key={`seg-${stage}-${i}`}
            x1={seg[0]}
            y1={seg[1]}
            x2={seg[2]}
            y2={seg[3]}
            stroke={meta.accent}
            strokeWidth={stage === 0 ? 2 : 4}
            strokeLinecap="round"
          />
        ))}

        <text x={310} y={54} fontSize={14} fontWeight={600} fill={meta.accent}>
          {PHASES[stage]}
        </text>
        {PHASE_TEXT[stage].map((line, i) => (
          <text key={`pt-${i}`} x={310} y={82 + i * 20} fontSize={11.5} fill={INK}>
            {line}
          </text>
        ))}
        <text x={310} y={150} fontSize={11} fill={MUTED}>
          母细胞 2n = 4
        </text>
        <text x={310} y={170} fontSize={11} fill={MUTED}>
          子细胞染色体数与母细胞相同
        </text>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------ DNA 碱基配对 ------------------------------ */

const BASES = ['A', 'T', 'G', 'C'] as const
type Base = (typeof BASES)[number]
const COMPLEMENT: Record<Base, Base> = { A: 'T', T: 'A', G: 'C', C: 'G' }
const H_BONDS: Record<Base, number> = { A: 2, T: 2, G: 3, C: 3 }
const BASE_OPTIONS: Array<{ value: Base; label: string }> = BASES.map((b) => ({
  value: b,
  label: b,
}))

function Dna({ meta }: ModelProps) {
  const [base, setBase] = useState<Base>('A')
  const reset = () => {
    setBase('A')
  }
  const complement = COMPLEMENT[base]
  const hydrogen = H_BONDS[base]
  const left: Base[] = ['G', 'A', base, 'T', 'C', 'A']
  const rungs = left.map((letter, i) => {
    const y = 55 + i * 28
    return {
      letter,
      mate: COMPLEMENT[letter],
      y,
      hot: i === 2,
      xL: 150 + 12 * Math.sin((y - 40) / 28),
      xR: 360 - 12 * Math.sin((y - 40) / 28),
    }
  })
  const backbone = (side: 'L' | 'R') =>
    Array.from({ length: 21 }, (_, k) => {
      const y = 36 + (k * 178) / 20
      const x = side === 'L' ? 150 + 12 * Math.sin((y - 40) / 28) : 360 - 12 * Math.sin((y - 40) / 28)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    }).join(' ')

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={<Choice label="所选碱基" value={base} options={BASE_OPTIONS} onChange={setBase} />}
      readouts={[
        { label: '配对', value: `${base}—${complement}` },
        { label: '互补碱基', value: complement },
        { label: '氢键数', value: String(hydrogen) },
      ]}
    >
      <svg viewBox="0 0 520 260" role="img" aria-label="DNA 碱基配对示意">
        <polyline points={backbone('L')} fill="none" stroke={INK} strokeWidth={2.4} />
        <polyline points={backbone('R')} fill="none" stroke={INK} strokeWidth={2.4} />
        <text x={136} y={26} fontSize={11} fill={MUTED}>
          5′
        </text>
        <text x={368} y={26} fontSize={11} fill={MUTED}>
          3′
        </text>

        {rungs.map((rung, i) => {
          const bondCount = H_BONDS[rung.letter]
          return (
            <g key={`rung-${i}`}>
              <line
                x1={rung.xL}
                y1={rung.y}
                x2={rung.xR}
                y2={rung.y}
                stroke={rung.hot ? meta.accent : INK}
                strokeOpacity={rung.hot ? 0.6 : 0.3}
                strokeWidth={rung.hot ? 2 : 1.2}
              />
              {rung.hot &&
                Array.from({ length: bondCount }, (_, k) => (
                  <circle
                    key={`hb-${k}`}
                    cx={rung.xL + ((rung.xR - rung.xL) * (k + 2)) / (bondCount + 2)}
                    cy={rung.y}
                    r={3}
                    fill={meta.accent}
                  />
                ))}
              <circle
                cx={rung.xL + 14}
                cy={rung.y}
                r={9}
                fill={meta.accent}
                fillOpacity={rung.hot ? 0.22 : 0.06}
              />
              <text
                x={rung.xL + 14}
                y={rung.y + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={rung.hot ? 700 : 400}
                fill={rung.hot ? meta.accent : INK}
              >
                {rung.letter}
              </text>
              <circle
                cx={rung.xR - 14}
                cy={rung.y}
                r={9}
                fill={meta.accent}
                fillOpacity={rung.hot ? 0.22 : 0.06}
              />
              <text
                x={rung.xR - 14}
                y={rung.y + 4}
                textAnchor="middle"
                fontSize={12}
                fontWeight={rung.hot ? 700 : 400}
                fill={rung.hot ? meta.accent : INK}
              >
                {rung.mate}
              </text>
            </g>
          )
        })}

        <text x={418} y={56} fontSize={12} fontWeight={600} fill={meta.accent}>
          {base} — {complement}
        </text>
        <text x={418} y={78} fontSize={11} fill={INK}>
          {hydrogen} 个氢键
        </text>
        <text x={418} y={100} fontSize={11} fill={MUTED}>
          A—T：2 个
        </text>
        <text x={418} y={118} fontSize={11} fill={MUTED}>
          G—C：3 个
        </text>
        <text x={418} y={150} fontSize={11} fill={MUTED}>
          两条链反向平行，
        </text>
        <text x={418} y={168} fontSize={11} fill={MUTED}>
          碱基互补配对。
        </text>
      </svg>
    </ModelFrame>
  )
}

/* ------------------------------ 孟德尔杂交 ------------------------------ */

const CROSSES = {
  'Aa×Aa': { p1: 'Aa', p2: 'Aa', gametes1: ['A', 'a'], gametes2: ['A', 'a'] },
  'AA×aa': { p1: 'AA', p2: 'aa', gametes1: ['A', 'A'], gametes2: ['a', 'a'] },
  'Aa×aa': { p1: 'Aa', p2: 'aa', gametes1: ['A', 'a'], gametes2: ['a', 'a'] },
} as const
type CrossKey = keyof typeof CROSSES

const CROSS_OPTIONS: Array<{ value: CrossKey; label: string }> = [
  { value: 'Aa×Aa', label: 'Aa × Aa' },
  { value: 'AA×aa', label: 'AA × aa' },
  { value: 'Aa×aa', label: 'Aa × aa' },
]

function Mendel({ meta }: ModelProps) {
  const [key, setKey] = useState<CrossKey>('Aa×Aa')
  const reset = () => {
    setKey('Aa×Aa')
  }
  const cross = CROSSES[key]

  const grid = useMemo(() => {
    return cross.gametes1.map((a) =>
      cross.gametes2.map((b) => [a, b].sort().join('') as 'AA' | 'Aa' | 'aa'),
    )
  }, [cross])

  const count = { AA: 0, Aa: 0, aa: 0 }
  grid.forEach((row) => row.forEach((g) => (count[g] += 1)))
  const dominant = count.AA + count.Aa
  const recessive = count.aa

  return (
    <ModelFrame
      meta={meta}
      onReset={reset}
      controls={<Choice label="亲本组合" value={key} options={CROSS_OPTIONS} onChange={setKey} />}
      readouts={[
        { label: '基因型', value: `${count.AA} : ${count.Aa} : ${count.aa}` },
        { label: '表现型', value: `${dominant} : ${recessive}` },
        { label: '显性概率', value: `${Math.round((dominant / 4) * 100)}%` },
      ]}
    >
      <svg viewBox="0 0 520 260" role="img" aria-label={`${key} 庞纳特方格`}>
        <text x={140} y={46} fontSize={14} fontWeight={600} fill={meta.accent}>
          {cross.p1} × {cross.p2}
        </text>
        <text x={262} y={46} fontSize={11} fill={MUTED}>
          配子随机结合
        </text>

        <rect x={140} y={72} width={46} height={30} fill="#FAF7EF" stroke="rgba(26,26,26,0.35)" />
        {cross.gametes2.map((g, j) => (
          <g key={`top-${j}`}>
            <rect x={186 + j * 62} y={72} width={62} height={30} fill="#FAF7EF" stroke="rgba(26,26,26,0.35)" />
            <text x={217 + j * 62} y={92} textAnchor="middle" fontSize={13} fill={MUTED}>
              {g}
            </text>
          </g>
        ))}
        {grid.map((row, i) => (
          <g key={`row-${i}`}>
            <rect x={140} y={102 + i * 48} width={46} height={48} fill="#FAF7EF" stroke="rgba(26,26,26,0.35)" />
            <text x={163} y={132 + i * 48} textAnchor="middle" fontSize={13} fill={MUTED}>
              {cross.gametes1[i]}
            </text>
            {row.map((geno, j) => (
              <g key={`cell-${i}-${j}`}>
                <rect
                  x={186 + j * 62}
                  y={102 + i * 48}
                  width={62}
                  height={48}
                  fill={meta.accent}
                  fillOpacity={geno === 'AA' ? 0.24 : geno === 'Aa' ? 0.12 : 0.03}
                  stroke="rgba(26,26,26,0.35)"
                />
                <text
                  x={217 + j * 62}
                  y={132 + i * 48}
                  textAnchor="middle"
                  fontSize={16}
                  fontWeight={600}
                  fill={INK}
                >
                  {geno}
                </text>
              </g>
            ))}
          </g>
        ))}

        <text x={332} y={96} fontSize={12} fill={INK}>
          基因型 AA：{count.AA}
        </text>
        <text x={332} y={118} fontSize={12} fill={INK}>
          基因型 Aa：{count.Aa}
        </text>
        <text x={332} y={140} fontSize={12} fill={INK}>
          基因型 aa：{count.aa}
        </text>
        <text x={332} y={170} fontSize={12} fill={meta.accent}>
          显性 : 隐性 = {dominant} : {recessive}
        </text>
        <text x={140} y={240} fontSize={11} fill={MUTED}>
          完全显性时，Aa 与 AA 均表现显性性状。
        </text>
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'chem-atom': Atom,
  'chem-bond': Bond,
  'bio-cell': Cell,
  'bio-mitosis': Mitosis,
  'bio-dna': Dna,
  'bio-mendel': Mendel,
}
