/**
 * 艺术与设计动态模型（M-69 ~ M-70）
 * 色彩由 RGB / HSV 标准公式计算，纯 SVG，无动画。
 */

import { useState } from 'react'
import type { ReactNode } from 'react'
import { Choice, FIG_H, FIG_W, ModelFrame, Slider } from '../ui'
import { clamp, fmt } from '../math'
import type { ModelComponent, ModelId, ModelProps } from '../types'

const W = FIG_W
const H = FIG_H
const INK = '#1A1A1A'
const BLUE = '#002FA7'
const MUTED = 'rgba(26,26,26,0.66)'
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

function toHex(channel: number): string {
  return Math.round(clamp(channel, 0, 255))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase()
}

function rgbHex(r: number, g: number, b: number): string {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

/** HSV → RGB，h ∈ [0,360)，s、v ∈ [0,1]，返回 0–255 */
function hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
  const hue = ((h % 360) + 360) % 360
  const sector = hue / 60
  const chroma = v * s
  const x = chroma * (1 - Math.abs((sector % 2) - 1))
  const m = v - chroma
  let rp = 0
  let gp = 0
  let bp = 0
  if (sector < 1) {
    rp = chroma
    gp = x
  } else if (sector < 2) {
    rp = x
    gp = chroma
  } else if (sector < 3) {
    gp = chroma
    bp = x
  } else if (sector < 4) {
    gp = x
    bp = chroma
  } else if (sector < 5) {
    rp = x
    bp = chroma
  } else {
    rp = chroma
    bp = x
  }
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  }
}

/* ---------------------------------------------------------------- M-69 */
type ColorMode = 'rgb' | 'cmy'

const CIRCLE_CENTERS = [
  { x: 124, y: 104 },
  { x: 188, y: 104 },
  { x: 156, y: 160 },
]

