import { useId, type ReactNode } from 'react'
import { KNOWLEDGE_PLATES, type PlateId } from '../lib/knowledgePlates'
import { cn } from '../lib/utils'

const INK = '#191919'
const MUTED = '#5E594C'
const HAIR = '#C9C0AC'
const PAPER = '#F2EFE6'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
const SANS =
  '"Helvetica Neue", Helvetica, Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'

/** 交互图版的可调参数；缺省时等于图版的「教科书默认状态」 */
export interface PlateParams {
  /** 偏导数：切点横坐标，默认 1 */
  partialX?: number
  /** 特征向量：线性变换进度 0 → 1，默认 1 */
  eigenT?: number
  /** 条件概率：P(B) 占样本空间的比例，默认 0.45 */
  bayesB?: number
  /** 戴维南：可变负载电阻 R₂（Ω），默认 60 */
  theveninR2?: number
}

interface KnowledgePlateProps {
  plateId: PlateId
  /** 缩略图模式下隐藏文字标注，只保留几何 */
  detail?: boolean
  className?: string
  params?: PlateParams
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function samplePath(
  x0: number,
  x1: number,
  steps: number,
  px: (x: number) => number,
  py: (y: number) => number,
  fn: (x: number) => number,
): string {
  const parts: string[] = []
  for (let i = 0; i <= steps; i += 1) {
    const x = x0 + ((x1 - x0) * i) / steps
    parts.push(`${i === 0 ? 'M' : 'L'}${px(x).toFixed(1)} ${py(fn(x)).toFixed(1)}`)
  }
  return parts.join(' ')
}

function Label({
  x,
  y,
  children,
  fill = MUTED,
  size = 12,
  anchor = 'middle',
  mono = false,
  halo = false,
}: {
  x: number
  y: number
  children: ReactNode
  fill?: string
  size?: number
  anchor?: 'start' | 'middle' | 'end'
  mono?: boolean
  halo?: boolean
}) {
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontSize={size}
      textAnchor={anchor}
      fontFamily={mono ? MONO : SANS}
      paintOrder={halo ? 'stroke' : undefined}
      stroke={halo ? PAPER : undefined}
      strokeWidth={halo ? 3 : undefined}
      strokeLinejoin={halo ? 'round' : undefined}
    >
      {children}
    </text>
  )
}

/** 切线与导数：f(x)=x²，在 x=1 处的切线 y=2x−1 */
function DerivativePlate({ accent }: { accent: string }) {
  const px = (x: number) => 56 + ((x + 2) / 4) * 248
  const py = (y: number) => 178 - (y / 4.2) * 150
  const curve = samplePath(-1.95, 1.95, 72, px, py, (x) => x * x)
  const tangent = `M${px(0.3).toFixed(1)} ${py(-0.4).toFixed(1)} L${px(1.9).toFixed(1)} ${py(2.8).toFixed(1)}`

  return (
    <>
      <g stroke={HAIR} strokeWidth="1">
        <path d={`M56 178 H312`} />
        <path d={`M180 184 V28`} />
        <path d="M312 178 l-6 -3 M312 178 l-6 3" stroke={INK} strokeWidth="0.9" />
        <path d="M180 28 l-3 6 M180 28 l3 6" stroke={INK} strokeWidth="0.9" />
      </g>

      <path
        d={curve}
        fill="none"
        stroke={INK}
        strokeWidth="1.7"
        pathLength={1}
        className="plate-draw"
      />
      <path
        d={tangent}
        fill="none"
        stroke={accent}
        strokeWidth="1.7"
        pathLength={1}
        className="plate-draw"
        style={{ animationDelay: '220ms' }}
      />

      {/* 斜率三角形：Δx=0.45，Δy=0.9 */}
      <path
        d={`M${px(0.55).toFixed(1)} ${py(0.1).toFixed(1)} H${px(1).toFixed(1)} V${py(1).toFixed(1)}`}
        fill="none"
        stroke={accent}
        strokeWidth="0.8"
        strokeDasharray="3 3"
        strokeOpacity="0.6"
        className="plate-region"
      />
      <path
        d={`M${px(1).toFixed(1)} ${py(1).toFixed(1)} V178 M${px(1).toFixed(1)} ${py(1).toFixed(1)} H180`}
        fill="none"
        stroke={HAIR}
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <circle cx={px(1)} cy={py(1)} r="3.4" fill={accent} stroke={PAPER} strokeWidth="1.2" className="plate-dot" />

      <g className="plate-labels">
        <Label x={70} y={66} anchor="start" size={12} fill={INK}>
          f(x) = x²
        </Label>
        <Label x={252} y={160} anchor="start" size={12} fill={accent}>
          f′(1) = 2
        </Label>
        <Label x={310} y={207} anchor="end" size={12} fill={accent}>
          切线 y = 2x − 1
        </Label>
        <Label x={56} y={191} size={12}>−2</Label>
        <Label x={118} y={191} size={12}>−1</Label>
        <Label x={242} y={191} size={12}>1</Label>
        <Label x={304} y={191} size={12}>2</Label>
        <Label x={174} y={145} anchor="end" size={12}>1</Label>
        <Label x={174} y={110} anchor="end" size={12}>2</Label>
        <Label x={174} y={74} anchor="end" size={12}>3</Label>
        <Label x={170} y={191} anchor="end" size={12}>O</Label>
      </g>
    </>
  )
}

