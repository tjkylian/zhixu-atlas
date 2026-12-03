import type { JSONContent } from '@tiptap/react'

/**
 * 数据实体设计说明
 * -----------------
 * 第一阶段只启用 Course / Note 的完整功能。
 * Concept / Relation / Canvas / LearningEvent 仅预留结构（数据库已建表），
 * 供后续「知识星图」「双向链接」「学习状态」复用同一套知识数据模型。
 *
 * 重要约束：Note 与 Concept 是两个独立实体。
 * Note 是用户写作的载体；Concept 是后续从笔记中沉淀出的知识节点，
 * 二者通过 Concept.noteIds 建立引用关系，而不是合并成一张表。
 */

/** 实体来源：区分示例数据与真实用户数据 */
export type EntitySource = 'sample' | 'user'

/** 课程：唯一的顶层容器，不追加文件夹层级 */
export interface Course {
  id: string
  title: string
  source: EntitySource
  createdAt: number
  updatedAt: number
}

/** 笔记：隶属于某门课程 */
export interface Note {
  id: string
  courseId: string
  title: string
  /** Tiptap 文档 JSON，作为唯一正文来源 */
  content: JSONContent
  /** 由正文提取的纯文本，用于搜索与摘要（避免每次检索解析 JSON） */
  text: string
  /** 导入笔记时保留的原始 Markdown 原文，用于查看/复制，不参与渲染 */
  rawMarkdown?: string
  /** 笔记所属学科（随手记等自由填写，不参与课程归属） */
  subject?: string
  /** 笔记日期，YYYY-MM-DD；新建时自动填入当天，可手动修改 */
  noteDate?: string
  /**
   * 乐观并发版本号，每次成功提交 +1。
   * 旧记录没有该字段时按 0 处理，不需要数据库迁移。
   */
  revision?: number
  source: EntitySource
  createdAt: number
  updatedAt: number
}

/** 概念（预留）：未来知识星图中的节点，可引用多篇笔记 */
export interface Concept {
  id: string
  courseId: string | null
  name: string
  summary: string
  noteIds: string[]
  createdAt: number
  updatedAt: number
}

/** 概念关系（预留）：双向链接的有向边 */
export interface Relation {
  id: string
  fromConceptId: string
  toConceptId: string
  kind: 'related' | 'prerequisite' | 'contrast'
  label?: string
  createdAt: number
}

/** 画布（预留）：知识星图的布局与视口状态 */
export interface Canvas {
  id: string
  title: string
  courseId: string | null
  nodeIds: string[]
  createdAt: number
  updatedAt: number
}

/**
 * 学习事件：真实行为的轻量时间序列。
 * 只记录有意义的学习动作，不记录鼠标移动、滚动等无意义操作。
 */
export interface LearningEvent {
  id: string
  type:
    | 'note_opened'
    | 'note_edited'
    | 'concept_reviewed'
    | 'session'
    | 'mistake_created'
  entityType: 'course' | 'note' | 'concept' | 'canvas' | 'mistake' | null
  entityId: string | null
  payload?: Record<string, unknown>
  createdAt: number
}

/** 收藏类型：知识概念、动态模型、笔记、英语词条/句子 */
export type FavoriteType = 'concept' | 'model' | 'note' | 'english'

/**
 * 收藏：只保存真实内容 ID 与短标签，不复制正文或词库。
 * key 仅作为稳定主键，不参与反解。
 */
export interface Favorite {
  key: string
  type: FavoriteType
  targetId: string
  /** 展示用短标签（概念名 / 笔记标题 / 词条） */
  label: string
  /** 一行补充说明：所属课程、模型学科、词义等 */
  sub?: string
  createdAt: number
}

/** 最近访问的模块：每个模块只保留一条位置记录 */
export type VisitKind = 'note' | 'concept' | 'english'

/**
 * 最近学习位置。
 * english 的 payload 保存真实会话状态（队列、当前条目、已完成条目与统计），
 * 用于恢复而不是重新开始一组练习。
 */
export interface RecentVisit {
  kind: VisitKind
  targetId: string
  subId?: string | null
  label: string
  updatedAt: number
  payload?: string
}

/** 应用级键值设置（如示例数据是否已初始化） */
export interface Setting {
  key: string
  value: string
}

/**
 * 知识卡片的联网查询缓存。
 * 只保存用户主动点击过的概念名与公开百科摘要，不包含笔记正文。
 */
export interface GlossaryCacheEntry {
  /** 词库条目的稳定键，作为缓存主键 */
  key: string
  /** 查询时使用的概念名称 */
  name: string
  /** 百科条目标题（可能与查询词不同） */
  title: string
  definition: string
  sourceName: string
  sourceUrl: string
  fetchedAt: number
}

/** 错题关联知识点的来源：题目直接涉及 / 解析使用 / 系统推荐 */
export type MistakeKnowledgeSource = 'question' | 'analysis' | 'recommended'

/** 错题关联的知识点；只记录真实匹配到的术语或公式特征 */
export interface MistakeKnowledgeRef {
  /** 稳定键：词库 key 或公式规则 key */
  key: string
  /** 展示名称 */
  name: string
  source: MistakeKnowledgeSource
  /** 已验证图版（没有则为空，不生成虚假图解） */
  plateId?: string
  /** 为什么建立这条关联，用于向用户解释 */
  reason?: string
}

export type MistakeStatus = 'review' | 'mastered'

/** 错题记录；题目可为文字与图片的混合 */
export interface Mistake {
  id: string
  /** 所属课程；课程被删除后保留记录，归为未归档 */
  courseId: string | null
  /** 来源笔记；笔记删除后仍保留错题内容 */
  sourceNoteId: string | null
  /** 来源笔记标题快照，避免来源删除后失去线索 */
  sourceNoteTitle?: string | null
  title: string
  /** 题目 Markdown / 文本，公式以 $...$ 保存 */
  question: string
  /** 题目图片（mistakeImages 的 id），按展示顺序 */
  questionImages: string[]
  wrongAnswer: string
  answer: string
  analysis: string
  /** 错误原因 */
  reason: string
  /** 粘贴原文，识别不可靠时完整保留 */
  rawText: string
  knowledge: MistakeKnowledgeRef[]
  status: MistakeStatus
  createdAt: number
  updatedAt: number
  /** 乐观并发版本号，与笔记一致 */
  revision: number
}

/** 错题图片资源：Blob 存在 IndexedDB，避免写入 localStorage */
export interface MistakeImage {
  id: string
  mistakeId: string
  name: string
  mime: string
  size: number
  createdAt: number
  blob: Blob
}

