/**
 * 动态科学模型：公共类型
 * ----------------------
 * 模型只做理论教学演示，不涉及真实带电操作或接线实验。
 */

import type { ComponentType } from 'react'
import type { KnowledgeSubject } from '../data/knowledge/types'

export type ModelId =
  // 高等数学
  | 'calc-function-family'
  | 'calc-limit'
  | 'calc-important-limit'
  | 'calc-equivalent'
  | 'calc-secant'
  | 'calc-tangent'
  | 'calc-extrema'
  | 'calc-chain'
  | 'calc-riemann'
  | 'calc-ftc'
  | 'calc-taylor'
  | 'calc-partial'
  // 线性代数
  | 'la-vector-add'
  | 'la-dot-projection'
  | 'la-matrix-transform'
  | 'la-determinant'
  | 'la-eigen'
  | 'la-linear-system'
  // 概率论与数理统计
  | 'prob-conditional'
  | 'prob-bayes'
  | 'prob-binomial'
  | 'prob-normal'
  | 'prob-least-squares'
  // 电工电子与电路基础
  | 'cir-ohms-law'
  | 'cir-series-parallel'
  | 'cir-rc-charge'
  | 'cir-rl-current'
  | 'cir-ac-wave'
  | 'cir-phasor'
  | 'cir-thevenin'
  // 电气自动化
  | 'auto-open-closed-loop'
  | 'auto-pid'
  | 'auto-first-order'
  // 大学物理
  | 'phy-projectile'
  | 'phy-shm'
  | 'phy-wave'
  | 'phy-spring-energy'
  // 计算机与 Python
  | 'py-assignment'
  | 'py-branch'
  | 'py-loop'
  | 'py-list-index'
  | 'py-sorting'
  // 经济学
  | 'eco-supply-demand'
  | 'eco-curve-shift'
  | 'eco-elasticity'
  | 'eco-ppf'
  | 'fin-compound'
  // 管理学与会计学
  | 'acc-identity'
  | 'acc-double-entry'
  | 'acc-cvp'
  | 'mgmt-pdca'
  // 化学与生物学
  | 'chem-atom'
  | 'chem-bond'
  | 'bio-cell'
  | 'bio-mitosis'
  | 'bio-dna'
  | 'bio-mendel'
  // 心理学与教育学
  | 'psy-forgetting'
  | 'psy-working-memory'
  | 'psy-conditioning'
  | 'edu-bloom'
  // 法学与哲学
  | 'law-legal-relation'
  | 'phil-syllogism'
  | 'logic-truth-table'
  | 'logic-conditions'
  // 历史与文学
  | 'hist-timeline'
  | 'lit-narrative'
  | 'lit-rhetoric'
  // 艺术与设计
  | 'art-rgb-cmy'
  | 'art-hsb'
  // 农学与环境
  | 'env-food-chain'
  | 'env-carbon-cycle'
  | 'env-population'

export interface ModelMeta {
  id: ModelId
  /** 模型编号，如 M-01 */
  folio: string
  title: string
  family: KnowledgeSubject
  /** 图版上标注的核心关系，必须成立 */
  formula: string
  /** 图注：这张模型在讲什么 */
  caption: string
  /** 模型假设与适用条件 */
  assumptions: string
  accent: string
  keywords: string[]
  /** 操作提示：告诉用户怎样调参、怎样拖动 */
  hint?: string
  /** 图中是否存在可直接拖动的对象 */
  drag?: boolean
}

export interface ModelProps {
  meta: ModelMeta
  /** 紧凑模式：用于术语卡等小尺寸场景 */
  compact?: boolean
}

export type ModelComponent = ComponentType<ModelProps>