/**
 * 偏导数与切片：z = x² + y²，固定 y = 1 得到 z = x² + 1；
 * 在切点 x₀ 处沿 x 方向的切线斜率为 ∂z/∂x = 2x₀，可拖动参数改变切点。
 * 与普通导数图版区分：这里明确画出「固定其余变量」的截面。
 */
function PartialPlate({ accent, x0 = 1 }: { accent: string; x0?: number }) {
  const x = clamp(x0, 0.3, 2)
  const px = (value: number) => 64 + (value / 2.2) * 236
  const py = (z: number) => 178 - (z / 5.6) * 142
  const curve = samplePath(0, 2.12, 72, px, py, (value) => value * value + 1)
  const curve2 = samplePath(0, 1.3, 48, px, py, (value) => value * value + 4)
  const z0 = x * x + 1
  const slope = 2 * x
  // 切线 z = z₀ + 2x₀(x − x₀) = 2x₀·x − x₀² + 1，精确经过切点 (x₀, x₀²+1)
  const xl = Math.max(0, x - 1)
  const xr = Math.min(2.12, x + 1.05)
  const tangent = `M${px(xl).toFixed(1)} ${py(slope * xl - x * x + 1).toFixed(1)} L${px(xr).toFixed(1)} ${py(slope * xr - x * x + 1).toFixed(1)}`

  return (
    <>
      <g stroke={HAIR} strokeWidth="1">
        <path d="M64 178 H330" />
        <path d="M64 184 V28" />
        <path d="M330 178 l-6 -3 M330 178 l-6 3" stroke={INK} strokeWidth="0.9" />
        <path d="M64 28 l-3 6 M64 28 l3 6" stroke={INK} strokeWidth="0.9" />
      </g>

      {/* 同一曲面在 y = 2 处的另一条切片，用虚线说明「固定其余变量」 */}
      <path
        d={curve2}
        fill="none"
        stroke={MUTED}
        strokeWidth="1.2"
        strokeDasharray="4 4"
        strokeOpacity="0.65"
        className="plate-region"
      />

      <path
        d={curve}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        pathLength={1}
        className="plate-draw"
      />
      <path
        d={tangent}
        fill="none"
        stroke={accent}
        strokeWidth="2"
        pathLength={1}
        className="plate-draw"
        style={{ animationDelay: '220ms' }}
      />

      {/* 截面标记与斜率三角形 */}
      <path
        d={`M${px(x).toFixed(1)} ${py(z0).toFixed(1)} H${px(x + 0.5).toFixed(1)} V${py(z0 + slope * 0.5).toFixed(1)}`}
        fill="none"
        stroke={accent}
        strokeWidth="0.9"
        strokeDasharray="3 3"
        strokeOpacity="0.7"
        className="plate-region"
      />
      <path
        d={`M${px(x).toFixed(1)} ${py(z0).toFixed(1)} V178`}
        fill="none"
        stroke={HAIR}
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <path
        d={`M${px(x).toFixed(1)} ${py(z0).toFixed(1)} H64`}
        fill="none"
        stroke={HAIR}
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <circle
        cx={px(x)}
        cy={py(z0)}
        r="3.6"
        fill={accent}
        stroke={PAPER}
        strokeWidth="1.2"
        className="plate-dot"
      />

      <g className="plate-labels">
        <Label x={70} y={44} anchor="start" size={12} fill={MUTED}>
          y = 2 的切片
        </Label>

        <Label x={328} y={192} anchor="end" size={12}>x</Label>
        <Label x={56} y={35} anchor="end" size={12}>z</Label>
        <Label x={171} y={191} size={12} fill={accent}>1</Label>
        <Label x={279} y={191} size={12}>2</Label>
        <Label x={58} y={130} anchor="end" size={12}>2</Label>
        <Label x={58} y={156} anchor="end" size={12}>1</Label>
        <Label x={54} y={191} anchor="end" size={12}>O</Label>

        <Label x={50} y={209} anchor="start" size={12} fill={accent} mono>
          ∂z/∂x = 2x
        </Label>
        <Label x={310} y={209} anchor="end" size={12} fill={MUTED}>
          固定 y = 1 · 沿 x 求斜率
        </Label>
      </g>
    </>
  )
}

