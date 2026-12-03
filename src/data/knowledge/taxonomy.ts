/**
 * 学科门类与具体学科登记表
 * ------------------------
 * 三级结构：学科门类 → 具体学科 → 知识概念。
 * 门类与学科一旦发布要保持稳定，概念 key 永不复用。
 *
 * 本表只登记「有哪些门类与学科」，具体概念内容按门类分片，
 * 在 subjects/ 目录下按需加载，不进入首屏。
 */

import type { KnowledgeCategoryId } from './types'

export type CategoryId = KnowledgeCategoryId

export interface KnowledgeCategory {
  id: CategoryId
  /** 目录序号，如 01 */
  index: string
  name: string
  english: string
  /** 一句话说明这个门类收什么 */
  intro: string
}

export interface KnowledgeSubjectDef {
  /** 稳定学科 id，同时是内容分片的归属键 */
  id: string
  name: string
  english: string
  category: CategoryId
  /** 该学科收录范围的一句话说明 */
  intro: string
  /** 上一轮已有的七个学科，内容仍在旧文件中，已随主包加载 */
  legacy?: boolean
}

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  {
    id: 'science',
    index: '01',
    name: '理学',
    english: 'Natural Sciences',
    intro: '数学、物理、化学与生物的基础理论',
  },
  {
    id: 'engineering',
    index: '02',
    name: '工学',
    english: 'Engineering',
    intro: '电路、自动化、机械、计算机与土木材料',
  },
  {
    id: 'economics',
    index: '03',
    name: '经济学',
    english: 'Economics',
    intro: '微观与宏观、金融与国际贸易的基础概念',
  },
  {
    id: 'management',
    index: '04',
    name: '管理学',
    english: 'Management',
    intro: '管理原理、会计、营销与人力资源',
  },
  {
    id: 'law',
    index: '05',
    name: '法学',
    english: 'Law',
    intro: '法理、民法、刑法与宪法的基本制度',
  },
  {
    id: 'medicine',
    index: '06',
    name: '医学与健康',
    english: 'Medicine & Health',
    intro: '人体结构、生理、基础医学与公共卫生',
  },
  {
    id: 'literature',
    index: '07',
    name: '文学与语言',
    english: 'Literature & Language',
    intro: '中外文学、语言学与新闻传播',
  },
  {
    id: 'education',
    index: '08',
    name: '教育学与心理学',
    english: 'Education & Psychology',
    intro: '教育原理、普通心理学与教育心理学',
  },
  {
    id: 'history',
    index: '09',
    name: '历史学',
    english: 'History',
    intro: '中国史、世界史与史学方法',
  },
  {
    id: 'philosophy',
    index: '10',
    name: '哲学',
    english: 'Philosophy',
    intro: '哲学基础、逻辑学与伦理学',
  },
  {
    id: 'agriculture',
    index: '11',
    name: '农学与环境',
    english: 'Agriculture & Environment',
    intro: '植物、农业、生态与环境科学',
  },
  {
    id: 'art',
    index: '12',
    name: '艺术与设计',
    english: 'Art & Design',
    intro: '色彩、设计基础、艺术史与视觉传达',
  },
]