function ArtRgbCmy({ meta, compact }: ModelProps) {
  const [mode, setMode] = useState<ColorMode>('rgb')
  const [first, setFirst] = useState(80)
  const [second, setSecond] = useState(45)
  const [third, setThird] = useState(30)
  const values = [first, second, third]
  const setters = [setFirst, setSecond, setThird]

  const composed =
    mode === 'rgb'
      ? { r: Math.round(first * 2.55), g: Math.round(second * 2.55), b: Math.round(third * 2.55) }
      : {
          r: Math.round(255 * (1 - first / 100)),
          g: Math.round(255 * (1 - second / 100)),
          b: Math.round(255 * (1 - third / 100)),
        }
  const hex = rgbHex(composed.r, composed.g, composed.b)
  const labels = mode === 'rgb' ? ['红 R', '绿 G', '蓝 B'] : ['青 C', '品红 M', '黄 Y']
  const short = mode === 'rgb' ? ['R', 'G', 'B'] : ['C', 'M', 'Y']
  const fills = mode === 'rgb' ? ['#FF0000', '#00FF00', '#0000FF'] : ['#00FFFF', '#FF00FF', '#FFFF00']
  const blend = mode === 'rgb' ? 'screen' : 'multiply'
  const reset = () => {
    setMode('rgb')
    setFirst(80)
    setSecond(45)
    setThird(30)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Choice
            label="颜色模型"
            value={mode}
            options={[
              { value: 'rgb', label: 'RGB 加色' },
              { value: 'cmy', label: 'CMYK 减色' },
            ]}
            onChange={setMode}
          />
          {labels.map((label, index) => (
            <Slider
              key={label}
              label={label}
              value={values[index]}
              min={0}
              max={100}
              step={1}
              onChange={setters[index]}
            />
          ))}
        </>
      }
      readouts={[
        { label: '颜色模型', value: mode === 'rgb' ? 'RGB（加色）' : 'CMY（减色）' },
        { label: 'HEX', value: hex },
        { label: 'RGB', value: `${composed.r}, ${composed.g}, ${composed.b}` },
        { label: '通道', value: `${fmt(first, 0)} / ${fmt(second, 0)} / ${fmt(third, 0)}` },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        <Label x={36} y={38} size={12} bold>
          {mode === 'rgb' ? '加色法：R + G + B → 白' : '减色法：C + M + Y → 黑'}
        </Label>
        {!compact && (
          <Label x={36} y={54} color={MUTED} size={9.5}>
            {mode === 'rgb' ? '色光叠加越叠越亮（屏幕）' : '色料叠加越叠越暗（印刷）'}
          </Label>
        )}
        <g style={{ mixBlendMode: blend }}>
          {CIRCLE_CENTERS.map((center, index) => (
            <circle
              key={`circle-${short[index]}`}
              cx={center.x}
              cy={center.y}
              r={52}
              fill={fills[index]}
              opacity={0.78}
            />
          ))}
        </g>
        {CIRCLE_CENTERS.map((center, index) => (
          <Label key={`tag-${short[index]}`} x={center.x} y={center.y + 4} anchor="middle" bold size={12} color={INK}>
            {short[index]}
          </Label>
        ))}
        <Label x={36} y={230} color={MUTED} size={9.5}>
          三色叠加仅为示意
        </Label>
        <Label x={36} y={244} color={MUTED} size={9.5}>
          理论近似，非色彩管理结果
        </Label>

        <rect x={286} y={44} width={190} height={112} fill={hex} stroke={INK} strokeWidth={1.6} />
        <Label x={381} y={176} anchor="middle" bold size={14}>
          {hex}
        </Label>
        <Label x={381} y={194} anchor="middle" color={MUTED} size={10}>
          RGB（{composed.r}, {composed.g}, {composed.b}）
        </Label>
        <Label x={381} y={212} anchor="middle" color={MUTED} size={10}>
          {mode === 'rgb' ? 'RGB 加色合成' : `C${fmt(first, 0)} M${fmt(second, 0)} Y${fmt(third, 0)}`}
        </Label>
        <Label x={381} y={232} anchor="middle" color={BLUE} size={9.5}>
          {mode === 'rgb' ? '红 + 绿 + 蓝' : '青 + 品红 + 黄'}
        </Label>
      </svg>
    </ModelFrame>
  )
}

/* ---------------------------------------------------------------- M-70 */
function wedgePath(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  start: number,
  end: number,
): string {
  const point = (radius: number, angle: number) =>
    `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`
  return (
    `M${point(outer, start)}` +
    `A${outer},${outer} 0 0 1 ${point(outer, end)}` +
    `L${point(inner, end)}` +
    `A${inner},${inner} 0 0 0 ${point(inner, start)}Z`
  )
}

function ArtHsb({ meta, compact }: ModelProps) {
  const [hue, setHue] = useState(210)
  const [saturation, setSaturation] = useState(70)
  const [brightness, setBrightness] = useState(85)
  const rgb = hsvToRgb(hue, saturation / 100, brightness / 100)
  const complement = hsvToRgb(hue + 180, saturation / 100, brightness / 100)
  const hex = rgbHex(rgb.r, rgb.g, rgb.b)
  const complementHex = rgbHex(complement.r, complement.g, complement.b)
  const cx = 150
  const cy = 132
  const outer = 76
  const inner = 54
  const angleOf = (value: number) => ((value % 360) * Math.PI) / 180 - Math.PI / 2
  const mainAngle = angleOf(hue)
  const oppositeAngle = angleOf(hue + 180)
  const mainPoint = { x: cx + 64 * Math.cos(mainAngle), y: cy + 64 * Math.sin(mainAngle) }
  const oppositePoint = { x: cx + 64 * Math.cos(oppositeAngle), y: cy + 64 * Math.sin(oppositeAngle) }
  const reset = () => {
    setHue(210)
    setSaturation(70)
    setBrightness(85)
  }

  return (
    <ModelFrame
      meta={meta}
      compact={compact}
      onReset={reset}
      controls={
        <>
          <Slider label="色相 H" value={hue} min={0} max={360} step={1} unit="°" onChange={setHue} />
          <Slider label="饱和度 S" value={saturation} min={0} max={100} step={1} unit="%" onChange={setSaturation} />
          <Slider label="明度 B" value={brightness} min={0} max={100} step={1} unit="%" onChange={setBrightness} />
        </>
      }
      readouts={[
        { label: 'HEX', value: hex },
        { label: 'H', value: `${fmt(hue, 0)}°` },
        { label: 'S / B', value: `${fmt(saturation, 0)}% / ${fmt(brightness, 0)}%` },
        { label: 'RGB', value: `${rgb.r}, ${rgb.g}, ${rgb.b}` },
        { label: '互补色', value: complementHex },
      ]}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={meta.title}>
        {Array.from({ length: 60 }, (_, index) => {
          const start = angleOf(index * 6)
          const end = angleOf((index + 1) * 6)
          const color = hsvToRgb(index * 6 + 3, 1, 1)
          return (
            <path
              key={`wedge-${index}`}
              d={wedgePath(cx, cy, outer, inner, start, end)}
              fill={rgbHex(color.r, color.g, color.b)}
              stroke={PAPER}
              strokeWidth={0.4}
            />
          )
        })}
        <circle cx={cx} cy={cy} r={inner - 2} fill={PAPER} />
        <text x={cx} y={cy + 4} textAnchor="middle" fontFamily={MONO} fontSize={12} fontWeight={600} fill={INK}>
          HSB
        </text>
        <line
          x1={mainPoint.x}
          y1={mainPoint.y}
          x2={oppositePoint.x}
          y2={oppositePoint.y}
          stroke={INK}
          strokeWidth={1}
          strokeDasharray="3 3"
        />
        <circle cx={mainPoint.x} cy={mainPoint.y} r={8} fill={hex} stroke={PAPER} strokeWidth={2.4} />
        <circle cx={mainPoint.x} cy={mainPoint.y} r={8} fill="none" stroke={INK} strokeWidth={1} />
        <circle cx={oppositePoint.x} cy={oppositePoint.y} r={6} fill={complementHex} stroke={PAPER} strokeWidth={2} />
        <circle cx={oppositePoint.x} cy={oppositePoint.y} r={6} fill="none" stroke={INK} strokeWidth={1} />
        {!compact && (
          <>
            <Label x={cx} y={42} anchor="middle" color={MUTED} size={9}>
              0°
            </Label>
            <Label x={238} y={cy + 3} anchor="start" color={MUTED} size={9}>
              90°
            </Label>
            <Label x={cx} y={230} anchor="middle" color={MUTED} size={9}>
              180°
            </Label>
            <Label x={62} y={cy + 3} anchor="end" color={MUTED} size={9}>
              270°
            </Label>
            <Label x={36} y={244} color={MUTED} size={9.5}>
              色相环对角为互补色（H + 180°）
            </Label>
          </>
        )}

        <rect x={286} y={46} width={180} height={100} fill={hex} stroke={INK} strokeWidth={1.6} />
        <Label x={376} y={166} anchor="middle" bold size={14}>
          {hex}
        </Label>
        <Label x={376} y={184} anchor="middle" color={MUTED} size={10}>
          RGB（{rgb.r}, {rgb.g}, {rgb.b}）
        </Label>
        <Label x={376} y={202} anchor="middle" color={MUTED} size={10}>
          H {fmt(hue, 0)}° · S {fmt(saturation, 0)}% · B {fmt(brightness, 0)}%
        </Label>
        <rect x={286} y={212} width={58} height={30} fill={complementHex} stroke={INK} strokeWidth={1.2} />
        <Label x={354} y={226} color={MUTED} size={9.5}>
          互补色
        </Label>
        <Label x={354} y={240} bold size={10}>
          {complementHex}
        </Label>
      </svg>
    </ModelFrame>
  )
}

export const COMPONENTS: Partial<Record<ModelId, ModelComponent>> = {
  'art-rgb-cmy': ArtRgbCmy,
  'art-hsb': ArtHsb,
}