/** 定积分与面积：∫₁⁴ √x dx = 14/3 */
function IntegralPlate({ accent }: { accent: string }) {
  const patternId = `integral-hatch-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const px = (x: number) => 48 + (x / 4.4) * 272
  const py = (y: number) => 182 - (y / 2.4) * 150
  const curve = samplePath(0, 4.3, 80, px, py, Math.sqrt)

  const areaParts: string[] = [`M${px(1).toFixed(1)} ${py(0).toFixed(1)}`]
  for (let i = 0; i <= 48; i += 1) {
    const x = 1 + (3 * i) / 48
    areaParts.push(`L${px(x).toFixed(1)} ${py(Math.sqrt(x)).toFixed(1)}`)
  }
  areaParts.push(`L${px(4).toFixed(1)} ${py(0).toFixed(1)} Z`)

  return (
    <>
      <defs>
        <pattern
          id={patternId}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0 V7" stroke={accent} strokeWidth="1" opacity="0.5" />
        </pattern>
      </defs>

      <g stroke={HAIR} strokeWidth="1">
        <path d="M44 182 H322" />
        <path d="M48 186 V30" />
        <path d="M322 182 l-6 -3 M322 182 l-6 3" stroke={INK} strokeWidth="0.9" />
        <path d="M48 30 l-3 6 M48 30 l3 6" stroke={INK} strokeWidth="0.9" />
      </g>

      <path d={areaParts.join(' ')} fill={accent} fillOpacity="0.06" className="plate-region" />
      <path
        d={areaParts.join(' ')}
        fill={`url(#${patternId})`}
        fillOpacity="0.5"
        className="plate-region"
        style={{ animationDelay: '120ms' }}
      />
      <path
        d={curve}
        fill="none"
        stroke={INK}
        strokeWidth="1.7"
        pathLength={1}
        className="plate-draw"
      />
      <g stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.75">
        <path d={`M${px(1)} ${py(0)} V${py(1).toFixed(1)}`} />
        <path d={`M${px(4)} ${py(0)} V${py(2).toFixed(1)}`} />
      </g>

      <g className="plate-labels">
        <Label x={232} y={56} anchor="start" size={12} fill={INK}>
          y = √x
        </Label>
        <Label x={54} y={48} anchor="start" size={12} fill={accent} mono>
          ∫₁⁴ √x dx
        </Label>
        <Label x={200} y={152} size={12} fill={INK}>
          面积 ≈ 4.67
        </Label>
        <Label x={48} y={195} size={12}>O</Label>
        <Label x={px(1)} y={195} size={12} fill={accent}>1</Label>
        <Label x={px(2)} y={195} size={12}>2</Label>
        <Label x={px(3)} y={195} size={12}>3</Label>
        <Label x={px(4)} y={195} size={12} fill={accent}>4</Label>
        <Label x={42} y={123} anchor="end" size={12}>1</Label>
        <Label x={42} y={61} anchor="end" size={12}>2</Label>
      </g>
    </>
  )
}

