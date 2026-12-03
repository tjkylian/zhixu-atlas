/**
 * 语境 CONTEXT 英语学习数据模型
 * -----------------
 * 内置词库按内容包分片保存在源码中，进入首页时只加载当前内容包；
 * 用户导入内容写入 englishItems，学习记录写入 englishRecords。
 * 两者都以稳定字符串 ID 关联，词库升级不会重置进度。
 */

export type EnCategory =
  | 'basic'
  | 'college'
  | 'cet'
  | 'cet6'
  | 'postgrad'
  | 'daily'
  | 'business'
  | 'travel'
  | 'academic'
  | 'cs'
  | 'ee'
  | 'mech'
  | 'civil'
  | 'med'
  | 'econ'
  | 'mgmt'
  | 'law'
  | 'art'
  | 'chem'
  | 'agri'
  | 'edu'
  | 'logistics'
  | 'media'
  | 'aviation'
  | 'mathphys'
  | 'phrase'
  | 'custom'

export type EnKind = 'word' | 'phrase' | 'sentence'

export type EnSource = 'builtin' | 'user'

/** 难度：1 入门 / 2 进阶 / 3 高阶 */
export type EnDifficulty = 1 | 2 | 3

/** 三档自评：不认识 / 模糊 / 认识（自评，不等于已掌握） */
export type Familiarity = 'unknown' | 'fuzzy' | 'known'

/** 同一单词在其他专业语境下的独立义项 */
export interface EnSense {
  packId: string
  meaning: string
  example?: string
  exampleZh?: string
}

/** 学习条目：单词、短语或句子 */
export interface EnItem {
  /** 稳定 ID：内置条目由词条文本派生，用户条目由随机 ID 派生 */
  id: string
  term: string
  kind: EnKind
  /** 首次收录的内容分类；跨分类共享时以 packs 为准 */
  category: EnCategory
  source: EnSource
  /** 所属内容包（按加载顺序合并，可多个） */
  packs?: string[]
  /** 主内容包：用于展示与统计 */
  packId?: string
  /** 美式 IPA，不含斜杠 */
  phonetic?: string
  /** 词性缩写，如 n. / v. / adj. */
  pos?: string
  /** 中文释义（句子为整句翻译） */
  meaning: string
  /** 常见搭配 */
  collocations?: string[]
  /** 英文例句（句子条目可不填） */
  example?: string
  /** 例句翻译 */
  exampleZh?: string
  /** 内容标签（场景 / 学科 / 重点词汇） */
  tags?: string[]
  /** 难度标签 */
  difficulty?: EnDifficulty
  /** 其他专业语境下的独立义项 */
  senses?: EnSense[]
  /** 内容来源（原创 / 公共领域 / 授权开放数据） */
  origin?: string
  /** 许可信息 */
  license?: string
  /** 用户导入时间；内置条目为空 */
  createdAt?: number
}

/** 单条学习记录：全部来自真实练习 */
export interface EnRecord {
  itemId: string
  /** 内容包，用于内容库的最近学习排序 */
  packId?: string
  /** 累计练习次数（TYPE 完成 + FLOW 判断） */
  exposures: number
  /** TYPE 全对次数 */
  correctCount: number
  /** TYPE 出现拼写错误的次数 */
  wrongCount: number
  /** 累计拼写错误字符数（退格修改不会清零） */
  spellingErrors: number
  /** 最近一次自评；从未评价为 null */
  familiarity: Familiarity | null
  lastStudiedAt: number | null
  lastResult: 'correct' | 'wrong' | 'rating' | null
  /** 下次复习时间；未学习为 null */
  dueAt: number | null
  /** 当前复习间隔（天，可为小数） */
  intervalDays: number
  /** 简易难度系数 */
  ease: number
}

/** TYPE 练习模式：跟打 / 部分提示默写 / 完全默写 */
export type TypingMode = 'follow' | 'hint' | 'dictation'

/** 练习内容类型筛选 */
export type EnKindFilter = 'all' | EnKind

/** 英语模块本地偏好（存 settings 表） */
export interface EnPrefs {
  autoAdvance: boolean
  caseSensitive: boolean
  typingMode: TypingMode
  ttsVoiceURI: string | null
  ttsRate: number
  /** 上次选择的练习范围，兼容旧版本地偏好 */
  lastScope: string
  /** 上次选择的词库 */
  lastPack: string
  /** 上次选择的练习内容类型 */
  lastKind: EnKindFilter
  /** 会话长度（条）：10 / 20 / 50 */
  sessionSize: number
  /** FLOW 操作音效开关 */
  sound: boolean
}

export const EN_PREFS_KEY = 'en:prefs'

export const DEFAULT_EN_PREFS: EnPrefs = {
  autoAdvance: true,
  caseSensitive: true,
  typingMode: 'follow',
  ttsVoiceURI: null,
  ttsRate: 0.95,
  lastScope: 'pack:basic',
  lastPack: 'basic',
  lastKind: 'all',
  sessionSize: 10,
  sound: true,
}
