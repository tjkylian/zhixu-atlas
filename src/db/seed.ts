import type { JSONContent } from '@tiptap/react'
import { db, newId } from './db'
import { docToPlainText } from '../lib/content'
import type { Concept, Course, Mistake, Note, Relation } from '../types/models'

const SEED_FLAG = 'sample-data-seeded'

/**
 * 内置示例的稳定标识
 * -----------------
 * 新环境使用固定 ID 写入示例，备份恢复到全新浏览器时可直接按 ID 合并，
 * 不会因为「全新环境先自动生成示例」而重复一份。
 */
export const SAMPLE_COURSE_ID = 'sample-course-calculus'
export const SAMPLE_COURSE_TITLE = '高等数学'
export const SAMPLE_NOTE_IDS = [
  'sample-note-limit',
  'sample-note-derivative',
  'sample-note-formulas',
] as const

const doc = (...nodes: JSONContent[]): JSONContent => ({ type: 'doc', content: nodes })
const p = (text = ''): JSONContent => ({
  type: 'paragraph',
  ...(text ? { content: [{ type: 'text', text }] } : {}),
})
const bold = (text: string): JSONContent => ({
  type: 'text',
  marks: [{ type: 'bold' }],
  text,
})
const richP = (...nodes: JSONContent[]): JSONContent => ({ type: 'paragraph', content: nodes })
const h2 = (text: string): JSONContent => ({
  type: 'heading',
  attrs: { level: 2 },
  content: [{ type: 'text', text }],
})
const bullets = (...items: string[]): JSONContent => ({
  type: 'bulletList',
  content: items.map((item) => ({ type: 'listItem', content: [p(item)] })),
})
const ordered = (...items: string[]): JSONContent => ({
  type: 'orderedList',
  content: items.map((item) => ({ type: 'listItem', content: [p(item)] })),
})
const quote = (text: string): JSONContent => ({
  type: 'blockquote',
  content: [p(text)],
})

const sampleNotes: Array<Pick<Note, 'id' | 'title' | 'content'>> = [
  {
    id: SAMPLE_NOTE_IDS[0],
    title: '极限：从「接近」理解变化',
    content: doc(
      h2('这一节在讲什么'),
      richP(
        { type: 'text', text: '极限不关心「最终到达哪里」，而关心「无限接近哪里」。' },
        bold('它是整个微积分的第一块地基。'),
      ),
      bullets(
        '数列极限：用 ε–N 语言描述「越来越近」',
        '函数极限：用 ε–δ 语言描述「靠近某一点时的趋势」',
        '左极限与右极限：从两侧分别观察',
      ),
      quote('左极限与右极限都存在且相等时，函数在该点的极限才存在。'),
      h2('一个容易忽略的前提'),
      p('极限是否存在，与函数在该点是否有定义没有关系。'),
    ),
  },
  {
    id: SAMPLE_NOTE_IDS[1],
    title: '导数：变化率与切线',
    content: doc(
      h2('直观意义'),
      p('导数描述某一瞬间的变化速度；几何上，它是曲线在该点处切线的斜率。'),
      h2('两个基本工具'),
      ordered('先熟记基本求导公式', '处理复合结构时使用链式法则', '最后再代入具体点求值'),
      quote('先看结构，再代公式。'),
      h2('做题顺序'),
      richP(bold('识别复合结构 → 由外向内求导 → 化简'), { type: 'text', text: '，比一上来硬算更稳。' }),
    ),
  },
  {
    id: SAMPLE_NOTE_IDS[2],
    title: '常用公式速记',
    content: doc(
      h2('基本求导公式'),
      bullets('(xⁿ)′ = n·xⁿ⁻¹', '(sin x)′ = cos x', '(eˣ)′ = eˣ'),
      h2('常用等价无穷小（x → 0）'),
      bullets('sin x ~ x', '1 − cos x ~ x² / 2', 'ln(1 + x) ~ x'),
      p('复习时先默写公式，再补上每个公式的适用条件。'),
    ),
  },
]