/** 线性变换与特征向量：A=[[2,1],[1,2]]，λ=3,1；progress 为变换进度 0→1 */
function EigenPlate({ accent, t = 1 }: { accent: string; t?: number }) {
  const progress = clamp(t, 0, 1)
  const clipId = `eigen-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const cx = 180
  const cy = 116
  const scale = 32
  const px = (x: number) => cx + x * scale
  const py = (y: number) => cy - y * scale
  // M(t) = (1−t)I + tA = [[1+t, t], [t, 1+t]]
  const a = 1 + progress
  const b = progress
  const apply = (x: number, y: number) => ({
    x: a * x + b * y,
    y: b * x + a * y,
  })

  const ellipseParts: string[] = []
  for (let i = 0; i <= 128; i += 1) {
    const theta = (Math.PI * 2 * i) / 128
    const point = apply(Math.cos(theta), Math.sin(theta))
    ellipseParts.push(
      `${i === 0 ? 'M' : 'L'}${px(point.x).toFixed(1)} ${py(point.y).toFixed(1)}`,
    )
  }
  ellipseParts.push('Z')

  // 坐标网格随 M(t) 一起变换，直观看到「格子被拉伸」
  const gridLines: string[] = []
  for (const k of [-2, -1, 1, 2]) {
    const top = apply(k, -3.4)
    const bottom = apply(k, 3.4)
    gridLines.push(
      `M${px(top.x).toFixed(1)} ${py(top.y).toFixed(1)} L${px(bottom.x).toFixed(1)} ${py(bottom.y).toFixed(1)}`,
    )
    const left = apply(-3.4, k)
    const right = apply(3.4, k)
    gridLines.push(
      `M${px(left.x).toFixed(1)} ${py(left.y).toFixed(1)} L${px(right.x).toFixed(1)} ${py(right.y).toFixed(1)}`,
    )
  }

  const vector = apply(1, 0)
  const eigen1 = apply(1, 1)
  const eigen2 = apply(1, -1)

  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <rect x="44" y="28" width="272" height="182" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <path
          d={gridLines.join(' ')}
          fill="none"
          stroke={HAIR}
          strokeWidth="0.8"
          opacity="0.75"
        />
      </g>

      <g stroke={HAIR} strokeWidth="1">
        <path d={`M44 ${cy} H318`} />
        <path d={`M${cx} 30 V206`} />
      </g>
      {/* 特征方向 y=x 与 y=−x：变换前后方向不变 */}
      <g stroke={INK} strokeWidth="0.8" opacity="0.35" strokeDasharray="5 4">
        <path d={`M${px(-2.6).toFixed(1)} ${py(-2.6).toFixed(1)} L${px(2.6).toFixed(1)} ${py(2.6).toFixed(1)}`} />
        <path d={`M${px(-2.6).toFixed(1)} ${py(2.6).toFixed(1)} L${px(2.6).toFixed(1)} ${py(-2.6).toFixed(1)}`} />
      </g>

      <circle cx={cx} cy={cy} r={scale} fill="none" stroke={MUTED} strokeWidth="0.9" strokeDasharray="4 4" opacity="0.7" />
      <path
        d={ellipseParts.join(' ')}
        fill={accent}
        fillOpacity="0.07"
        stroke={accent}
        strokeWidth="1.6"
        pathLength={1}
        className="plate-draw"
      />

      {/* 参考向量 v=(1,0) 及其变换结果 M(t)v */}
      <g stroke={MUTED} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.8">
        <path d={`M${cx} ${cy} L${px(1)} ${py(0)}`} />
      </g>
      <circle cx={px(1)} cy={py(0)} r="2.2" fill={PAPER} stroke={MUTED} strokeWidth="1" />
      <path
        d={`M${cx} ${cy} L${px(vector.x).toFixed(1)} ${py(vector.y).toFixed(1)}`}
        stroke={accent}
        strokeWidth="1.4"
      />
      <circle cx={px(vector.x)} cy={py(vector.y)} r="3" fill={accent} stroke={PAPER} strokeWidth="1.1" />

      {/* 特征向量：方向不变，长度乘对应特征值 */}
      <g stroke={accent} strokeWidth="1" strokeDasharray="4 3" opacity="0.8">
        <path d={`M${cx} ${cy} L${px(eigen1.x).toFixed(1)} ${py(eigen1.y).toFixed(1)}`} />
        <path d={`M${cx} ${cy} L${px(eigen2.x).toFixed(1)} ${py(eigen2.y).toFixed(1)}`} />
      </g>
      <circle cx={px(eigen1.x)} cy={py(eigen1.y)} r="3.4" fill={accent} stroke={PAPER} strokeWidth="1.2" className="plate-dot" />
      <circle cx={px(eigen2.x)} cy={py(eigen2.y)} r="3.2" fill={accent} stroke={PAPER} strokeWidth="1.2" className="plate-dot" />
      <circle cx={cx} cy={cy} r="2.2" fill={INK} />

      <g className="plate-labels">
        <Label x={44} y={36} anchor="start" size={12} fill={MUTED} mono>
          A·v = λv
        </Label>
        <Label x={316} y={36} anchor="end" size={12} fill={INK} mono>
          {`t = ${progress.toFixed(2)}`}
        </Label>
        <Label
          x={Math.min(px(eigen1.x) + 7, 322)}
          y={Math.max(py(eigen1.y) - 7, 18)}
          anchor={px(eigen1.x) > 240 ? 'end' : 'start'}
          size={12}
          fill={accent}
          halo
        >
          {`λ₁ = ${(1 + 2 * progress).toFixed(2)}`}
        </Label>
        <Label
          x={Math.min(px(eigen2.x) + 7, 322)}
          y={Math.min(py(eigen2.y) + 14, 200)}
          anchor={px(eigen2.x) > 240 ? 'end' : 'start'}
          size={12}
          fill={accent}
        >
          λ₂ = 1.00
        </Label>
        <Label x={136} y={80} anchor="end" size={12} fill={MUTED}>
          单位圆
        </Label>
        <Label x={258} y={142} anchor="start" size={12} fill={accent}>
          椭圆
        </Label>
        <Label x={cx - 8} y={cy + 15} anchor="end" size={12} fill={MUTED} mono>
          O
        </Label>
      </g>
    </>
  )
}

/** 正态分布：N(0,1)，±1σ 区间约占 68.3% */
function NormalPlate({ accent }: { accent: string }) {
  const patternId = `normal-hatch-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const px = (x: number) => 180 + x * 38
  const py = (y: number) => 184 - y * 338.1
  const phi = (x: number) => Math.exp(-(x * x) / 2) / Math.sqrt(Math.PI * 2)
  const curve = samplePath(-3.6, 3.6, 96, px, py, phi)

  const shadeParts: string[] = [`M${px(-1).toFixed(1)} ${py(0).toFixed(1)}`]
  for (let i = 0; i <= 40; i += 1) {
    const x = -1 + (2 * i) / 40
    shadeParts.push(`L${px(x).toFixed(1)} ${py(phi(x)).toFixed(1)}`)
  }
  shadeParts.push(`L${px(1).toFixed(1)} ${py(0).toFixed(1)} Z`)

  return (
    <>
      <defs>
        <pattern
          id={patternId}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0 V7" stroke={accent} strokeWidth="1" opacity="0.5" />
        </pattern>
      </defs>

      <g stroke={HAIR} strokeWidth="1">
        <path d="M40 184 H322" />
        <path d="M180 186 V34" />
      </g>

      <path d={shadeParts.join(' ')} fill={accent} fillOpacity="0.06" className="plate-region" />
      <path
        d={shadeParts.join(' ')}
        fill={`url(#${patternId})`}
        fillOpacity="0.5"
        className="plate-region"
        style={{ animationDelay: '120ms' }}
      />
      <path
        d={curve}
        fill="none"
        stroke={INK}
        strokeWidth="1.7"
        pathLength={1}
        className="plate-draw"
      />
      <g stroke={accent} strokeWidth="0.9" strokeDasharray="3 3" opacity="0.8">
        <path d={`M${px(-1)} 184 V${py(phi(-1)).toFixed(1)}`} />
        <path d={`M${px(0)} 184 V${py(phi(0)).toFixed(1)}`} />
        <path d={`M${px(1)} 184 V${py(phi(1)).toFixed(1)}`} />
      </g>

      <g className="plate-labels">
        <Label x={44} y={58} anchor="start" size={12} fill={MUTED} mono>
          N(0, 1)
        </Label>
        <Label x={px(-1)} y={40} size={12} fill={accent}>μ−σ</Label>
        <Label x={px(0)} y={40} size={12} fill={MUTED}>μ</Label>
        <Label x={px(1)} y={40} size={12} fill={accent}>μ+σ</Label>
        <Label x={180} y={150} size={12} fill={INK}>68.3%</Label>
        <Label x={292} y={96} anchor="end" size={12} fill={MUTED}>φ(x)</Label>
        {[-3, -2, -1, 0, 1, 2, 3].map((tick) => (
          <Label key={tick} x={px(tick)} y={197} size={12}>{tick}</Label>
        ))}
      </g>
    </>
  )
}

