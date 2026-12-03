/**
 * 知序图鉴：把真实概念匹配到「已验证的学科图解」。
 *
 * 这里只登记数学上正确、可复用的代表性图解：
 * - 高数：导数与切线、偏导数与切片、定积分面积
 * - 线代：线性变换与特征向量
 * - 概率：正态分布、条件概率
 * - 电工：戴维南等效、基尔霍夫电流定律
 * - Python：数据处理流程
 *
 * 匹配不到图解的概念不会强行生成图形，仍按定义、公式与来源笔记展示。
 */

export type PlateId =
  | 'derivative'
  | 'partial'
  | 'integral'
  | 'eigen'
  | 'normal'
  | 'bayes'
  | 'thevenin'
  | 'kcl'
  | 'pipeline'

export interface KnowledgePlateDef {
  id: PlateId
  /** 图版编号：PLATE 01 */
  folio: string
  title: string
  family: string
  /** 图版上标注的核心结论，必须在数学上成立 */
  formula: string
  /** 图注：说明这张图在讲什么 */
  caption: string
  accent: string
  keywords: string[]
}

export const KNOWLEDGE_PLATES: Record<PlateId, KnowledgePlateDef> = {
  derivative: {
    id: 'derivative',
    folio: '01',
    title: '切线与导数',
    family: '高等数学',
    formula: 'f(x) = x² · f′(1) = 2',
    caption: '导数 = 曲线在一点处切线的斜率。',
    accent: '#C93A26',
    keywords: ['导数', '切线', '求导', '变化率', '可导', 'derivative', 'tangent'],
  },
  partial: {
    id: 'partial',
    folio: '03',
    title: '偏导数与切片',
    family: '高等数学',
    formula: 'z = x² + y² · ∂z/∂x = 2x',
    caption: '固定 y = 1 时 z = x² + 1；在 x = 1 处沿 x 方向的切线斜率为 2。',
    accent: '#C93A26',
    keywords: [
      '偏导数',
      '偏导',
      '∂z/∂x',
      '∂f/∂x',
      'partial derivative',
    ],
  },
  integral: {
    id: 'integral',
    folio: '02',
    title: '定积分与面积',
    family: '高等数学',
    formula: '∫₁⁴ √x dx = 14/3 ≈ 4.67',
    caption: '定积分 = 曲线与横轴围成的有向面积。',
    accent: '#2448D8',
    keywords: ['定积分', '黎曼', '曲边梯形', 'definite integral'],
  },
  eigen: {
    id: 'eigen',
    folio: '04',
    title: '线性变换与特征向量',
    family: '线性代数',
    formula: 'A = [[2,1],[1,2]] · λ = 3, 1',
    caption: '单位圆经 A 变为椭圆；特征向量方向保持不变。',
    accent: '#2448D8',
    keywords: ['特征向量', '特征值', '特征空间', 'eigen'],
  },
  normal: {
    id: 'normal',
    folio: '05',
    title: '正态分布',
    family: '概率论',
    formula: 'P(μ−σ < X < μ+σ) ≈ 68.3%',
    caption: '正态密度的钟形曲线；±1σ 区间约占 68.3%。',
    accent: '#8A6A00',
    keywords: ['正态分布', '高斯分布', 'normal distribution'],
  },
  bayes: {
    id: 'bayes',
    folio: '06',
    title: '条件概率与贝叶斯',
    family: '概率论',
    formula: 'P(A|B) = P(A∩B) / P(B)',
    caption: '把样本空间按事件 A 与 B 分割，P(A|B) 是 B 内 A 的占比。',
    accent: '#8A6A00',
    keywords: ['贝叶斯', '条件概率', 'bayes'],
  },
  thevenin: {
    id: 'thevenin',
    folio: '07',
    title: '戴维南等效',
    family: '电工电子',
    formula: 'Vth = V·R₂/(R₁+R₂) · Rth = R₁∥R₂',
    caption: '任何线性二端网络可等效为一个电压源串联一个电阻。',
    accent: '#191919',
    keywords: ['戴维南', '等效电路', '等效电源', '二端网络', 'thevenin'],
  },
  kcl: {
    id: 'kcl',
    folio: '08',
    title: '基尔霍夫电流定律',
    family: '电工电子',
    formula: 'I₁ + I₂ = I₃',
    caption: '流入节点的电流之和等于流出节点的电流之和。',
    accent: '#191919',
    keywords: ['基尔霍夫', '电流定律', 'kcl'],
  },
  pipeline: {
    id: 'pipeline',
    folio: '09',
    title: '数据处理流程',
    family: 'Python',
    formula: 'read → clean → transform → output',
    caption: '同一份数据沿着确定步骤被读取、清洗、变换与输出。',
    accent: '#1B36A8',
    keywords: ['数据清洗', '数据预处理', '数据处理', '数据管道', '流水线'],
  },
}

export const PLATE_LIST: KnowledgePlateDef[] = Object.values(
  KNOWLEDGE_PLATES,
).sort((a, b) => a.folio.localeCompare(b.folio))

/** 卷宗与列表使用的学科强调色：全部来自知序品牌色板 */
export const COURSE_TONES = [
  '#2448D8',
  '#E64B35',
  '#191919',
  '#B08A00',
  '#1B36A8',
  '#C93A26',
]

export function courseTone(index: number): string {
  return COURSE_TONES[index % COURSE_TONES.length]
}

function normalized(value: string): string {
  return value.toLocaleLowerCase().replace(/\s+/g, '')
}

/**
 * 按概念名匹配图版。只使用明确指向知识点的关键词，
 * 命中多个时按注册顺序取第一个，避免过度推断。
 */
export function matchPlate(
  conceptName: string,
  courseTitle?: string | null,
): PlateId | null {
  const name = normalized(conceptName)
  if (!name) return null
  const course = normalized(courseTitle ?? '')

  for (const plate of PLATE_LIST) {
    if (!plate.keywords.some((keyword) => name.includes(normalized(keyword)))) {
      continue
    }

    // 相邻概念不能张冠李戴：普通导数的切线图不能标注偏导数、梯度或微分方程；
    // 定积分面积图也不适用于积分方程等相邻主题。宁可不出图，也不画错。
    if (
      plate.id === 'derivative' &&
      /(偏导|方向导数|梯度|雅可比|全微分|偏微分|中值定理|微分方程|二阶导|高阶导)/.test(
        name,
      )
    ) {
      continue
    }
    // 「不定积分」字面上包含「定积分」，但不能套用定积分面积图
    if (
      plate.id === 'integral' &&
      /(不定积分|原函数|广义积分|反常积分|积分方程|积分变换|数值积分)/.test(name)
    ) {
      continue
    }

    return plate.id
  }

  // 课程语境只作为非常窄的补充：例如线代课里的「矩阵变换」，
  // 不把普通的「矩阵」概念强行画成特征向量图。
  if (course.includes('线性代数') && /(矩阵变换|线性映射|变换矩阵)/.test(name)) {
    return 'eigen'
  }
  if (course.includes('电工') && /(等效|二端)/.test(name)) {
    return 'thevenin'
  }
  return null
}