const DEMO_FLAG = 'demo-knowledge-seeded-v3'
export const SAMPLE_CIRCUIT_COURSE_ID = 'sample-course-circuits'
const CIRCUIT_COURSE_TITLE = '电路基础'
const CIRCUIT_NOTE_IDS = ['sample-note-ohm-kcl', 'sample-note-thevenin'] as const

const circuitNotes: Array<{
  id: string
  title: string
  content: JSONContent
}> = [
  {
    id: CIRCUIT_NOTE_IDS[0],
    title: '电路基本定律：欧姆与基尔霍夫',
    content: doc(
      h2('这一节在讲什么'),
      p('欧姆定律把电压、电流与电阻连在一起；基尔霍夫定律则约束节点与回路。'),
      bullets('欧姆定律：U = IR', '基尔霍夫电流定律：任一节点电流代数和为零', '基尔霍夫电压定律：任一回路电压代数和为零'),
      quote('先确认参考方向，再列方程。'),
      h2('一个常见误区'),
      p('把电流方向当成实际电子移动方向；电路分析中先假设参考方向，结果为负再反向即可。'),
    ),
  },
  {
    id: CIRCUIT_NOTE_IDS[1],
    title: '戴维南定理与等效电路',
    content: doc(
      h2('定理在说什么'),
      p('任何线性含源二端网络，对外都可以等效为一个电压源与一个电阻串联。'),
      bullets('开路电压 Uoc：端口开路时测得的电压', '等效电阻 Req：独立源置零后从端口看进去的电阻'),
      quote('戴维南等效只保证端口外特性一致，内部功率并不等价。'),
    ),
  },
]

interface DemoConcept {
  id: string
  key: string
  name: string
  summary: string
  course: 'math' | 'circuit'
  noteTitle?: string
}

const demoConcepts: DemoConcept[] = [
  {
    id: 'sample-concept-limit',
    key: 'limit',
    name: '极限',
    summary: '描述无限接近某一点时的趋势，是微积分的第一块地基。',
    course: 'math',
    noteTitle: '极限：从「接近」理解变化',
  },
  {
    id: 'sample-concept-derivative',
    key: 'derivative',
    name: '导数',
    summary: '描述瞬时变化率，几何上是曲线在该点处切线的斜率。',
    course: 'math',
    noteTitle: '导数：变化率与切线',
  },
  {
    id: 'sample-concept-partial',
    key: 'partial-derivative',
    name: '偏导数',
    summary: '多元函数沿某一坐标方向的变化率，其余变量保持不变。',
    course: 'math',
    noteTitle: '导数：变化率与切线',
  },
  {
    id: 'sample-concept-integral',
    key: 'integral',
    name: '积分',
    summary: '累积量与面积的统一表达，与求导互为逆运算。',
    course: 'math',
    noteTitle: '常用公式速记',
  },
  {
    id: 'sample-concept-important-limit',
    key: 'important-limit',
    name: '重要极限',
    summary: '两个重要极限是处理三角与幂指函数极限的基础结论。',
    course: 'math',
    noteTitle: '极限：从「接近」理解变化',
  },
  {
    id: 'sample-concept-equivalent',
    key: 'equivalent-infinitesimal',
    name: '等价无穷小',
    summary: '在极限乘除结构中用等价主项替换，简化计算。',
    course: 'math',
    noteTitle: '常用公式速记',
  },
  {
    id: 'sample-concept-composite',
    key: 'composite-derivative',
    name: '复合函数求导',
    summary: '链式法则：由外向内逐层求导，再把各层导数相乘。',
    course: 'math',
    noteTitle: '导数：变化率与切线',
  },
  {
    id: 'sample-concept-eigen',
    key: 'eigenvector',
    name: '特征向量',
    summary: '矩阵作用下方向保持不变的向量，对应的缩放比例是特征值。',
    course: 'math',
  },
  {
    id: 'sample-concept-conditional',
    key: 'conditional-probability',
    name: '条件概率',
    summary: '在事件 B 已发生的条件下，事件 A 发生的概率。',
    course: 'math',
  },
  {
    id: 'sample-concept-ohm',
    key: 'ohms-law',
    name: '欧姆定律',
    summary: '同一段线性电阻上，电压、电流与电阻满足 U = IR。',
    course: 'circuit',
    noteTitle: '电路基本定律：欧姆与基尔霍夫',
  },
  {
    id: 'sample-concept-kcl',
    key: 'kcl',
    name: '基尔霍夫电流定律',
    summary: '任一节点上，流入与流出电流的代数和为零。',
    course: 'circuit',
    noteTitle: '电路基本定律：欧姆与基尔霍夫',
  },
  {
    id: 'sample-concept-thevenin',
    key: 'thevenin-theorem',
    name: '戴维南定理',
    summary: '线性含源二端网络可等效为开路电压与等效电阻串联。',
    course: 'circuit',
    noteTitle: '戴维南定理与等效电路',
  },
  {
    id: 'sample-concept-capacitor',
    key: 'capacitance',
    name: '电容',
    summary: '储存电荷的元件，C = Q/U，电流与电压变化率成正比。',
    course: 'circuit',
    noteTitle: '电路基本定律：欧姆与基尔霍夫',
  },
  {
    id: 'sample-concept-inductor',
    key: 'inductance',
    name: '电感',
    summary: '储存磁场能量的元件，电压与电流变化率成正比。',
    course: 'circuit',
    noteTitle: '戴维南定理与等效电路',
  },
]