/** 条件概率：P(A|B)=P(A∩B)/P(B)；b 控制合法事件 B 占样本空间的比例 */
function BayesPlate({ accent, b = 0.45 }: { accent: string; b?: number }) {
  const pb = clamp(b, 0.15, 0.85)
  // 条件概率固定在 0.6，交集大小随 P(B) 等比变化
  const conditional = 0.6
  const patternId = `bayes-hatch-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const crossId = `bayes-cross-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const sx = 52
  const sw = 256
  const sy = 36
  const sh = 148
  const bw = sw * pb
  const bx = 180 - bw / 2
  const edge = bx + bw * conditional
  const inter = bw * conditional

  return (
    <>
      <defs>
        <pattern
          id={patternId}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path d="M0 0 V7" stroke={accent} strokeWidth="1.1" opacity="0.6" />
        </pattern>
        <pattern
          id={crossId}
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <path d="M0 0 V7" stroke={accent} strokeWidth="1.1" opacity="0.7" />
        </pattern>
      </defs>

      <rect
        x={sx}
        y={sy}
        width={sw}
        height={sh}
        fill={PAPER}
        stroke={INK}
        strokeWidth="0.9"
        strokeOpacity="0.55"
      />
      <rect
        x={bx.toFixed(1)}
        y={sy}
        width={bw.toFixed(1)}
        height={sh}
        fill={`url(#${patternId})`}
        className="plate-region"
      />
      <rect
        x={bx.toFixed(1)}
        y={sy}
        width={inter.toFixed(1)}
        height={sh}
        fill={`url(#${crossId})`}
        className="plate-region"
        style={{ animationDelay: '140ms' }}
      />
      <g stroke={accent} strokeWidth="1" strokeDasharray="3 3" opacity="0.85">
        <path d={`M${bx.toFixed(1)} ${sy} V${sy + sh}`} />
        <path d={`M${(bx + bw).toFixed(1)} ${sy} V${sy + sh}`} />
      </g>
      <path
        d={`M${edge.toFixed(1)} ${sy} V${sy + sh}`}
        stroke={INK}
        strokeWidth="0.9"
        opacity="0.5"
      />

      {/* B 用括号标出整个纵向带，避免与填充混淆 */}
      <path
        d={`M${bx.toFixed(1)} 27 V21 H${(bx + bw).toFixed(1)} V27`}
        fill="none"
        stroke={accent}
        strokeWidth="1"
        opacity="0.8"
      />

      <g className="plate-labels">
        <Label x={52} y={14} anchor="start" size={12} fill={INK} mono>
          {`P(B) = ${pb.toFixed(2)}`}
        </Label>
        <Label x={52} y={27} anchor="start" size={12} fill={accent} mono>
          {`P(A∩B) = ${(pb * conditional).toFixed(2)}`}
        </Label>
        <Label x={180} y={14} size={12} fill={accent}>B</Label>
        <Label x={Math.max(sx + 14, bx - 20)} y={64} size={14} fill={INK}>A</Label>
        <Label x={Math.min(sx + sw - 12, bx + bw + 20)} y={64} size={14} fill={INK}>Aᶜ</Label>
        <Label
          x={bx + inter / 2}
          y={inter < 52 ? 58 : 112}
          size={inter < 52 ? 10 : 10.5}
          fill={INK}
          halo
        >
          A∩B
        </Label>
        <Label x={180} y={205} size={12} fill={INK} mono>
          P(A|B) = P(A∩B) / P(B)
        </Label>
      </g>
    </>
  )
}