export const KNOWLEDGE_SUBJECT_DEFS: KnowledgeSubjectDef[] = [
  // 01 理学
  { id: 'calculus', name: '高等数学', english: 'Calculus', category: 'science', intro: '极限、导数、积分与级数', legacy: true },
  { id: 'linear-algebra', name: '线性代数', english: 'Linear Algebra', category: 'science', intro: '向量、矩阵、线性变换与特征值', legacy: true },
  { id: 'probability', name: '概率论与数理统计', english: 'Probability & Statistics', category: 'science', intro: '随机事件、分布、估计与检验', legacy: true },
  { id: 'physics', name: '大学物理', english: 'University Physics', category: 'science', intro: '力学、振动、波与热学基础', legacy: true },
  { id: 'chemistry', name: '基础化学', english: 'General Chemistry', category: 'science', intro: '原子、化学键、反应与溶液', legacy: false },
  { id: 'biology', name: '普通生物学', english: 'General Biology', category: 'science', intro: '细胞、遗传、进化与生态', legacy: false },
  // 02 工学
  { id: 'circuits', name: '电工电子与电路基础', english: 'Circuits & Electronics', category: 'engineering', intro: '电路模型、元件与基本定律', legacy: true },
  { id: 'automation', name: '电气自动化', english: 'Electrical Automation', category: 'engineering', intro: '反馈、控制与系统响应', legacy: true },
  { id: 'mechanical', name: '机械工程基础', english: 'Mechanical Engineering', category: 'engineering', intro: '静力学、材料力学与机构', legacy: false },
  { id: 'python', name: '计算机与Python基础', english: 'Programming with Python', category: 'engineering', intro: '编程基础、数据与算法入门', legacy: true },
  { id: 'algorithms', name: '数据结构与算法', english: 'Data Structures & Algorithms', category: 'engineering', intro: '线性表、树、图与算法分析', legacy: false },
  { id: 'civil', name: '土木工程基础', english: 'Civil Engineering', category: 'engineering', intro: '结构、材料、荷载与施工', legacy: false },
  { id: 'materials', name: '材料科学基础', english: 'Materials Science', category: 'engineering', intro: '晶体、相变、力学与功能材料', legacy: false },
  // 03 经济学
  { id: 'microeconomics', name: '微观经济学', english: 'Microeconomics', category: 'economics', intro: '供求、弹性、效用与市场结构', legacy: false },
  { id: 'macroeconomics', name: '宏观经济学', english: 'Macroeconomics', category: 'economics', intro: '产出、通胀、失业与宏观政策', legacy: false },
  { id: 'finance', name: '金融学基础', english: 'Finance', category: 'economics', intro: '货币、利率、风险与资产定价', legacy: false },
  { id: 'trade', name: '国际贸易', english: 'International Trade', category: 'economics', intro: '比较优势、关税与全球分工', legacy: false },
  // 04 管理学
  { id: 'management', name: '管理学原理', english: 'Principles of Management', category: 'management', intro: '计划、组织、领导与控制', legacy: false },
  { id: 'accounting', name: '基础会计学', english: 'Accounting', category: 'management', intro: '会计恒等式、复式记账与报表', legacy: false },
  { id: 'marketing', name: '市场营销', english: 'Marketing', category: 'management', intro: '市场细分、定位与营销组合', legacy: false },
  { id: 'hr', name: '人力资源管理', english: 'Human Resource Management', category: 'management', intro: '招聘、绩效、薪酬与劳动关系', legacy: false },
  // 05 法学
  { id: 'law-basics', name: '法学基础', english: 'Foundations of Law', category: 'law', intro: '法律渊源、效力与法律关系', legacy: false },
  { id: 'civil-law', name: '民法基础', english: 'Civil Law', category: 'law', intro: '民事主体、物权、合同与侵权', legacy: false },
  { id: 'criminal-law', name: '刑法基础', english: 'Criminal Law', category: 'law', intro: '犯罪构成、刑罚与常见罪名', legacy: false },
  { id: 'constitutional-law', name: '宪法基础', english: 'Constitutional Law', category: 'law', intro: '宪法原则、国家机构与基本权利', legacy: false },
  // 06 医学与健康
  { id: 'anatomy', name: '人体解剖学', english: 'Human Anatomy', category: 'medicine', intro: '人体系统与器官结构', legacy: false },
  { id: 'physiology', name: '人体生理学', english: 'Human Physiology', category: 'medicine', intro: '各系统的正常功能与调节', legacy: false },
  { id: 'basic-medicine', name: '基础医学', english: 'Basic Medical Science', category: 'medicine', intro: '病理、免疫与药理的基本概念', legacy: false },
  { id: 'public-health', name: '公共卫生', english: 'Public Health', category: 'medicine', intro: '流行病学、预防与健康政策', legacy: false },
  // 07 文学与语言
  { id: 'chinese-literature', name: '中国文学', english: 'Chinese Literature', category: 'literature', intro: '从诗经到现当代的文学脉络', legacy: false },
  { id: 'world-literature', name: '外国文学', english: 'World Literature', category: 'literature', intro: '欧美与亚非文学的重要作品与流派', legacy: false },
  { id: 'linguistics', name: '语言学', english: 'Linguistics', category: 'literature', intro: '语音、语法、语义与语言使用', legacy: false },
  { id: 'communication', name: '新闻与传播学', english: 'Journalism & Communication', category: 'literature', intro: '新闻生产、传播理论与媒介素养', legacy: false },
  // 08 教育学与心理学
  { id: 'education-theory', name: '教育学原理', english: 'Principles of Education', category: 'education', intro: '教育目的、课程与教学原则', legacy: false },
  { id: 'psychology', name: '普通心理学', english: 'General Psychology', category: 'education', intro: '感知、记忆、情绪与人格', legacy: false },
  { id: 'educational-psychology', name: '教育心理学', english: 'Educational Psychology', category: 'education', intro: '学习理论、动机与个体差异', legacy: false },
  // 09 历史学
  { id: 'chinese-history', name: '中国历史', english: 'Chinese History', category: 'history', intro: '中国古代与近现代史', legacy: false },
  { id: 'world-history', name: '世界历史', english: 'World History', category: 'history', intro: '世界文明与近现代国际关系', legacy: false },
  { id: 'historiography', name: '历史学基础', english: 'Historiography', category: 'history', intro: '史料、方法与历史解释', legacy: false },
  // 10 哲学
  { id: 'philosophy-basics', name: '哲学基础', english: 'Introduction to Philosophy', category: 'philosophy', intro: '形而上学、认识论与哲学问题', legacy: false },
  { id: 'logic', name: '逻辑学', english: 'Logic', category: 'philosophy', intro: '命题、推理与论证有效性', legacy: false },
  { id: 'ethics', name: '伦理学', english: 'Ethics', category: 'philosophy', intro: '规范伦理、元伦理与应用伦理', legacy: false },
  // 11 农学与环境
  { id: 'botany', name: '植物学', english: 'Botany', category: 'agriculture', intro: '植物形态、生理与分类', legacy: false },
  { id: 'agriculture-science', name: '农业科学基础', english: 'Agricultural Science', category: 'agriculture', intro: '土壤、作物与农业生产', legacy: false },
  { id: 'ecology', name: '生态学', english: 'Ecology', category: 'agriculture', intro: '种群、群落、生态系统与物质循环', legacy: false },
  { id: 'environmental-science', name: '环境科学', english: 'Environmental Science', category: 'agriculture', intro: '污染、资源与可持续发展', legacy: false },
  // 12 艺术与设计
  { id: 'color-theory', name: '色彩理论', english: 'Color Theory', category: 'art', intro: '色彩模型、对比与配色', legacy: false },
  { id: 'design-basics', name: '设计基础', english: 'Design Fundamentals', category: 'art', intro: '构图、网格、层级与排版', legacy: false },
  { id: 'art-history', name: '艺术史', english: 'Art History', category: 'art', intro: '中外艺术的重要时期与风格', legacy: false },
  { id: 'visual-communication', name: '视觉传达', english: 'Visual Communication', category: 'art', intro: '字体、标志、信息与品牌视觉', legacy: false },
]

