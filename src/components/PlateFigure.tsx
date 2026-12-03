import { useId, useState } from 'react'
import { KnowledgePlate, type PlateParams } from './KnowledgePlate'
import { KNOWLEDGE_PLATES, type PlateId } from '../lib/knowledgePlates'
import { cn } from '../lib/utils'

interface PlateFigureProps {
  plateId: PlateId
  className?: string
  /** 紧凑模式用于卡片与浮层，缩小控件字号 */
  compact?: boolean
}

type Interaction = 'partial' | 'eigen' | 'bayes' | 'thevenin'

function isInteractive(plateId: PlateId): plateId is Interaction {
  return (
    plateId === 'partial' ||
    plateId === 'eigen' ||
    plateId === 'bayes' ||
    plateId === 'thevenin'
  )
}

/**
 * 科学图版 + 单一核心交互控件。
 * 默认状态本身就是完整、可独立阅读的图解，滑块只用于探索参数变化。
 */
export function PlateFigure({ plateId, className, compact = false }: PlateFigureProps) {
  const accent = KNOWLEDGE_PLATES[plateId].accent
  const inputId = useId()
  // 四类图版各自保留默认「教科书状态」
  const [partialX, setPartialX] = useState(1)
  const [eigenT, setEigenT] = useState(1)
  const [bayesB, setBayesB] = useState(0.45)
  const [theveninR2, setTheveninR2] = useState(60)

  const params: PlateParams = {
    partialX,
    eigenT,
    bayesB,
    theveninR2,
  }

  let control: {
    label: string
    value: string
    hint: string
    min: number
    max: number
    step: number
    current: number
    onChange: (value: number) => void
  } | null = null

  if (plateId === 'partial') {
    const z = partialX * partialX + 1
    control = {
      label: '切点横坐标 x₀',
      value: `x₀ = ${partialX.toFixed(2)}`,
      hint: `z = x₀² + 1 = ${z.toFixed(2)}；切线斜率 ∂z/∂x = 2x₀ = ${(2 * partialX).toFixed(2)}`,
      min: 0.3,
      max: 2,
      step: 0.05,
      current: partialX,
      onChange: setPartialX,
    }
  } else if (plateId === 'eigen') {
    control = {
      label: '变换进度 t',
      value: `t = ${eigenT.toFixed(2)}`,
      hint: `λ₁ = ${(1 + 2 * eigenT).toFixed(2)}，λ₂ = 1.00；特征方向在变换中保持不动。`,
      min: 0,
      max: 1,
      step: 0.01,
      current: eigenT,
      onChange: setEigenT,
    }
  } else if (plateId === 'bayes') {
    control = {
      label: '合法事件占比 P(B)',
      value: `P(B) = ${bayesB.toFixed(2)}`,
      hint: `P(A∩B) = ${(bayesB * 0.6).toFixed(2)}；P(A|B) = 0.60 保持不变，交集随 P(B) 等比缩放。`,
      min: 0.15,
      max: 0.85,
      step: 0.01,
      current: bayesB,
      onChange: setBayesB,
    }
  } else if (plateId === 'thevenin') {
    const vth = (12 * theveninR2) / (40 + theveninR2)
    const rth = (40 * theveninR2) / (40 + theveninR2)
    control = {
      label: '负载电阻 R₂',
      value: `R₂ = ${theveninR2} Ω`,
      hint: `Vth = ${vth.toFixed(2)} V，Rth = ${rth.toFixed(2)} Ω；仅适用于线性二端网络，含受控源需另行求等效。`,
      min: 10,
      max: 100,
      step: 1,
      current: theveninR2,
      onChange: setTheveninR2,
    }
  }

  return (
    <div className={cn('w-full', className)}>
      <div
        className="relative overflow-hidden border border-ink/20"
        style={{ backgroundColor: 'rgba(251,248,240,0.6)' }}
      >
        <div className="aspect-[18/11] w-full">
          <KnowledgePlate plateId={plateId} params={params} />
        </div>
      </div>

      {control && isInteractive(plateId) && (
        <div className="border-x border-b border-ink/20 bg-surface/70 px-3 py-2.5">
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor={inputId}
              className={cn(
                'font-medium tracking-wide text-ink/65',
                compact ? 'text-[10.5px]' : 'text-[11px]',
              )}
            >
              {control.label}
            </label>
            <output
              htmlFor={inputId}
              className={cn(
                'font-mono tabular-nums text-ink',
                compact ? 'text-[10.5px]' : 'text-[11.5px]',
              )}
            >
              {control.value}
            </output>
          </div>
          <input
            id={inputId}
            type="range"
            aria-label={control.label}
            min={control.min}
            max={control.max}
            step={control.step}
            value={control.current}
            onChange={(event) => control?.onChange(Number(event.target.value))}
            className="atlas-range mt-2 w-full"
            style={{ accentColor: accent }}
          />
          <p
            className={cn(
              'mt-1.5 leading-relaxed text-ink/55',
              compact ? 'text-[10px]' : 'text-[11px]',
            )}
          >
            {control.hint}
          </p>
        </div>
      )}
    </div>
  )
}