function Battery({
  x,
  y,
  label,
}: {
  x: number
  y: number
  label: string
}) {
  return (
    <g>
      <path d={`M${x - 8} ${y - 4} H${x + 8}`} stroke={INK} strokeWidth="1.1" />
      <path d={`M${x - 4} ${y + 4} H${x + 4}`} stroke={INK} strokeWidth="1.6" />
      <Label x={x - 12} y={y + 3} anchor="end" size={12} fill={INK}>{label}</Label>
    </g>
  )
}

/** 戴维南等效：线性二端网络 → 电压源串联电阻；r2 为可变负载电阻 */
function TheveninPlate({ accent, r2 = 60 }: { accent: string; r2?: number }) {
  const resistance2 = clamp(r2, 10, 100)
  const resistance1 = 40
  const rth = (resistance1 * resistance2) / (resistance1 + resistance2)
  return (
    <>
      {/* 原网络 */}
      <g stroke={INK} strokeWidth="1.1" fill="none">
        <path d="M40 64 H148" />
        <path d="M40 64 V160" />
        <path d="M40 160 H148" />
        <path d="M148 64 V160" />
        <path d="M148 64 H164" />
        <path d="M148 160 H164" />
      </g>
      <Battery x={40} y={104} label="V" />
      <rect x="82" y="57" width="32" height="14" fill={PAPER} stroke={INK} strokeWidth="1.1" />
      <rect x="141" y="96" width="14" height="32" fill={PAPER} stroke={INK} strokeWidth="1.1" />
      <circle cx="166" cy="64" r="2.4" fill={PAPER} stroke={accent} strokeWidth="1.1" />
      <circle cx="166" cy="160" r="2.4" fill={PAPER} stroke={accent} strokeWidth="1.1" />

      {/* 等效网络 */}
      <g stroke={INK} strokeWidth="1.1" fill="none">
        <path d="M232 64 H300" />
        <path d="M232 64 V160" />
        <path d="M232 160 H300" />
        <path d="M300 64 H318" />
        <path d="M300 160 H318" />
      </g>
      <Battery x={232} y={104} label="Vth" />
      <rect x="262" y="57" width="32" height="14" fill={PAPER} stroke={INK} strokeWidth="1.1" />
      <circle cx="320" cy="64" r="2.4" fill={PAPER} stroke={accent} strokeWidth="1.1" />
      <circle cx="320" cy="160" r="2.4" fill={PAPER} stroke={accent} strokeWidth="1.1" />

      <g className="plate-labels">
        <Label x={192} y={120} size={16} fill={MUTED}>≡</Label>
        <Label x={98} y={50} size={12} fill={INK}>{`R₁ ${resistance1}Ω`}</Label>
        <Label x={164} y={146} anchor="start" size={12} fill={INK}>{`R₂ ${resistance2}Ω`}</Label>
        <Label x={171} y={62} anchor="start" size={12} fill={accent}>a</Label>
        <Label x={171} y={167} anchor="start" size={12} fill={accent}>b</Label>
        <Label x={278} y={50} size={12} fill={INK}>{`Rth ${rth.toFixed(0)}Ω`}</Label>
        <Label x={325} y={62} anchor="start" size={12} fill={accent}>a</Label>
        <Label x={325} y={167} anchor="start" size={12} fill={accent}>b</Label>
        <Label x={98} y={198} size={12} fill={MUTED}>原二端网络</Label>
        <Label x={276} y={198} size={12} fill={MUTED}>戴维南等效</Label>
        <Label x={180} y={214} size={12} fill={MUTED} mono>
          Vth = V·R₂/(R₁+R₂) · Rth = R₁∥R₂
        </Label>
      </g>
    </>
  )
}