const demoRelations: Array<{
  from: string
  to: string
  kind: Relation['kind']
  label: string
}> = [
  { from: 'limit', to: 'derivative', kind: 'prerequisite', label: '导数由极限定义' },
  { from: 'limit', to: 'important-limit', kind: 'related', label: '重要极限是极限计算的工具' },
  {
    from: 'limit',
    to: 'equivalent-infinitesimal',
    kind: 'related',
    label: '等价无穷小用于极限化简',
  },
  { from: 'derivative', to: 'composite-derivative', kind: 'prerequisite', label: '链式法则建立在导数之上' },
  { from: 'derivative', to: 'partial-derivative', kind: 'related', label: '偏导数是导数在多元情形的推广' },
  { from: 'derivative', to: 'integral', kind: 'related', label: '微积分基本定理连接求导与积分' },
  { from: 'ohms-law', to: 'kcl', kind: 'related', label: '电路分析中常与节点方程联用' },
  { from: 'kcl', to: 'thevenin-theorem', kind: 'prerequisite', label: '戴维南等效依赖电路方程' },
  {
    from: 'capacitance',
    to: 'inductance',
    kind: 'contrast',
    label: '电容与电感的伏安关系互为对偶',
  },
]

function buildDemoMistakes(
  mathCourseId: string,
  circuitCourseId: string,
  noteId: (title: string) => string | null,
  now: number,
): Mistake[] {
  const limitNote = noteId('极限：从「接近」理解变化')
  const derivativeNote = noteId('导数：变化率与切线')
  const formulaNote = noteId('常用公式速记')
  const circuitNote = noteId('电路基本定律：欧姆与基尔霍夫')
  const theveninNote = noteId('戴维南定理与等效电路')

  return [
    {
      id: 'sample-mistake-limit',
      courseId: mathCourseId,
      sourceNoteId: limitNote,
      sourceNoteTitle: limitNote ? '极限：从「接近」理解变化' : null,
      title: '求 x→0 时 sin(3x)/x 的极限',
      question:
        '当 $x \\to 0$ 时，求 $\\displaystyle\\lim_{x\\to 0}\\frac{\\sin 3x}{x}$。',
      questionImages: [],
      wrongAnswer: '$0$',
      answer: '$3$',
      analysis:
        '把 $\\frac{\\sin 3x}{x}$ 写成 $3\\cdot\\frac{\\sin 3x}{3x}$，再用重要极限 $\\lim_{t\\to 0}\\frac{\\sin t}{t}=1$。',
      reason: '直接代入得到 0/0 后没有做等价变形。',
      rawText:
        '题目：当 x→0 时，求 sin(3x)/x 的极限。\n正确答案：3\n解析：利用重要极限。',
      knowledge: [
        { key: 'important-limit', name: '重要极限', source: 'question' },
        { key: 'equivalent-infinitesimal', name: '等价无穷小', source: 'analysis' },
      ],
      status: 'review',
      createdAt: now + 10,
      updatedAt: now + 10,
      revision: 1,
    },
    {
      id: 'sample-mistake-chain',
      courseId: mathCourseId,
      sourceNoteId: derivativeNote,
      sourceNoteTitle: derivativeNote ? '导数：变化率与切线' : null,
      title: '求 y = sin(2x + 1) 的导数',
      question: '$y=\\sin(2x+1)$，求 $y′$。',
      questionImages: [],
      wrongAnswer: '$\\cos(2x+1)$',
      answer: '$2\\cos(2x+1)$',
      analysis: '外层是 sin，内层是 $2x+1$，由链式法则乘以内层导数 2。',
      reason: '漏乘内层导数，只做了外层求导。',
      rawText:
        '题目：y=sin(2x+1)，求导。\n正确答案：2cos(2x+1)。\n错因：忘记链式法则的内层导数。',
      knowledge: [
        {
          key: 'composite-derivative',
          name: '复合函数求导',
          source: 'question',
        },
        { key: 'derivative', name: '导数', source: 'question' },
      ],
      status: 'mastered',
      createdAt: now + 11,
      updatedAt: now + 11,
      revision: 1,
    },
    {
      id: 'sample-mistake-partial',
      courseId: mathCourseId,
      sourceNoteId: formulaNote,
      sourceNoteTitle: formulaNote ? '常用公式速记' : null,
      title: '求 z = x²y 的偏导数',
      question: '$z=x^2y$，求 $\\dfrac{\\partial z}{\\partial x}$ 与 $\\dfrac{\\partial z}{\\partial y}$。',
      questionImages: [],
      wrongAnswer: '$\\dfrac{\\partial z}{\\partial x}=2x$',
      answer: '$\\dfrac{\\partial z}{\\partial x}=2xy$，$\\dfrac{\\partial z}{\\partial y}=x^2$',
      analysis: '对 x 求偏导时把 y 视为常数，对 y 求偏导时把 x 视为常数。',
      reason: '把 y 当成变量一起求导，漏掉了系数 y。',
      rawText:
        '题目：z=x²y，求两个偏导数。\n正确答案：2xy 与 x²。\n错因：没有把另一个变量视为常数。',
      knowledge: [
        {
          key: 'partial-derivative',
          name: '偏导数',
          source: 'question',
          plateId: 'partial',
        },
        { key: 'derivative', name: '导数', source: 'analysis' },
      ],
      status: 'review',
      createdAt: now + 12,
      updatedAt: now + 12,
      revision: 1,
    },
    {
      id: 'sample-mistake-ohm',
      courseId: circuitCourseId,
      sourceNoteId: circuitNote,
      sourceNoteTitle: circuitNote ? '电路基本定律：欧姆与基尔霍夫' : null,
      title: '已知电压与电阻求电流',
      question:
        '一段电阻 $R=3\\Omega$，两端电压 $U=6\\text{V}$，求通过它的电流 $I$。',
      questionImages: [],
      wrongAnswer: '$I=18\\text{A}$',
      answer: '$I=2\\text{A}$',
      analysis: '由欧姆定律 $I=U/R=6/3=2\\text{A}$。',
      reason: '把 U=IR 误写成 I=UR。',
      rawText:
        '题目：R=3Ω，U=6V，求 I。\n正确答案：2A。\n错因：欧姆定律公式变形错误。',
      knowledge: [
        { key: 'ohms-law', name: '欧姆定律', source: 'question' },
      ],
      status: 'review',
      createdAt: now + 13,
      updatedAt: now + 13,
      revision: 1,
    },
    {
      id: 'sample-mistake-thevenin',
      courseId: circuitCourseId,
      sourceNoteId: theveninNote,
      sourceNoteTitle: theveninNote ? '戴维南定理与等效电路' : null,
      title: '用戴维南定理写出等效电路',
      question:
        '某含源二端网络的开路电压为 $12\\text{V}$，等效电阻为 $4\\Omega$，求其戴维南等效电路。',
      questionImages: [],
      wrongAnswer: '电流源 $3\\text{A}$ 与 $4\\Omega$ 电阻并联。',
      answer: '电压源 $12\\text{V}$ 与 $4\\Omega$ 电阻串联。',
      analysis: '戴维南等效是电压源与等效电阻串联，不能用诺顿等效替代。',
      reason: '把戴维南等效与诺顿等效混淆。',
      rawText:
        '题目：开路电压 12V，等效电阻 4Ω，求戴维南等效。\n正确答案：12V 电压源与 4Ω 电阻串联。\n错因：混淆戴维南与诺顿。',
      knowledge: [
        {
          key: 'thevenin-theorem',
          name: '戴维南定理',
          source: 'question',
          plateId: 'thevenin',
        },
        { key: 'kcl', name: '基尔霍夫电流定律', source: 'recommended' },
      ],
      status: 'review',
      createdAt: now + 14,
      updatedAt: now + 14,
      revision: 1,
    },
    {
      id: 'sample-mistake-eigen',
      courseId: mathCourseId,
      sourceNoteId: null,
      sourceNoteTitle: null,
      title: '求矩阵的特征向量',
      question:
        '求矩阵 $A=\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$ 的特征值与特征向量。',
      questionImages: [],
      wrongAnswer: '特征值为 $2$，特征向量为 $(1,0)^T$。',
      answer:
        '特征值为 $3$ 与 $1$；对应特征向量分别为 $(1,1)^T$ 与 $(1,-1)^T$。',
      analysis:
        '解特征方程 $\\det(A-\\lambda I)=0$，得到 $\\lambda=3,1$，再分别解 $(A-\\lambda I)x=0$。',
      reason: '只看了对角线元素，没有解特征方程。',
      rawText:
        '题目：A=[[2,1],[1,2]]，求特征值与特征向量。\n正确答案：3 与 1；向量 (1,1) 与 (1,-1)。',
      knowledge: [
        {
          key: 'eigenvector',
          name: '特征向量',
          source: 'question',
          plateId: 'eigen',
        },
      ],
      status: 'mastered',
      createdAt: now + 15,
      updatedAt: now + 15,
      revision: 1,
    },
    {
      id: 'sample-mistake-conditional',
      courseId: mathCourseId,
      sourceNoteId: null,
      sourceNoteTitle: null,
      title: '条件概率的基本计算',
      question:
        '已知 $P(A)=0.5$，$P(B)=0.4$，$P(A\\cap B)=0.2$，求 $P(A\\mid B)$。',
      questionImages: [],
      wrongAnswer: '$0.5$',
      answer: '$0.5$ 的一半并不成立，正确结果为 $P(A\\mid B)=\\dfrac{0.2}{0.4}=0.5$。',
      analysis: '条件概率定义为 $P(A\\mid B)=P(A\\cap B)/P(B)$，代入得 0.5。',
      reason: '把条件概率误当成联合概率，或忘记除以 P(B)。',
      rawText:
        '题目：P(A)=0.5，P(B)=0.4，P(AB)=0.2，求 P(A|B)。\n解析：P(A|B)=P(AB)/P(B)=0.5。',
      knowledge: [
        {
          key: 'conditional-probability',
          name: '条件概率',
          source: 'question',
          plateId: 'bayes',
        },
      ],
      status: 'review',
      createdAt: now + 16,
      updatedAt: now + 16,
      revision: 1,
    },
  ]
}