export const CATEGORY_BY_ID = new Map<CategoryId, KnowledgeCategory>(
  KNOWLEDGE_CATEGORIES.map((category) => [category.id, category]),
)

export const SUBJECT_BY_NAME = new Map<string, KnowledgeSubjectDef>(
  KNOWLEDGE_SUBJECT_DEFS.map((subject) => [subject.name, subject]),
)

export const SUBJECT_TO_CATEGORY: Record<string, CategoryId> = Object.fromEntries(
  KNOWLEDGE_SUBJECT_DEFS.map((subject) => [subject.name, subject.category]),
)

export const CATEGORY_SUBJECTS: Record<CategoryId, KnowledgeSubjectDef[]> =
  Object.fromEntries(
    KNOWLEDGE_CATEGORIES.map((category) => [
      category.id,
      KNOWLEDGE_SUBJECT_DEFS.filter((subject) => subject.category === category.id),
    ]),
  ) as Record<CategoryId, KnowledgeSubjectDef[]>

/** 所有学科名（含上一轮的七个学科），保持登记顺序 */
export const KNOWLEDGE_SUBJECTS: string[] = KNOWLEDGE_SUBJECT_DEFS.map(
  (subject) => subject.name,
)

export function categoryOfSubject(subject: string): CategoryId | null {
  return SUBJECT_TO_CATEGORY[subject] ?? null
}

export function categoryName(id: CategoryId | null | undefined): string {
  if (!id) return ''
  return CATEGORY_BY_ID.get(id)?.name ?? ''
}