/** 基尔霍夫电流定律：I₁ + I₂ = I₃ */
function KclPlate({ accent }: { accent: string }) {
  return (
    <>
      <g stroke={INK} strokeWidth="1.1" fill="none">
        <path d="M42 112 H118" />
        <path d="M130 44 V100" />
        <path d="M142 112 H312" />
      </g>
      {/* 流入 / 流出箭头 */}
      <path d="M118 112 L109 107 L109 117 Z" fill={accent} />
      <path d="M130 100 L125 91 L135 91 Z" fill={accent} />
      <path d="M312 112 L303 107 L303 117 Z" fill={accent} />
      <circle cx="130" cy="112" r="9" fill="none" stroke={accent} strokeWidth="0.9" opacity="0.35" />
      <circle cx="130" cy="112" r="4.4" fill={INK} />

      <g className="plate-labels">
        <Label x={72} y={101} size={12} fill={accent}>I₁</Label>
        <Label x={141} y={64} anchor="start" size={12} fill={accent}>I₂</Label>
        <Label x={250} y={101} size={12} fill={accent}>I₃</Label>
        <Label x={130} y={137} size={12} fill={MUTED}>节点</Label>
        <Label x={180} y={180} size={14} fill={INK}>I₁ + I₂ = I₃</Label>
        <Label x={180} y={200} size={12} fill={MUTED} mono>
          Σ I_in = Σ I_out
        </Label>
      </g>
    </>
  )
}

