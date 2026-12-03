/**
 * 本地概念词库
 * ------------
 * 用于在笔记正文中自动识别常见学科术语，并为知识卡片提供简明定义。
 * 遵循「优先准确率」原则：只收录专业术语，不收录普通词语。
 *
 * 部分术语只登记名称与学科、不写定义（definition 为空）：
 * 点击后会走公开百科查询，查询结果缓存到 IndexedDB。
 */

import type { KnowledgeConcept } from '../data/knowledge/types'
import { KNOWLEDGE_BASE } from '../data/knowledge'
import {
  PUBLIC_BY_KEY,
  PUBLIC_CONCEPT_INDEX,
} from '../data/knowledge/public'

/** 词库学科名：随公共知识图鉴扩展为任意已登记学科 */
export type GlossarySubject = string

export interface GlossaryEntry {
  /** 稳定键，用于卡片定位与缓存主键 */
  key: string
  /** 卡片与正文中展示的标准名称 */
  name: string
  /** 正文中允许识别的别名（不参与卡片标题展示） */
  aliases?: string[]
  subject: GlossarySubject
  /** 简明定义；缺省时点击后才联网查询 */
  definition?: string
  /** 核心公式（仅在适用时提供） */
  formula?: string
  /** 常用英文名称 */
  english?: string
  /** 公式适用条件 */
  conditions?: string
  /** 常见误区 */
  pitfalls?: string
  /** 对应动态模型 ID */
  modelId?: string
  /** 是否来自系统内置知识库 */
  builtIn?: boolean
  /** 相关概念（名称，可点击跳转到词库中的对应条目） */
  related?: string[]
  /** 来源名称与链接；本地定义的条目只作为可核对的延伸阅读 */
  sourceName?: string
  sourceUrl?: string
}

function wiki(title: string): string {
  return `https://zh.wikipedia.org/wiki/${encodeURIComponent(title)}`
}

const WIKI = '中文维基百科'