/** 一次性写入知识演示组：概念、真实关联与配套错题 */
async function runDemoSeed(): Promise<void> {
  const flagged = await db.settings.get(DEMO_FLAG)
  if (flagged) return

  const now = Date.now()
  await db.transaction(
    'rw',
    [db.courses, db.notes, db.concepts, db.relations, db.mistakes, db.settings],
    async () => {
      if (await db.settings.get(DEMO_FLAG)) return

      const sampleCourses = await db.courses
        .filter((course) => course.source === 'sample')
        .toArray()

      let mathCourse: Course | null =
        sampleCourses.find((course) => course.title === SAMPLE_COURSE_TITLE) ?? null
      if (!mathCourse) {
        const taken = await db.courses.get(SAMPLE_COURSE_ID)
        mathCourse = {
          id: taken ? newId() : SAMPLE_COURSE_ID,
          title: SAMPLE_COURSE_TITLE,
          source: 'sample',
          createdAt: now,
          updatedAt: now,
        }
        await db.courses.add(mathCourse)
      }

      let circuitCourse: Course | null =
        sampleCourses.find((course) => course.title === CIRCUIT_COURSE_TITLE) ?? null
      if (!circuitCourse) {
        const taken = await db.courses.get(SAMPLE_CIRCUIT_COURSE_ID)
        circuitCourse = {
          id: taken ? newId() : SAMPLE_CIRCUIT_COURSE_ID,
          title: CIRCUIT_COURSE_TITLE,
          source: 'sample',
          createdAt: now + 1,
          updatedAt: now + 1,
        }
        await db.courses.add(circuitCourse)
      }

      const allNotes = await db.notes.toArray()
      for (const sample of circuitNotes) {
        const existing = allNotes.find(
          (note) =>
            note.courseId === circuitCourse!.id &&
            note.title === sample.title &&
            note.source === 'sample',
        )
        if (existing) continue
        const taken = await db.notes.get(sample.id)
        await db.notes.add({
          id: taken ? newId() : sample.id,
          courseId: circuitCourse.id,
          title: sample.title,
          content: sample.content,
          text: docToPlainText(sample.content),
          source: 'sample',
          createdAt: now + 2,
          updatedAt: now + 2,
        })
      }

      const refreshedNotes = await db.notes.toArray()
      const noteByTitle = new Map<string, Note>()
      for (const note of refreshedNotes) {
        if (note.courseId !== mathCourse.id && note.courseId !== circuitCourse.id) {
          continue
        }
        if (!noteByTitle.has(note.title)) noteByTitle.set(note.title, note)
      }

      const allConcepts = await db.concepts.toArray()
      const conceptIdByKey = new Map<string, string>()
      for (const demo of demoConcepts) {
        const courseId =
          demo.course === 'math' ? mathCourse.id : circuitCourse.id
        const existing = allConcepts.find(
          (concept) => concept.courseId === courseId && concept.name === demo.name,
        )
        if (existing) {
          conceptIdByKey.set(demo.key, existing.id)
          continue
        }
        const note = demo.noteTitle ? noteByTitle.get(demo.noteTitle) : null
        const taken = await db.concepts.get(demo.id)
        const id = taken ? newId() : demo.id
        const concept: Concept = {
          id,
          courseId,
          name: demo.name,
          summary: demo.summary,
          noteIds: note ? [note.id] : [],
          createdAt: now + 3,
          updatedAt: now + 3,
        }
        await db.concepts.add(concept)
        allConcepts.push(concept)
        conceptIdByKey.set(demo.key, id)
      }

      const existingRelations = await db.relations.toArray()
      const relationKeys = new Set(
        existingRelations.map(
          (relation) =>
            `${relation.fromConceptId}|${relation.toConceptId}|${relation.kind}`,
        ),
      )
      for (const demo of demoRelations) {
        const fromConceptId = conceptIdByKey.get(demo.from)
        const toConceptId = conceptIdByKey.get(demo.to)
        if (!fromConceptId || !toConceptId || fromConceptId === toConceptId) continue
        const key = `${fromConceptId}|${toConceptId}|${demo.kind}`
        if (relationKeys.has(key)) continue
        const relation: Relation = {
          id: newId(),
          fromConceptId,
          toConceptId,
          kind: demo.kind,
          label: demo.label,
          createdAt: now + 4,
        }
        await db.relations.add(relation)
        relationKeys.add(key)
      }

      const existingMistakeIds = new Set(
        (await db.mistakes.toArray()).map((mistake) => mistake.id),
      )
      const demoMistakes = buildDemoMistakes(
        mathCourse.id,
        circuitCourse.id,
        (title) => noteByTitle.get(title)?.id ?? null,
        now,
      )
      for (const mistake of demoMistakes) {
        if (existingMistakeIds.has(mistake.id)) continue
        await db.mistakes.add(mistake)
        existingMistakeIds.add(mistake.id)
      }

      await db.settings.put({
        key: DEMO_FLAG,
        value: new Date(now).toISOString(),
      })
    },
  )
}