/** Python 数据处理流程：读取 → 清洗 → 变换 → 输出 */
function PipelinePlate({ accent }: { accent: string }) {
  const steps = [
    { label: '读取', fn: 'read_csv' },
    { label: '清洗', fn: 'dropna' },
    { label: '变换', fn: 'groupby' },
    { label: '输出', fn: 'to_csv' },
  ]
  const width = 64
  const height = 76
  const top = 52

  return (
    <>
      {steps.map((step, index) => {
        const x = 19 + index * 86
        return (
          <g key={step.label}>
            <rect
              x={x}
              y={top}
              width={width}
              height={height}
              rx="3"
              fill={PAPER}
              stroke={HAIR}
              strokeWidth="1.2"
              className="plate-region"
              style={{ animationDelay: `${index * 90}ms` }}
            />
            <path
              d={`M${x + 8} ${top + height - 5} H${x + width - 8}`}
              stroke={accent}
              strokeWidth="1.5"
              pathLength={1}
              className="plate-draw"
              style={{ animationDelay: `${160 + index * 90}ms` }}
            />
            {index < steps.length - 1 && (
              <g stroke={MUTED} strokeWidth="1.1" fill="none">
                <path d={`M${x + width + 4} 90 H${x + width + 18}`} />
                <path
                  d={`M${x + width + 18} 90 l-5 -2.6 M${x + width + 18} 90 l-5 2.6`}
                />
              </g>
            )}
          </g>
        )
      })}

      {/* 数据轨：四个步骤共享同一份数据 */}
      <g stroke={HAIR} strokeWidth="1">
        <path d="M21 152 H339" />
        {steps.map((step, index) => {
          const center = 19 + index * 86 + width / 2
          return (
            <g key={step.label}>
              <path d={`M${center} 152 V158`} />
              <circle cx={center} cy="152" r="2.4" fill={accent} stroke="none" />
            </g>
          )
        })}
      </g>

      <g className="plate-labels">
        {steps.map((step, index) => {
          const x = 19 + index * 86
          return (
            <g key={step.label}>
              <Label x={x + width / 2} y={top - 10} size={12} fill={MUTED} mono>
                {String(index + 1).padStart(2, '0')}
              </Label>
              <Label x={x + width / 2} y={top + 34} size={12} fill={INK}>
                {step.label}
              </Label>
              <Label x={x + width / 2} y={top + 50} size={9.5} fill={MUTED} mono>
                {step.fn}
              </Label>
            </g>
          )
        })}
        <Label x={180} y={180} size={12} fill={MUTED}>
          同一份数据沿固定步骤流转
        </Label>
        <Label x={180} y={202} size={12} fill={accent} mono>
          input ──▶ output
        </Label>
      </g>
    </>
  )
}

export function KnowledgePlate({
  plateId,
  detail = true,
  className,
  params,
}: KnowledgePlateProps) {
  const def = KNOWLEDGE_PLATES[plateId]
  const accent = def.accent

  let content: ReactNode = null
  switch (plateId) {
    case 'derivative':
      content = <DerivativePlate accent={accent} />
      break
    case 'partial':
      content = <PartialPlate accent={accent} x0={params?.partialX} />
      break
    case 'integral':
      content = <IntegralPlate accent={accent} />
      break
    case 'eigen':
      content = <EigenPlate accent={accent} t={params?.eigenT} />
      break
    case 'normal':
      content = <NormalPlate accent={accent} />
      break
    case 'bayes':
      content = <BayesPlate accent={accent} b={params?.bayesB} />
      break
    case 'thevenin':
      content = <TheveninPlate accent={accent} r2={params?.theveninR2} />
      break
    case 'kcl':
      content = <KclPlate accent={accent} />
      break
    case 'pipeline':
      content = <PipelinePlate accent={accent} />
      break
  }

  return (
    <svg
      viewBox="0 0 360 220"
      role="img"
      aria-label={`${def.family} · ${def.title}`}
      className={cn('plate-svg block h-full w-full', !detail && 'is-thumb', className)}
      preserveAspectRatio="xMidYMid meet"
    >
      {content}
    </svg>
  )
}