const LEGACY_GLOSSARY: GlossaryEntry[] = [
  // ---------- 高等数学 ----------
  {
    key: 'pythagorean-theorem',
    name: '勾股定理',
    aliases: ['毕达哥拉斯定理', '商高定理'],
    subject: '高等数学',
    definition:
      '直角三角形两条直角边长的平方和等于斜边长的平方，是平面几何的基本定理之一。',
    formula: 'a² + b² = c²（a、b 为直角边，c 为斜边）',
    related: ['余弦定理'],
    sourceName: WIKI,
    sourceUrl: wiki('勾股定理'),
  },
  {
    key: 'derivative',
    name: '导数',
    aliases: ['微商'],
    subject: '高等数学',
    definition:
      '函数在某点处函数值增量与自变量增量之比在增量趋于零时的极限，描述该点处的瞬时变化率。',
    formula: "f′(x₀) = lim(Δx→0) [f(x₀+Δx) − f(x₀)] / Δx",
    related: ['极限', '微分', '积分'],
    sourceName: WIKI,
    sourceUrl: wiki('导数'),
  },
  {
    key: 'limit',
    name: '极限',
    subject: '高等数学',
    definition:
      '当自变量无限趋近于某一点（或趋于无穷）时，函数值（或数列项）无限趋近的确定数值。',
    formula: 'lim(x→x₀) f(x) = A',
    related: ['导数', '级数'],
    sourceName: WIKI,
    sourceUrl: wiki('极限'),
  },
  {
    key: 'differential',
    name: '微分',
    subject: '高等数学',
    definition:
      '函数增量中关于自变量增量的线性主部，用于近似描述函数的局部变化。',
    formula: 'dy = f′(x) dx',
    related: ['导数', '积分', '全微分'],
    sourceName: WIKI,
    sourceUrl: wiki('微分'),
  },
  {
    key: 'integral',
    name: '积分',
    subject: '高等数学',
    definition:
      '微分的逆运算，分为不定积分与定积分，用于求原函数或计算累积量。',
    formula: '∫ f(x) dx = F(x) + C（F′(x) = f(x)）',
    related: ['导数', '定积分', '不定积分'],
    sourceName: WIKI,
    sourceUrl: wiki('积分'),
  },
  {
    key: 'definite-integral',
    name: '定积分',
    subject: '高等数学',
    definition:
      '函数在给定区间上对分割求和后取极限得到的数值，几何上表示曲边梯形的有向面积。',
    formula: '∫ₐᵇ f(x) dx = lim(n→∞) Σ f(ξᵢ) Δxᵢ',
    related: ['积分', '不定积分', '牛顿-莱布尼茨公式'],
    sourceName: WIKI,
    sourceUrl: wiki('定积分'),
  },
  {
    key: 'indefinite-integral',
    name: '不定积分',
    subject: '高等数学',
    definition: '函数在某一区间上所有原函数构成的集合。',
    formula: '∫ f(x) dx = F(x) + C',
    related: ['积分', '定积分'],
    sourceName: WIKI,
    sourceUrl: wiki('不定积分'),
  },
  {
    key: 'partial-derivative',
    name: '偏导数',
    subject: '高等数学',
    definition:
      '多元函数对其中一个自变量求导、其余自变量保持不变时得到的导数。',
    formula: '∂z/∂x = lim(Δx→0) [f(x+Δx, y) − f(x, y)] / Δx',
    related: ['全微分', '导数'],
    sourceName: WIKI,
    sourceUrl: wiki('偏导数'),
  },
  {
    key: 'total-differential',
    name: '全微分',
    subject: '高等数学',
    definition:
      '多元函数可微时，函数增量关于各自变量增量的线性主部。',
    formula: 'dz = (∂z/∂x) dx + (∂z/∂y) dy',
    related: ['偏导数', '微分'],
    sourceName: WIKI,
    sourceUrl: wiki('全微分'),
  },
  {
    key: 'lagrange-mean-value',
    name: '拉格朗日中值定理',
    aliases: ['拉格朗日定理'],
    subject: '高等数学',
    definition:
      '若函数在闭区间上连续、在开区间内可导，则区间内至少存在一点，使函数值与区间长度之积等于该点导数与区间长度之积。',
    formula: 'f(b) − f(a) = f′(ξ)(b − a)，ξ ∈ (a, b)',
    related: ['导数', '洛必达法则'],
    sourceName: WIKI,
    sourceUrl: wiki('拉格朗日中值定理'),
  },
  {
    key: 'lhopital-rule',
    name: '洛必达法则',
    aliases: ['洛必达'],
    subject: '高等数学',
    definition:
      '求 0/0 或 ∞/∞ 型未定式极限时，在满足条件的情况下可对分子、分母分别求导后再求极限。',
    formula: 'lim f(x)/g(x) = lim f′(x)/g′(x)',
    related: ['极限', '导数'],
    sourceName: WIKI,
    sourceUrl: wiki('洛必达法则'),
  },
  {
    key: 'important-limit',
    name: '重要极限',
    aliases: ['两个重要极限'],
    subject: '高等数学',
    definition:
      '微积分中反复使用的两个极限：当 x→0 时 sin x / x 趋于 1；(1+x)^(1/x) 趋于自然常数 e。',
    formula: 'lim(x→0) sin x / x = 1；lim(x→0) (1+x)^(1/x) = e',
    related: ['极限', '等价无穷小'],
  },
  {
    key: 'equivalent-infinitesimal',
    name: '等价无穷小',
    aliases: ['等价无穷小替换'],
    subject: '高等数学',
    definition:
      '当 x→0 时，若两个无穷小之比的极限为 1，则称它们等价；在乘除运算中可用等价无穷小替换以简化极限。',
    formula:
      '\\sin x \\sim x,\\quad \\tan x \\sim x,\\quad \\ln(1+x) \\sim x,\\quad 1-\\cos x \\sim \\frac{x^2}{2}\\quad (x\\to 0)',
    related: ['极限', '重要极限'],
  },
  {
    key: 'composite-derivative',
    name: '复合函数求导',
    aliases: ['链式法则'],
    subject: '高等数学',
    definition:
      '若 y=f(u)、u=g(x)，则复合函数 y=f(g(x)) 的导数等于外层导数乘以内层导数。',
    formula: 'dy/dx = f′(g(x))·g′(x)',
    related: ['导数'],
  },
  {
    key: 'eigenvector',
    name: '特征向量',
    aliases: ['特征值', '特征空间'],
    subject: '高等数学',
    definition:
      '对方阵 A，若存在非零向量 v 使 Av = λv，则 λ 为特征值、v 为对应的特征向量；它表示线性变换中方向保持不变的向量。',
    formula: 'A v = λ v（v ≠ 0）',
    related: ['矩阵'],
  },
  {
    key: 'conditional-probability',
    name: '条件概率',
    subject: '高等数学',
    definition:
      '在事件 B 已发生的条件下事件 A 发生的概率，等于 A 与 B 同时发生的概率除以 B 的概率。',
    formula: 'P(A|B) = P(A∩B) / P(B)（P(B) > 0）',
    related: ['全概率公式', '贝叶斯公式'],
  },
  {
    key: 'taylor-formula',
    name: '泰勒公式',
    subject: '高等数学',
    definition:
      '用函数在某点的各阶导数构造多项式来近似该函数，并给出近似误差（余项）。',
    formula: 'f(x) = Σ f⁽ⁿ⁾(x₀)/n! · (x − x₀)ⁿ + Rₙ(x)',
    related: ['导数', '麦克劳林公式'],
    sourceName: WIKI,
    sourceUrl: wiki('泰勒公式'),
  },
  {
    key: 'series',
    name: '级数',
    subject: '高等数学',
    definition:
      '将数列各项依次相加的形式；其部分和数列收敛时称该级数收敛。',
    formula: 'Σ(n=1→∞) aₙ = a₁ + a₂ + a₃ + …',
    related: ['极限', '傅里叶级数'],
    sourceName: WIKI,
    sourceUrl: wiki('级数'),
  },
  {
    key: 'fourier-transform',
    name: '傅里叶变换',
    subject: '高等数学',
    definition:
      '将满足条件的时域函数分解为不同频率正弦、余弦分量的叠加，用于频域分析。',
    formula: 'F(ω) = ∫ f(t) e^(−jωt) dt',
    related: ['傅里叶级数', '拉普拉斯变换'],
    sourceName: WIKI,
    sourceUrl: wiki('傅里叶变换'),
  },
  {
    key: 'laplace-transform',
    name: '拉普拉斯变换',
    aliases: ['拉氏变换'],
    subject: '高等数学',
    definition:
      '将时间域函数变换到复频域，用于求解线性微分方程与分析系统稳定性。',
    formula: 'F(s) = ∫₀^∞ f(t) e^(−st) dt',
    related: ['傅里叶变换', '微分'],
    sourceName: WIKI,
    sourceUrl: wiki('拉普拉斯变换'),
  },

  // ---------- 电工电子 / 电路基础 ----------
  {
    key: 'ohms-law',
    name: '欧姆定律',
    subject: '电工电子',
    definition:
      '导体中的电流与两端电压成正比、与电阻成反比（在温度等条件不变时成立）。',
    formula: 'I = U / R',
    related: ['电阻', '电压', '电流'],
    sourceName: WIKI,
    sourceUrl: wiki('欧姆定律'),
  },
  {
    key: 'kirchhoff-laws',
    name: '基尔霍夫定律',
    aliases: ['基尔霍夫电路定律'],
    subject: '电路基础',
    definition:
      '集总参数电路中电流与电压必须满足的两条基本定律，即节点电流定律（KCL）与回路电压定律（KVL）。',
    related: ['基尔霍夫电流定律', '基尔霍夫电压定律', '节点电压法'],
    sourceName: WIKI,
    sourceUrl: wiki('基尔霍夫电路定律'),
  },
  {
    key: 'kcl',
    name: '基尔霍夫电流定律',
    aliases: ['KCL', '节点电流定律'],
    subject: '电路基础',
    definition:
      '任一时刻流入电路中任一节点的电流代数和为零，体现电荷守恒。',
    formula: 'Σ I = 0',
    related: ['基尔霍夫定律', '基尔霍夫电压定律', '节点电压法'],
    sourceName: WIKI,
    sourceUrl: wiki('基尔霍夫电路定律'),
  },
  {
    key: 'kvl',
    name: '基尔霍夫电压定律',
    aliases: ['KVL', '回路电压定律'],
    subject: '电路基础',
    definition:
      '沿电路中任一闭合回路，各元件电压降的代数和为零，体现能量守恒。',
    formula: 'Σ U = 0',
    related: ['基尔霍夫定律', '基尔霍夫电流定律', '网孔电流法'],
    sourceName: WIKI,
    sourceUrl: wiki('基尔霍夫电路定律'),
  },
  {
    key: 'thevenin-theorem',
    name: '戴维南定理',
    aliases: ['戴维宁定理', '等效电压源定理'],
    subject: '电路基础',
    definition:
      '含独立源的线性二端网络对外可等效为一个理想电压源与一个电阻串联。',
    formula: 'U_eq = U_oc，R_eq = U_oc / I_sc',
    related: ['诺顿定理', '叠加定理', '理想电压源'],
    sourceName: WIKI,
    sourceUrl: wiki('戴维南定理'),
  },
  {
    key: 'norton-theorem',
    name: '诺顿定理',
    aliases: ['诺顿等效电路'],
    subject: '电路基础',
    definition:
      '含独立源的线性二端网络对外可等效为一个理想电流源与一个电导并联。',
    formula: 'I_eq = I_sc，G_eq = I_sc / U_oc',
    related: ['戴维南定理', '叠加定理', '理想电流源'],
    sourceName: WIKI,
    sourceUrl: wiki('诺顿定理'),
  },
  {
    key: 'superposition-theorem',
    name: '叠加定理',
    aliases: ['叠加原理'],
    subject: '电路基础',
    definition:
      '线性电路中多个独立源共同作用时，任一支路的响应等于各独立源单独作用时响应的代数和。',
    related: ['戴维南定理', '诺顿定理', '基尔霍夫定律'],
    sourceName: WIKI,
    sourceUrl: wiki('叠加定理 (电路分析)'),
  },
  {
    key: 'nodal-analysis',
    name: '节点电压法',
    aliases: ['节点分析法'],
    subject: '电路基础',
    definition:
      '以节点电压为未知量，依据基尔霍夫电流定律列写方程求解电路的方法。',
    related: ['基尔霍夫电流定律', '网孔电流法'],
    sourceName: WIKI,
    sourceUrl: wiki('节点电压法'),
  },
  {
    key: 'mesh-analysis',
    name: '网孔电流法',
    aliases: ['网孔分析法'],
    subject: '电路基础',
    definition:
      '以网孔电流为未知量，依据基尔霍夫电压定律列写方程求解电路的方法。',
    related: ['基尔霍夫电压定律', '节点电压法'],
    sourceName: WIKI,
    sourceUrl: wiki('网孔电流法'),
  },
  {
    key: 'resistance',
    name: '电阻',
    subject: '电工电子',
    definition: '导体对电流阻碍作用的物理量，单位为欧姆（Ω）。',
    formula: 'R = ρl / S',
    related: ['欧姆定律', '电功率'],
    sourceName: WIKI,
    sourceUrl: wiki('电阻'),
  },
  {
    key: 'capacitance',
    name: '电容',
    aliases: ['电容器'],
    subject: '电工电子',
    definition: '储存电荷的元件，其电容值等于所带电荷量与两端电压之比。',
    formula: 'C = Q / U',
    related: ['电感', '阻抗'],
    sourceName: WIKI,
    sourceUrl: wiki('电容'),
  },
  {
    key: 'inductance',
    name: '电感',
    aliases: ['电感器'],
    subject: '电工电子',
    definition:
      '因电流变化产生感应电动势、以磁场形式储存能量的元件。',
    formula: 'u = L · di/dt',
    related: ['电容', '电磁感应', '阻抗'],
    sourceName: WIKI,
    sourceUrl: wiki('电感'),
  },
  {
    key: 'voltage',
    name: '电压',
    subject: '电工电子',
    definition: '电路中两点之间的电势差，单位为伏特（V）。',
    formula: 'U = W / Q',
    related: ['电流', '电动势', '欧姆定律'],
    sourceName: WIKI,
    sourceUrl: wiki('电压'),
  },
  {
    key: 'current',
    name: '电流',
    subject: '电工电子',
    definition: '电荷定向移动形成的物理量，单位为安培（A）。',
    formula: 'I = Q / t',
    related: ['电压', '电阻', '欧姆定律'],
    sourceName: WIKI,
    sourceUrl: wiki('电流'),
  },
  {
    key: 'emf',
    name: '电动势',
    subject: '电工电子',
    definition:
      '电源把其他形式的能量转化为电能、推动电荷移动的能力，单位为伏特（V）。',
    related: ['电压', '电磁感应'],
    sourceName: WIKI,
    sourceUrl: wiki('电动势'),
  },
  {
    key: 'electric-power',
    name: '电功率',
    aliases: ['功率'],
    subject: '电工电子',
    definition: '单位时间内电能转换或消耗的速率，单位为瓦特（W）。',
    formula: 'P = UI = I²R = U²/R',
    related: ['电压', '电流', '电阻'],
    sourceName: WIKI,
    sourceUrl: wiki('电功率'),
  },
  {
    key: 'impedance',
    name: '阻抗',
    subject: '电路基础',
    definition:
      '交流电路中电压相量与电流相量之比，由电阻与电抗共同组成。',
    formula: 'Z = R + jX',
    related: ['相量', '电容', '电感'],
    sourceName: WIKI,
    sourceUrl: wiki('阻抗'),
  },
  {
    key: 'phasor',
    name: '相量',
    aliases: ['相量法'],
    subject: '电路基础',
    definition:
      '用复数表示正弦量幅值与初相位的方法，可把交流电路的微分方程化为代数运算。',
    related: ['阻抗', '正弦交流电', '三相电'],
    sourceName: WIKI,
    sourceUrl: wiki('相量'),
  },
  {
    key: 'three-phase',
    name: '三相电',
    aliases: ['三相交流电'],
    subject: '电工电子',
    definition:
      '三个频率相同、幅值相等、相位互差 120° 的正弦交流电组成的供电系统。',
    related: ['正弦交流电', '交流电动机'],
    sourceName: WIKI,
    sourceUrl: wiki('三相电'),
  },
  {
    key: 'ac',
    name: '正弦交流电',
    aliases: ['交流电'],
    subject: '电工电子',
    definition: '大小和方向随时间按正弦规律周期性变化的电流或电压。',
    formula: 'u(t) = Uₘ sin(ωt + φ)',
    related: ['三相电', '相量', '阻抗'],
    sourceName: WIKI,
    sourceUrl: wiki('正弦交流电'),
  },
  {
    key: 'electromagnetic-induction',
    name: '电磁感应',
    aliases: ['法拉第电磁感应定律'],
    subject: '电工电子',
    definition:
      '穿过闭合回路的磁通量发生变化时，回路中会产生感应电动势。',
    formula: 'e = −dΦ/dt',
    related: ['磁通量', '电感', '自感'],
    sourceName: WIKI,
    sourceUrl: wiki('电磁感应'),
  },
  {
    key: 'magnetic-flux',
    name: '磁通量',
    subject: '电工电子',
    definition:
      '磁感应强度在某一面积上的面积分，表示穿过该面积的磁感线总数，单位为韦伯（Wb）。',
    formula: 'Φ = ∫ B · dS',
    related: ['电磁感应', '安培环路定律'],
    sourceName: WIKI,
    sourceUrl: wiki('磁通量'),
  },
  {
    key: 'diode',
    name: '二极管',
    aliases: ['半导体二极管'],
    subject: '电工电子',
    definition: '具有单向导电性的半导体器件，正向导通、反向截止。',
    related: ['三极管', '整流'],
    sourceName: WIKI,
    sourceUrl: wiki('二极管'),
  },
  {
    key: 'transistor',
    name: '三极管',
    aliases: ['双极型晶体管', 'BJT'],
    subject: '电工电子',
    definition:
      '通过基极电流控制集电极电流的半导体器件，常用于放大与开关。',
    formula: 'I_C = β I_B',
    related: ['二极管', '运算放大器'],
    sourceName: WIKI,
    sourceUrl: wiki('三极管'),
  },
  {
    key: 'op-amp',
    name: '运算放大器',
    aliases: ['运放'],
    subject: '电工电子',
    definition:
      '高增益差分放大电路，配合负反馈可实现放大、运算、滤波等功能。',
    related: ['三极管', '反馈'],
    sourceName: WIKI,
    sourceUrl: wiki('运算放大器'),
  },
  {
    key: 'ideal-voltage-source',
    name: '理想电压源',
    subject: '电路基础',
    definition: '端电压不受负载电流影响、始终保持给定值的电源元件。',
    related: ['理想电流源', '戴维南定理'],
    sourceName: WIKI,
    sourceUrl: wiki('理想电压源'),
  },
  {
    key: 'ideal-current-source',
    name: '理想电流源',
    subject: '电路基础',
    definition: '输出电流不受端电压影响、始终保持给定值的电源元件。',
    related: ['理想电压源', '诺顿定理'],
    sourceName: WIKI,
    sourceUrl: wiki('理想电流源'),
  },
  {
    key: 'controlled-source',
    name: '受控源',
    aliases: ['受控电源'],
    subject: '电路基础',
    definition:
      '电压或电流的大小受电路中另一支路电压或电流控制的电源元件。',
    related: ['理想电压源', '理想电流源'],
    sourceName: WIKI,
    sourceUrl: wiki('受控源'),
  },
  {
    key: 'series-circuit',
    name: '串联电路',
    aliases: ['串联'],
    subject: '电路基础',
    definition: '各元件依次连接、通过同一电流的电路。',
    formula: 'R_total = R₁ + R₂ + …',
    related: ['并联电路', '欧姆定律'],
    sourceName: WIKI,
    sourceUrl: wiki('串联电路'),
  },
  {
    key: 'parallel-circuit',
    name: '并联电路',
    aliases: ['并联'],
    subject: '电路基础',
    definition: '各元件两端接在同一对节点上、承受同一电压的电路。',
    formula: '1/R_total = 1/R₁ + 1/R₂ + …',
    related: ['串联电路', '基尔霍夫电流定律'],
    sourceName: WIKI,
    sourceUrl: wiki('并联电路'),
  },
  {
    key: 'dc-circuit',
    name: '直流电路',
    aliases: ['直流电'],
    subject: '电路基础',
    definition: '电压和电流的大小与方向不随时间变化的电路。',
    related: ['欧姆定律', '基尔霍夫定律'],
    sourceName: WIKI,
    sourceUrl: wiki('直流电路'),
  },
  {
    key: 'ampere-law',
    name: '安培环路定律',
    aliases: ['安培环路定理'],
    subject: '电工电子',
    definition:
      '磁场强度沿任意闭合路径的线积分，等于穿过该路径所围面积的电流代数和。',
    formula: '∮ H · dl = Σ I',
    related: ['磁通量', '电磁感应'],
    sourceName: WIKI,
    sourceUrl: wiki('安培环路定律'),
  },

  // ---------- 电气自动化 ----------
  {
    key: 'plc',
    name: '可编程逻辑控制器',
    aliases: ['PLC'],
    subject: '电气自动化',
    definition:
      '面向工业控制的数字运算电子系统，通过用户程序实现逻辑、顺序与过程控制。',
    related: ['梯形图', '传感器', '继电器'],
    sourceName: WIKI,
    sourceUrl: wiki('可编程逻辑控制器'),
  },
  {
    key: 'inverter',
    name: '变频器',
    subject: '电气自动化',
    definition:
      '通过改变供电频率来调节交流电动机转速的电力电子装置。',
    formula: 'n = 60f / p · (1 − s)',
    related: ['交流电动机', '伺服驱动器'],
    sourceName: WIKI,
    sourceUrl: wiki('变频器'),
  },
  {
    key: 'pid-control',
    name: 'PID控制',
    aliases: ['PID控制器', 'PID调节'],
    subject: '电气自动化',
    definition:
      '按比例（P）、积分（I）、微分（D）三个环节对偏差进行运算，形成闭环控制量的控制方法。',
    formula: 'u(t) = Kp·e(t) + Ki·∫e(t)dt + Kd·de(t)/dt',
    related: ['闭环控制', '反馈', '过程控制'],
    sourceName: WIKI,
    sourceUrl: wiki('PID控制器'),
  },
  {
    key: 'sensor',
    name: '传感器',
    subject: '电气自动化',
    definition: '把温度、压力、位移等物理量转换为可测量电信号的器件。',
    related: ['光电传感器', 'PLC'],
    sourceName: WIKI,
    sourceUrl: wiki('传感器'),
  },
  {
    key: 'relay',
    name: '继电器',
    subject: '电气自动化',
    definition:
      '用较小的控制量控制较大负载通断的电磁式开关器件。',
    related: ['接触器', 'PLC'],
    sourceName: WIKI,
    sourceUrl: wiki('继电器'),
  },
  {
    key: 'contactor',
    name: '接触器',
    subject: '电气自动化',
    definition: '用于频繁接通和断开主电路的电磁式开关电器。',
    related: ['继电器', '交流电动机'],
    sourceName: WIKI,
    sourceUrl: wiki('接触器'),
  },
  {
    key: 'servo-motor',
    name: '伺服电机',
    aliases: ['伺服电动机'],
    subject: '电气自动化',
    definition:
      '能根据控制信号精确控制转速与位置，并常与伺服驱动器配合工作的电动机。',
    related: ['伺服驱动器', '步进电机', '闭环控制'],
    sourceName: WIKI,
    sourceUrl: wiki('伺服电机'),
  },
  {
    key: 'stepper-motor',
    name: '步进电机',
    aliases: ['步进电动机'],
    subject: '电气自动化',
    definition: '接收脉冲信号后按固定步距角逐步转动的电动机。',
    related: ['伺服电机', '开环控制'],
    sourceName: WIKI,
    sourceUrl: wiki('步进电机'),
  },
  {
    key: 'closed-loop',
    name: '闭环控制',
    aliases: ['反馈控制'],
    subject: '电气自动化',
    definition:
      '把输出量反馈到输入端并与给定值比较，依据偏差修正控制作用的控制方式。',
    related: ['开环控制', 'PID控制', '反馈'],
    sourceName: WIKI,
    sourceUrl: wiki('闭环控制'),
  },
  {
    key: 'open-loop',
    name: '开环控制',
    subject: '电气自动化',
    definition: '不检测输出量、仅按给定输入执行的控制方式。',
    related: ['闭环控制', '步进电机'],
    sourceName: WIKI,
    sourceUrl: wiki('开环控制'),
  },
  {
    key: 'ladder-diagram',
    name: '梯形图',
    subject: '电气自动化',
    definition:
      'PLC 常用的图形化编程语言，以类似继电器电路的触点、线圈表示控制逻辑。',
    related: ['PLC', '继电器'],
    sourceName: WIKI,
    sourceUrl: wiki('梯形图'),
  },
  {
    key: 'ac-motor',
    name: '交流电动机',
    aliases: ['异步电动机', '感应电动机'],
    subject: '电气自动化',
    definition: '由定子旋转磁场驱动转子旋转的电动机。',
    formula: 'n₁ = 60f / p',
    related: ['变频器', '三相电'],
    sourceName: WIKI,
    sourceUrl: wiki('交流电动机'),
  },
  {
    key: 'mcu',
    name: '单片机',
    aliases: ['微控制器', 'MCU'],
    subject: '电气自动化',
    definition:
      '把处理器、存储器与输入输出接口集成在一块芯片上的微型计算机。',
    related: ['传感器', 'PLC'],
    sourceName: WIKI,
    sourceUrl: wiki('单片机'),
  },
  {
    key: 'circuit-breaker',
    name: '断路器',
    subject: '电气自动化',
    definition: '能自动切断故障电流、保护线路与设备的开关电器。',
    related: ['熔断器', '接触器'],
    sourceName: WIKI,
    sourceUrl: wiki('断路器'),
  },
  {
    key: 'fuse',
    name: '熔断器',
    subject: '电气自动化',
    definition: '利用熔体过热熔断来切断过载或短路电流的保护器件。',
    related: ['断路器'],
    sourceName: WIKI,
    sourceUrl: wiki('熔断器'),
  },
  {
    key: 'mutual-inductance',
    name: '互感',
    aliases: ['互感现象'],
    subject: '电工电子',
    definition:
      '一个线圈中的电流变化在另一个线圈中产生感应电动势的现象。',
    formula: 'e₂ = −M · di₁/dt',
    related: ['自感', '变压器', '电磁感应'],
    sourceName: WIKI,
    sourceUrl: wiki('互感'),
  },
  {
    key: 'self-inductance',
    name: '自感',
    aliases: ['自感现象'],
    subject: '电工电子',
    definition:
      '线圈自身电流变化引起磁通变化，从而在自身产生感应电动势的现象。',
    formula: 'e = −L · di/dt',
    related: ['互感', '电感'],
    sourceName: WIKI,
    sourceUrl: wiki('自感'),
  },
  {
    key: 'hall-effect',
    name: '霍尔效应',
    subject: '电工电子',
    definition:
      '载流导体处在磁场中时，载流子受洛伦兹力偏转，在导体两侧产生电势差的现象。',
    formula: 'U_H = K_H · I · B / d',
    related: ['传感器', '电磁感应'],
    sourceName: WIKI,
    sourceUrl: wiki('霍尔效应'),
  },
  {
    key: 'rectification',
    name: '整流',
    subject: '电工电子',
    definition: '把交流电转换为直流电的过程，常由二极管或可控器件完成。',
    related: ['二极管', '滤波', '逆变'],
    sourceName: WIKI,
    sourceUrl: wiki('整流'),
  },
  {
    key: 'filtering',
    name: '滤波',
    subject: '电工电子',
    definition: '抑制或衰减特定频率成分、保留有用频率成分的信号处理过程。',
    related: ['整流', '电容'],
    sourceName: WIKI,
    sourceUrl: wiki('滤波'),
  },
  {
    key: 'inversion',
    name: '逆变',
    subject: '电工电子',
    definition: '把直流电转换为交流电的过程，是变频器与不间断电源的核心环节。',
    related: ['整流', '变频器'],
    sourceName: WIKI,
    sourceUrl: wiki('逆变'),
  },
  {
    key: 'feedback',
    name: '反馈',
    subject: '电气自动化',
    definition: '把系统输出量的一部分送回输入端参与控制的过程。',
    related: ['闭环控制', 'PID控制'],
    sourceName: WIKI,
    sourceUrl: wiki('反馈'),
  },

  // ---------- 仅登记名称：点击后联网查询 ----------
  {
    key: 'maclaurin-formula',
    name: '麦克劳林公式',
    subject: '高等数学',
    definition:
      '泰勒公式在 x₀ = 0 处的特例，用函数在零点的各阶导数构造多项式来近似函数。',
    formula: 'f(x) = Σ f⁽ⁿ⁾(0)/n! · xⁿ + Rₙ(x)',
    related: ['泰勒公式'],
    sourceName: WIKI,
    sourceUrl: wiki('泰勒公式'),
  },
  {
    key: 'fourier-series',
    name: '傅里叶级数',
    subject: '高等数学',
    related: ['傅里叶变换', '级数'],
  },
  {
    key: 'logic-gate',
    name: '逻辑门',
    subject: '电工电子',
    related: ['三极管'],
  },
  {
    key: 'transformer',
    name: '变压器',
    subject: '电工电子',
    related: ['互感', '电磁感应'],
  },
  {
    key: 'regulated-power',
    name: '稳压电源',
    subject: '电工电子',
    definition:
      '能在输入电压或负载变化时保持输出电压基本稳定的电源装置。',
    related: ['整流', '滤波'],
    sourceName: WIKI,
    sourceUrl: wiki('稳压器'),
  },
  {
    key: 'process-control',
    name: '过程控制',
    subject: '电气自动化',
    related: ['PID控制', '闭环控制'],
  },
  {
    key: 'scada-config',
    name: '组态软件',
    subject: '电气自动化',
    definition:
      '用于工业自动化系统数据采集、监控与画面组态的软件平台，常与 PLC、现场仪表配合使用。',
    related: ['PLC', '过程控制'],
    sourceName: WIKI,
    sourceUrl: wiki('数据采集与监控系统'),
  },
  {
    key: 'photoelectric-sensor',
    name: '光电传感器',
    subject: '电气自动化',
    definition:
      '利用光电效应把光信号转换为电信号，从而实现检测、计数或定位的传感器。',
    related: ['传感器', '霍尔效应'],
    sourceName: WIKI,
    sourceUrl: wiki('光电效应'),
  },
  {
    key: 'servo-drive',
    name: '伺服驱动器',
    subject: '电气自动化',
    definition:
      '接收控制指令、驱动伺服电机并构成位置或速度闭环的功率放大装置。',
    related: ['伺服电机', '变频器'],
    sourceName: WIKI,
    sourceUrl: wiki('伺服电机'),
  },
  {
    key: 'limit-switch',
    name: '限位开关',
    subject: '电气自动化',
    related: ['传感器', '继电器'],
  },
]

