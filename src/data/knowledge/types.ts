/**
 * 内置知识库数据模型
 * ------------------
 * 与用户自建概念严格区分：内置条目只提供定义、解释、公式、模型与来源，
 * 不计入用户的笔记数、关联数或学习成果。
 *
 * 全学科扩展后采用「学科门类 → 具体学科 → 知识概念」三级结构，
 * 门类与学科的稳定 id 登记在 taxonomy.ts，本文件只描述概念本身。
 */

export const LEGACY_SUBJECTS = [
  '高等数学',
  '线性代数',
  '概率论与数理统计',
  '电工电子与电路基础',
  '电气自动化',
  '大学物理',
  '计算机与Python基础',
] as const

export type LegacySubject = (typeof LEGACY_SUBJECTS)[number]

/** 学科名不再局限于理工科：新增学科以 taxonomy.ts 的登记为准 */
export type KnowledgeSubject = string

export type KnowledgeCategoryId =
  | 'science'
  | 'engineering'
  | 'economics'
  | 'management'
  | 'law'
  | 'medicine'
  | 'literature'
  | 'education'
  | 'history'
  | 'philosophy'
  | 'agriculture'
  | 'art'

export interface KnowledgeConcept {
  /** 稳定唯一键，永不复用 */
  key: string
  name: string
  /** 常用英文名称 */
  english: string
  /** 常见别名（用于搜索与术语识别，不用于拆分近义词凑数） */
  aliases?: string[]
  /** 所属学科（必须已在 taxonomy.ts 登记） */
  subject: KnowledgeSubject
  /** 学科门类 id；缺省时按学科登记自动推导 */
  category?: KnowledgeCategoryId
  /** 简明且准确的核心定义 */
  definition: string
  /** 通俗解释：面向非本专业读者，不引入新的错误 */
  plain?: string
  /** 典型示例或应用场景（适用时） */
  example?: string
  /** 核心公式（适用时；不是所有学科都强加公式） */
  formula?: string
  /** 公式适用条件或理论背景 */
  conditions?: string
  /** 常见误区（适用时） */
  pitfalls?: string
  /** 容易混淆的概念名称（同库优先） */
  confusions?: string[]
  /** 真实相关概念的名称（同库优先） */
  related?: string[]
  /** 可核查的知识来源（真实、可访问，不写页码） */
  sourceName: string
  sourceUrl: string
  /** 对应动态模型 ID（存在时，必须已注册） */
  modelId?: string
}

/** 按学科组织的惰性内容单元：一个门类文件由若干学科构成 */
export interface SubjectContent {
  subject: KnowledgeSubject
  concepts: KnowledgeConcept[]
}
