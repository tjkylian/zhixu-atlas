/**
 * 按学科分组懒加载动态模型；不可见时不挂载，避免持续动画。
 */

import { useEffect, useState } from 'react'
import type { ModelComponent, ModelId } from './types'
import { MODEL_GROUP_OF, MODEL_META, type ModelGroupKey } from './catalog'

type GroupModule = {
  COMPONENTS: Partial<Record<ModelId, ModelComponent>>
}

const GROUP_LOADERS: Record<ModelGroupKey, () => Promise<GroupModule>> = {
  calculus: () => import('./groups/calculus'),
  'linear-algebra': () => import('./groups/linearAlgebra'),
  probability: () => import('./groups/probability'),
  circuits: () => import('./groups/circuits'),
  automation: () => import('./groups/automation'),
  physics: () => import('./groups/physics'),
  python: () => import('./groups/python'),
  economics: () => import('./groups/economics'),
  management: () => import('./groups/management'),
  biology: () => import('./groups/biology'),
  psychology: () => import('./groups/psychology'),
  humanities: () => import('./groups/humanities'),
  design: () => import('./groups/design'),
  agriculture: () => import('./groups/agriculture'),
}

const groupCache = new Map<ModelGroupKey, Promise<GroupModule>>()

function loadGroup(key: ModelGroupKey): Promise<GroupModule> {
  const cached = groupCache.get(key)
  if (cached) return cached
  const promise = GROUP_LOADERS[key]()
  groupCache.set(key, promise)
  return promise
}

export function ModelHost({
  modelId,
  compact = false,
}: {
  modelId: ModelId
  compact?: boolean
}) {
  const meta = MODEL_META[modelId]
  const [Component, setComponent] = useState<ModelComponent | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    setComponent(null)
    setFailed(false)
    loadGroup(MODEL_GROUP_OF[modelId])
      .then((module) => {
        if (!alive) return
        setComponent(() => module.COMPONENTS[modelId] ?? null)
      })
      .catch(() => {
        if (alive) setFailed(true)
      })
    return () => {
      alive = false
    }
  }, [modelId])

  if (failed) {
    return (
      <div className="border-2 border-ink bg-surface px-3 py-6 text-center text-[14px] text-ink-soft">
        模型加载失败，请刷新页面重试。
      </div>
    )
  }

  if (!Component) {
    return (
      <div
        className="border-2 border-ink bg-surface px-3 py-6"
        aria-busy="true"
        aria-label={`正在加载 ${meta.title}`}
      >
        <p className="text-[13px] text-ink-muted">
          {meta.folio} · 正在载入动态模型
        </p>
        <div className="mt-2 h-24 animate-pulse bg-ink/5" />
      </div>
    )
  }

  return <Component meta={meta} compact={compact} />
}