let seedPromise: Promise<void> | null = null

async function runSeed(): Promise<void> {
  const seeded = await db.settings.get(SEED_FLAG)
  if (seeded) return

  const now = Date.now()

  await db.transaction('rw', db.courses, db.notes, db.settings, async () => {
    // 事务内二次检查，避免严格模式下的重复初始化
    const alreadySeeded = await db.settings.get(SEED_FLAG)
    if (alreadySeeded) return

    // 只把 source === 'sample' 的记录视为内置示例；绝不按标题匹配用户数据
    const sampleCourses = await db.courses
      .filter((course) => course.source === 'sample')
      .toArray()
    const existingCourse =
      sampleCourses.find((course) => course.title === SAMPLE_COURSE_TITLE) ?? null

    let courseId = existingCourse?.id
    if (!courseId) {
      const fixedIdTaken = await db.courses.get(SAMPLE_COURSE_ID)
      courseId = fixedIdTaken ? newId() : SAMPLE_COURSE_ID
      await db.courses.add({
        id: courseId,
        title: SAMPLE_COURSE_TITLE,
        source: 'sample',
        createdAt: now,
        updatedAt: now,
      })
    }

    const existingSampleNotes = await db.notes
      .filter((note) => note.source === 'sample')
      .toArray()

    for (let index = 0; index < sampleNotes.length; index += 1) {
      const sample = sampleNotes[index]
      // 同一示例课程下已有同名示例笔记时不再重复写入；绝不按标题匹配用户笔记
      const duplicated = existingSampleNotes.some(
        (note) => note.courseId === courseId && note.title === sample.title,
      )
      if (duplicated) continue

      const fixedIdTaken = await db.notes.get(sample.id)
      const noteId = fixedIdTaken ? newId() : sample.id
      await db.notes.add({
        id: noteId,
        courseId,
        title: sample.title,
        content: sample.content,
        text: docToPlainText(sample.content),
        source: 'sample',
        createdAt: now + index,
        updatedAt: now + index,
      })
    }

    await db.settings.put({ key: SEED_FLAG, value: new Date(now).toISOString() })
  })
}

/**
 * 示例数据只在首次运行时写入一次。
 * 用户删除示例课程后不会再次出现（以 settings 标记为准）。
 */
export function ensureSeedData(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed()
      .then(() => {
        // 自动化测试需要干净基线，不写入演示知识组
        if (typeof navigator !== 'undefined' && navigator.webdriver) return
        return runDemoSeed()
      })
      .catch((error) => {
        // 失败时不锁定状态，允许下次刷新重试
        seedPromise = null
        throw error
      })
  }
  return seedPromise
}