function toBuiltInEntry(concept: KnowledgeConcept): GlossaryEntry {
  return {
    key: `kb-${concept.key}`,
    name: concept.name,
    aliases: concept.aliases,
    subject: concept.subject,
    definition: concept.definition,
    formula: concept.formula,
    english: concept.english,
    conditions: concept.conditions,
    pitfalls: concept.pitfalls,
    modelId: concept.modelId,
    builtIn: true,
    related: concept.related,
    sourceName: concept.sourceName,
    sourceUrl: concept.sourceUrl,
  }
}

const LEGACY_NAMES = new Set(
  LEGACY_GLOSSARY.map((entry) =>
    entry.name.replace(/\s+/g, '').toLocaleLowerCase(),
  ),
)

/**
 * 完整词库：手写的经典条目 + 内置知识库（按名称去重）。
 * 内置条目不计入用户笔记或学习成果，仅提供定义、公式、模型与来源。
 */
export const GLOSSARY: GlossaryEntry[] = [
  ...LEGACY_GLOSSARY,
  ...KNOWLEDGE_BASE.filter(
    (concept) =>
      !LEGACY_NAMES.has(concept.name.replace(/\s+/g, '').toLocaleLowerCase()),
  ).map(toBuiltInEntry),
]

const LATIN_NAME = /^[A-Za-z][A-Za-z0-9 +#._-]*$/

/**
 * 高频通用词不参与正文自动标记：概念本身仍在词库搜索与图鉴中，
 * 但「函数」「坐标」几乎每段数学笔记都会出现，逐处下划线只会制造噪音。
 */
const AMBIENT_TERMS = new Set(['函数', '坐标'])

/** 词库中可用于正文识别的名称（标准名 + 别名），按长度倒序 */
const NEEDLES: Array<{ key: string; needle: string; latin: boolean }> = (() => {
  const seen = new Set<string>()
  const list: Array<{ key: string; needle: string; latin: boolean }> = []

  for (const entry of GLOSSARY) {
    const names = [entry.name, ...(entry.aliases ?? [])]
    for (const raw of names) {
      const needle = raw.replace(/\s+/g, ' ').trim().toLocaleLowerCase()
      if (needle.length < 2 || seen.has(needle)) continue
      if (AMBIENT_TERMS.has(needle)) continue
      seen.add(needle)
      list.push({
        key: entry.key,
        needle,
        // 纯拉丁术语需要单词边界，避免 PLC 命中 PLCX
        latin: LATIN_NAME.test(raw.trim()),
      })
    }
  }

  return list.sort((a, b) => b.needle.length - a.needle.length)
})()

export function glossaryNeedles() {
  return NEEDLES
}

/** 词库扩容到 300+ 概念后，按键查找改用索引，避免每次线性扫描全表 */
const GLOSSARY_BY_KEY = new Map<string, GlossaryEntry>(
  GLOSSARY.map((entry) => [entry.key, entry]),
)

const GLOSSARY_BY_NAME = new Map<string, GlossaryEntry>()
GLOSSARY.forEach((entry) => {
  for (const raw of [entry.name, ...(entry.aliases ?? [])]) {
    const key = raw.replace(/\s+/g, ' ').trim().toLocaleLowerCase()
    if (key && !GLOSSARY_BY_NAME.has(key)) GLOSSARY_BY_NAME.set(key, entry)
  }
})

export function findGlossaryEntry(key: string): GlossaryEntry | null {
  const legacy = GLOSSARY_BY_KEY.get(key)
  if (legacy) return legacy
  // 公共知识图鉴条目：使用轻量索引中的一句话简述，完整内容在打开图鉴后加载
  if (key.startsWith('kb-')) {
    const entry = PUBLIC_BY_KEY.get(key.slice(3))
    if (entry) return publicGlossaryEntry(entry)
  }
  return null
}

/** 相关概念按名称回查词库（找不到时只作为静态文本展示） */
export function findGlossaryEntryByName(name: string): GlossaryEntry | null {
  const needle = name.replace(/\s+/g, ' ').trim().toLocaleLowerCase()
  const legacy = GLOSSARY_BY_NAME.get(needle)
  if (legacy) return legacy
  const hit = PUBLIC_CONCEPT_INDEX.find(
    (entry) =>
      entry.n.toLowerCase() === needle ||
      entry.a.some((alias) => alias.toLowerCase() === needle) ||
      entry.e.toLowerCase() === needle,
  )
  return hit ? publicGlossaryEntry(hit) : null
}

/** 把公共图鉴索引转换为可插入笔记的术语卡数据 */
function publicGlossaryEntry(
  entry: (typeof PUBLIC_CONCEPT_INDEX)[number],
): GlossaryEntry {
  return {
    key: `kb-${entry.k}`,
    name: entry.n,
    aliases: entry.a,
    subject: entry.s,
    definition: entry.p,
    formula: entry.f || undefined,
    english: entry.e || undefined,
    modelId: entry.m || undefined,
    sourceName: '公共知识图鉴',
    sourceUrl: '',
    builtIn: true,
  }
}

/** 轻量检索：概念名、别名、公式文本都可命中，用于斜杠菜单与统一搜索 */
export function searchGlossary(query: string, limit = 8): GlossaryEntry[] {
  const needle = query.replace(/\s+/g, '').toLocaleLowerCase()
  if (!needle) return []
  const scored: Array<{ entry: GlossaryEntry; score: number }> = []
  for (const entry of GLOSSARY) {
    const names = [entry.name, ...(entry.aliases ?? [])]
    let score = 0
    for (const name of names) {
      const value = name.replace(/\s+/g, '').toLocaleLowerCase()
      if (value === needle) score = Math.max(score, 100)
      else if (value.startsWith(needle)) score = Math.max(score, 70)
      else if (value.includes(needle)) score = Math.max(score, 50)
    }
    if (entry.formula?.replace(/\s+/g, '').toLocaleLowerCase().includes(needle)) {
      score = Math.max(score, 20)
    }
    if (score > 0) scored.push({ entry, score })
  }
  const seen = new Set(scored.map((item) => item.entry.key))
  for (const item of PUBLIC_CONCEPT_INDEX) {
    const key = `kb-${item.k}`
    if (seen.has(key)) continue
    const names = [item.n, ...item.a, item.e].map((name) =>
      name.replace(/\s+/g, '').toLocaleLowerCase(),
    )
    let score = 0
    for (const name of names) {
      if (!name) continue
      if (name === needle) score = Math.max(score, 90)
      else if (name.startsWith(needle)) score = Math.max(score, 62)
      else if (name.includes(needle)) score = Math.max(score, 44)
    }
    if (item.f.replace(/\s+/g, '').toLocaleLowerCase().includes(needle)) {
      score = Math.max(score, 18)
    }
    if (score > 0) scored.push({ entry: publicGlossaryEntry(item), score })
  }
  return scored
    .sort((a, b) => b.score - a.score || a.entry.name.length - b.entry.name.length)
    .slice(0, limit)
    .map((item) => item.entry)
}
