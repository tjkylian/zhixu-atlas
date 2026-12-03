import { db } from '../db/db'
import type {
  Concept,
  Course,
  Favorite,
  LearningEvent,
  Mistake,
  MistakeKnowledgeRef,
  MistakeStatus,
  Note,
  RecentVisit,
  Relation,
} from '../types/models'
import type { EnCategory, EnItem, EnKind, EnRecord, Familiarity } from '../types/english'
import { noteRevision, saveNoteIfUnchanged } from './notesRepo'
import {
  clearDraft,
  readAllConflictSnapshots,
  readAllDrafts,
  type ConflictSnapshot,
  type NoteDraft,
} from './drafts'
import { blobToDataUrl, dataUrlToBlob } from './mistakeImages'

/**
 * 本地数据备份
 * -----------------
 * 备份包含课程、笔记、概念、概念关联，以及 v2 起新增的错题与错题图片。
 * 恢复前先用同一套分析逻辑生成预览，确认后再在单个事务里写入；
 * 只新增或补全较旧数据，从不删除现有内容，因此错误文件不会清空用户数据。
 * 注意：这是手动备份，不等于云同步。
 */

export const BACKUP_FORMAT = 'zhixu-atlas-backup'
/**
 * 格式版本保持 1：错题与图片是可选新增字段，
 * 旧版备份缺少字段时按空数组处理，旧版应用也能忽略新增字段，
 * 因此无需提升版本号即可双向兼容。
 */
export const BACKUP_VERSION = 1

const MAX_ROWS = 50000
/** 单张图片的 dataURL 上限（8MB 图片编码后约 11MB） */
const MAX_IMAGE_DATA_URL = 12 * 1024 * 1024

/** 内容完全一致时的跳过原因，不代表恢复不完整 */
export const UNCHANGED_REASON = '内容一致，无需导入'

/** 错题图片以 dataURL 写入备份，避免依赖 IndexedDB 的原生 Blob 序列化 */
export interface BackupMistakeImage {
  id: string
  mistakeId: string
  name: string
  mime: string
  size: number
  createdAt: number
  dataUrl: string
}

export interface BackupData {
  courses: Course[]
  notes: Note[]
  concepts: Concept[]
  relations: Relation[]
  /** v2 新增；旧版备份没有这两个字段时按空数组处理 */
  mistakes?: Mistake[]
  mistakeImages?: BackupMistakeImage[]
  /** 语境英语模块：用户自定义词库与学习记录（可选，旧备份没有） */
  englishItems?: EnItem[]
  englishRecords?: EnRecord[]
  /** v5 新增：统一收藏与最近学习位置（可选，旧备份没有） */
  favorites?: Favorite[]
  recentVisits?: RecentVisit[]
  /** v5 起记录的真实学习事件（可选） */
  learningEvents?: LearningEvent[]
  /** 导出时仍未能写入正式存储的草稿（可选，恢复时作为独立副本保留） */
  drafts?: NoteDraft[]
  /** 导出时存在的冲突副本（可选，恢复时作为独立副本保留） */
  conflictSnapshots?: ConflictSnapshot[]
}

export interface BackupFile {
  format: string
  version: number
  app: string
  exportedAt: string
  data: BackupData
}

export interface RestoreBucket {
  add: number
  update: number
  conflict: number
  skip: number
}

export interface RestorePlan {
  courses: RestoreBucket
  notes: RestoreBucket
  concepts: RestoreBucket
  relations: RestoreBucket
  mistakes: RestoreBucket
  mistakeImages: RestoreBucket
  englishItems: RestoreBucket
  englishRecords: RestoreBucket
  favorites: RestoreBucket
  recentVisits: RestoreBucket
  learningEvents: RestoreBucket
  /** 跳过原因 → 数量，用于向用户说明为什么没有全部导入 */
  skipReasons: Record<string, number>
  /** 非跳过的提示（例如概念的部分来源笔记失效后被裁剪） */
  warnings: Record<string, number>
  /** 记录被保留、但字段被调整的数量；不计入跳过 */
  adjustments: {
    /** 因备份中缺少所属课程，概念的课程归属被清空 */
    conceptCourseCleared: number
  }
  /** 旧备份中的示例记录被映射到现有示例的数量 */
  sampleRemap: { courses: number; notes: number }
  /** 存在「内容一致」以外的跳过，说明不是完整恢复 */
  partial: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function invalid(message: string): never {
  throw new Error(message)
}

function asString(value: unknown, label: string): string {
  if (typeof value !== 'string') invalid(`${label}缺少文本内容`)
  return value
}

function asTimestamp(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    invalid(`${label}缺少有效时间`)
  }
  return value
}

function asRows(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) invalid(`备份中的${label}列表缺失或格式不正确`)
  if (value.length > MAX_ROWS) invalid(`${label}数量异常，已停止恢复`)
  return value
}

function parseCourse(value: unknown, index: number): Course {
  const label = `第 ${index + 1} 门课程`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  return {
    id: asString(value.id, `${label}的 id`),
    title: asString(value.title, `${label}的标题`),
    source: value.source === 'sample' ? 'sample' : 'user',
    createdAt: asTimestamp(value.createdAt, `${label}的创建时间`),
    updatedAt: asTimestamp(value.updatedAt, `${label}的更新时间`),
  }
}

function parseNote(value: unknown, index: number): Note {
  const label = `第 ${index + 1} 篇笔记`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  if (!isRecord(value.content) || value.content.type !== 'doc') {
    invalid(`${label}的正文格式不正确`)
  }
  return {
    id: asString(value.id, `${label}的 id`),
    courseId: asString(value.courseId, `${label}所属课程`),
    title: asString(value.title, `${label}的标题`),
    content: value.content as Note['content'],
    text: asString(value.text, `${label}的纯文本`),
    rawMarkdown:
      typeof value.rawMarkdown === 'string' ? value.rawMarkdown : undefined,
    subject: typeof value.subject === 'string' ? value.subject : undefined,
    noteDate: typeof value.noteDate === 'string' ? value.noteDate : undefined,
    revision:
      typeof value.revision === 'number' && Number.isFinite(value.revision)
        ? value.revision
        : undefined,
    source: value.source === 'sample' ? 'sample' : 'user',
    createdAt: asTimestamp(value.createdAt, `${label}的创建时间`),
    updatedAt: asTimestamp(value.updatedAt, `${label}的更新时间`),
  }
}

function parseConcept(value: unknown, index: number): Concept {
  const label = `第 ${index + 1} 个概念`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  const noteIds = asRows(value.noteIds, `${label}的来源笔记`).filter(
    (id): id is string => typeof id === 'string',
  )
  return {
    id: asString(value.id, `${label}的 id`),
    courseId: typeof value.courseId === 'string' ? value.courseId : null,
    name: asString(value.name, `${label}的名称`),
    summary: typeof value.summary === 'string' ? value.summary : '',
    noteIds,
    createdAt: asTimestamp(value.createdAt, `${label}的创建时间`),
    updatedAt: asTimestamp(value.updatedAt, `${label}的更新时间`),
  }
}

function parseRelation(value: unknown, index: number): Relation {
  const label = `第 ${index + 1} 条概念关联`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  const kind = value.kind
  if (kind !== 'related' && kind !== 'prerequisite' && kind !== 'contrast') {
    invalid(`${label}的类型不受支持`)
  }
  return {
    id: asString(value.id, `${label}的 id`),
    fromConceptId: asString(value.fromConceptId, `${label}的起点概念`),
    toConceptId: asString(value.toConceptId, `${label}的终点概念`),
    kind,
    label: typeof value.label === 'string' ? value.label : undefined,
    createdAt: asTimestamp(value.createdAt, `${label}的创建时间`),
  }
}

function parseMistake(value: unknown, index: number): Mistake {
  const label = `第 ${index + 1} 道错题`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  const knowledge: MistakeKnowledgeRef[] = asRows(
    value.knowledge ?? [],
    `${label}的知识点`,
  ).map((item, refIndex) => {
    const refLabel = `${label}的第 ${refIndex + 1} 个知识点`
    if (!isRecord(item)) invalid(`${refLabel}格式不正确`)
    const source = item.source
    if (source !== 'question' && source !== 'analysis' && source !== 'recommended') {
      invalid(`${refLabel}来源不受支持`)
    }
    return {
      key: asString(item.key, `${refLabel}的键`),
      name: asString(item.name, `${refLabel}的名称`),
      source: source as MistakeKnowledgeRef['source'],
      plateId: typeof item.plateId === 'string' ? item.plateId : undefined,
      reason: typeof item.reason === 'string' ? item.reason : undefined,
    }
  })
  const status: MistakeStatus = value.status === 'mastered' ? 'mastered' : 'review'
  const questionImages = asRows(
    value.questionImages ?? [],
    `${label}的图片列表`,
  ).filter((id): id is string => typeof id === 'string')
  return {
    id: asString(value.id, `${label}的 id`),
    courseId: typeof value.courseId === 'string' ? value.courseId : null,
    sourceNoteId: typeof value.sourceNoteId === 'string' ? value.sourceNoteId : null,
    sourceNoteTitle:
      typeof value.sourceNoteTitle === 'string' ? value.sourceNoteTitle : null,
    title: typeof value.title === 'string' ? value.title : '',
    question: typeof value.question === 'string' ? value.question : '',
    questionImages,
    wrongAnswer: typeof value.wrongAnswer === 'string' ? value.wrongAnswer : '',
    answer: typeof value.answer === 'string' ? value.answer : '',
    analysis: typeof value.analysis === 'string' ? value.analysis : '',
    reason: typeof value.reason === 'string' ? value.reason : '',
    rawText: typeof value.rawText === 'string' ? value.rawText : '',
    knowledge,
    status,
    createdAt: asTimestamp(value.createdAt, `${label}的创建时间`),
    updatedAt: asTimestamp(value.updatedAt, `${label}的更新时间`),
    revision:
      typeof value.revision === 'number' && Number.isFinite(value.revision)
        ? value.revision
        : 1,
  }
}

function parseMistakeImage(value: unknown, index: number): BackupMistakeImage {
  const label = `第 ${index + 1} 张错题图片`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  const dataUrl = asString(value.dataUrl, `${label}的数据`)
  if (!dataUrl.startsWith('data:image/')) invalid(`${label}不是有效的图片数据`)
  if (dataUrl.length > MAX_IMAGE_DATA_URL) invalid(`${label}体积异常，已停止恢复`)
  return {
    id: asString(value.id, `${label}的 id`),
    mistakeId: asString(value.mistakeId, `${label}所属错题`),
    name: typeof value.name === 'string' ? value.name : '截图',
    mime: typeof value.mime === 'string' ? value.mime : 'image/png',
    size: asTimestamp(value.size, `${label}的大小`),
    createdAt: asTimestamp(value.createdAt, `${label}的创建时间`),
    dataUrl,
  }
}

/** 语境英语：用户自定义词条与学习记录（旧备份没有这两个字段） */
const EN_KINDS: EnKind[] = ['word', 'phrase', 'sentence']
const EN_CATEGORIES: EnCategory[] = [
  'basic',
  'college',
  'cet',
  'ee',
  'cs',
  'phrase',
  'custom',
]
const FAMILIARITIES: Familiarity[] = ['unknown', 'fuzzy', 'known']

function parseEnglishItem(value: unknown, index: number): EnItem {
  const label = `第 ${index + 1} 条自定义词条`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  const kind = EN_KINDS.includes(value.kind as EnKind)
    ? (value.kind as EnKind)
    : 'word'
  const category = EN_CATEGORIES.includes(value.category as EnCategory)
    ? (value.category as EnCategory)
    : 'custom'
  return {
    id: asString(value.id, `${label}的 id`),
    term: asString(value.term, `${label}的英文`),
    kind,
    category,
    source: value.source === 'builtin' ? 'builtin' : 'user',
    phonetic: typeof value.phonetic === 'string' ? value.phonetic : undefined,
    pos: typeof value.pos === 'string' ? value.pos : undefined,
    meaning: typeof value.meaning === 'string' ? value.meaning : '',
    collocations: Array.isArray(value.collocations)
      ? value.collocations.filter((item): item is string => typeof item === 'string')
      : undefined,
    example: typeof value.example === 'string' ? value.example : undefined,
    exampleZh: typeof value.exampleZh === 'string' ? value.exampleZh : undefined,
    tags: Array.isArray(value.tags)
      ? value.tags.filter((item): item is string => typeof item === 'string')
      : undefined,
    createdAt:
      typeof value.createdAt === 'number' && Number.isFinite(value.createdAt)
        ? value.createdAt
        : undefined,
  }
}

function asCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : 0
}

function parseEnglishRecord(value: unknown, index: number): EnRecord {
  const label = `第 ${index + 1} 条英语学习记录`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  const familiarity = FAMILIARITIES.includes(value.familiarity as Familiarity)
    ? (value.familiarity as Familiarity)
    : null
  const lastResult =
    value.lastResult === 'correct' ||
    value.lastResult === 'wrong' ||
    value.lastResult === 'rating'
      ? value.lastResult
      : null
  return {
    itemId: asString(value.itemId, `${label}的条目 id`),
    exposures: asCount(value.exposures),
    correctCount: asCount(value.correctCount),
    wrongCount: asCount(value.wrongCount),
    spellingErrors: asCount(value.spellingErrors),
    familiarity,
    lastStudiedAt:
      typeof value.lastStudiedAt === 'number' &&
      Number.isFinite(value.lastStudiedAt)
        ? value.lastStudiedAt
        : null,
    lastResult,
    dueAt:
      typeof value.dueAt === 'number' && Number.isFinite(value.dueAt)
        ? value.dueAt
        : null,
    intervalDays: asCount(value.intervalDays),
    ease: asCount(value.ease) || 2.3,
  }
}

const FAVORITE_TYPES = ['concept', 'model', 'note', 'english'] as const
const VISIT_KINDS = ['note', 'concept', 'english'] as const
const EVENT_TYPES = [
  'note_opened',
  'note_edited',
  'concept_reviewed',
  'session',
  'mistake_created',
] as const
const EVENT_ENTITY_TYPES = [
  'course',
  'note',
  'concept',
  'canvas',
  'mistake',
] as const

function parseFavorite(value: unknown, index: number): Favorite {
  const label = `第 ${index + 1} 条收藏`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  const type = FAVORITE_TYPES.find((item) => item === value.type)
  if (!type) invalid(`${label}的类型不受支持`)
  const targetId = asString(value.targetId, `${label}的内容 id`)
  return {
    key: typeof value.key === 'string' && value.key ? value.key : `${type}:${targetId}`,
    type,
    targetId,
    label: typeof value.label === 'string' ? value.label : targetId,
    sub: typeof value.sub === 'string' ? value.sub : undefined,
    createdAt: asTimestamp(value.createdAt, `${label}的收藏时间`),
  }
}

function parseRecentVisit(value: unknown, index: number): RecentVisit {
  const label = `第 ${index + 1} 条最近位置`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  const kind = VISIT_KINDS.find((item) => item === value.kind)
  if (!kind) invalid(`${label}的模块不受支持`)
  const payload =
    typeof value.payload === 'string' && value.payload.length <= 8000
      ? value.payload
      : undefined
  return {
    kind,
    targetId: asString(value.targetId, `${label}的目标 id`),
    subId: typeof value.subId === 'string' ? value.subId : null,
    label: typeof value.label === 'string' ? value.label : '学习位置',
    updatedAt: asTimestamp(value.updatedAt, `${label}的更新时间`),
    payload,
  }
}

function parseLearningEvent(value: unknown, index: number): LearningEvent {
  const label = `第 ${index + 1} 条学习事件`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  const type = EVENT_TYPES.find((item) => item === value.type)
  if (!type) invalid(`${label}的类型不受支持`)
  const entityType =
    value.entityType === null
      ? null
      : EVENT_ENTITY_TYPES.find((item) => item === value.entityType)
  if (value.entityType !== null && !entityType) {
    invalid(`${label}的实体类型不受支持`)
  }
  return {
    id: asString(value.id, `${label}的 id`),
    type,
    entityType: entityType ?? null,
    entityId: typeof value.entityId === 'string' ? value.entityId : null,
    payload: isRecord(value.payload) ? value.payload : undefined,
    createdAt: asTimestamp(value.createdAt, `${label}的发生时间`),
  }
}

function parseDraftEntry(value: unknown, index: number): NoteDraft {
  const label = `第 ${index + 1} 条未落库草稿`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  if (!isRecord(value.content) || value.content.type !== 'doc') {
    invalid(`${label}的正文格式不正确`)
  }
  return {
    noteId: asString(value.noteId, `${label}的笔记 id`),
    title: typeof value.title === 'string' ? value.title : '',
    content: value.content as Note['content'],
    text: asString(value.text, `${label}的纯文本`),
    baseRevision:
      typeof value.baseRevision === 'number' &&
      Number.isFinite(value.baseRevision)
        ? value.baseRevision
        : undefined,
    baseUpdatedAt:
      typeof value.baseUpdatedAt === 'number' &&
      Number.isFinite(value.baseUpdatedAt)
        ? value.baseUpdatedAt
        : 0,
    savedAt: asTimestamp(value.savedAt, `${label}的草稿时间`),
  }
}

function parseConflictEntry(value: unknown, index: number): ConflictSnapshot {
  const label = `第 ${index + 1} 份冲突副本`
  if (!isRecord(value)) invalid(`${label}格式不正确`)
  if (!isRecord(value.content) || value.content.type !== 'doc') {
    invalid(`${label}的正文格式不正确`)
  }
  if (value.side !== 'local' && value.side !== 'remote') {
    invalid(`${label}的来源不受支持`)
  }
  return {
    id: asString(value.id, `${label}的 id`),
    noteId: asString(value.noteId, `${label}的笔记 id`),
    courseId: typeof value.courseId === 'string' ? value.courseId : undefined,
    title: typeof value.title === 'string' ? value.title : '',
    content: value.content as Note['content'],
    text: asString(value.text, `${label}的纯文本`),
    rawMarkdown:
      typeof value.rawMarkdown === 'string' ? value.rawMarkdown : undefined,
    side: value.side,
    revision:
      typeof value.revision === 'number' && Number.isFinite(value.revision)
        ? value.revision
        : 0,
    savedAt: asTimestamp(value.savedAt, `${label}的保存时间`),
  }
}

/** 严格校验备份文件；任何结构问题都在写入数据库之前抛出 */
export function parseBackup(text: string): BackupFile {  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    invalid('文件不是有效的 JSON，可能已经损坏。')
  }
  if (!isRecord(parsed)) invalid('备份文件结构不正确。')
  if (parsed.format !== BACKUP_FORMAT) invalid('这不是知序导出的备份文件。')

  const version = parsed.version
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    invalid('备份文件缺少有效版本号。')
  }
  if (version > BACKUP_VERSION) {
    invalid(`备份版本 ${version} 高于当前支持的 ${BACKUP_VERSION}，请升级知序后再恢复。`)
  }

  const data = parsed.data
  if (!isRecord(data)) invalid('备份文件缺少数据部分。')

  return {
    format: BACKUP_FORMAT,
    version,
    app: typeof parsed.app === 'string' ? parsed.app : '知序 ATLAS',
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : '',
    data: {
      courses: asRows(data.courses, '课程').map(parseCourse),
      notes: asRows(data.notes, '笔记').map(parseNote),
      concepts: asRows(data.concepts, '概念').map(parseConcept),
      relations: asRows(data.relations, '关联').map(parseRelation),
      // v1 备份没有错题字段，按空数组兼容
      mistakes:
        data.mistakes === undefined
          ? []
          : asRows(data.mistakes, '错题').map(parseMistake),
      mistakeImages:
        data.mistakeImages === undefined
          ? []
          : asRows(data.mistakeImages, '错题图片').map(parseMistakeImage),
      // 语境英语为 v1 之后的可选字段，旧备份缺少时按空数组处理
      englishItems:
        data.englishItems === undefined
          ? []
          : asRows(data.englishItems, '自定义词条').map(parseEnglishItem),
      englishRecords:
        data.englishRecords === undefined
          ? []
          : asRows(data.englishRecords, '英语学习记录').map(parseEnglishRecord),
      favorites:
        data.favorites === undefined
          ? []
          : asRows(data.favorites, '收藏').map(parseFavorite),
      recentVisits:
        data.recentVisits === undefined
          ? []
          : asRows(data.recentVisits, '最近学习位置').map(parseRecentVisit),
      learningEvents:
        data.learningEvents === undefined
          ? []
          : asRows(data.learningEvents, '学习事件').map(parseLearningEvent),
      drafts:
        data.drafts === undefined
          ? []
          : asRows(data.drafts, '未落库草稿').map(parseDraftEntry),
      conflictSnapshots:
        data.conflictSnapshots === undefined
          ? []
          : asRows(data.conflictSnapshots, '冲突副本').map(parseConflictEntry),
    },
  }
}

/**
 * 备份前先安全落库本地草稿：
 * - 仅当草稿基线仍等于数据库版本时才提交，绝不覆盖其他标签页的新版本；
 * - 无法安全提交的草稿原样返回，由备份文件一并携带，避免正文丢失。
 */
async function settleLocalDrafts(): Promise<NoteDraft[]> {
  const unresolved: NoteDraft[] = []
  for (const draft of readAllDrafts()) {
    let note: Note | undefined
    try {
      note = await db.notes.get(draft.noteId)
    } catch {
      unresolved.push(draft)
      continue
    }
    if (!note) {
      unresolved.push(draft)
      continue
    }
    if (sameNote(note, { ...note, title: draft.title, content: draft.content, text: draft.text })) {
      clearDraft(draft.noteId)
      continue
    }
    const currentRevision = noteRevision(note)
    const basedOnCurrent =
      typeof draft.baseRevision === 'number'
        ? draft.baseRevision === currentRevision
        : draft.baseUpdatedAt === note.updatedAt
    if (!basedOnCurrent) {
      unresolved.push(draft)
      continue
    }
    try {
      const result = await saveNoteIfUnchanged(
        {
          noteId: draft.noteId,
          title: draft.title.trim() || note.title.trim() || '未命名笔记',
          subject: draft.subject ?? note.subject,
          noteDate: draft.noteDate ?? note.noteDate,
          content: draft.content,
          text: draft.text,
        },
        currentRevision,
      )
      if (result.status === 'saved') {
        clearDraft(draft.noteId)
      } else {
        unresolved.push(draft)
      }
    } catch {
      unresolved.push(draft)
    }
  }
  return unresolved
}

/** 生成一份带格式与版本信息的当前数据快照 */
export async function createBackup(): Promise<BackupFile> {
  const pendingDrafts = await settleLocalDrafts()
  const conflictSnapshots = readAllConflictSnapshots()
  const [
    courses,
    notes,
    concepts,
    relations,
    mistakes,
    images,
    englishItems,
    englishRecords,
    favorites,
    recentVisits,
    learningEvents,
  ] =
    await Promise.all([
      db.courses.toArray(),
      db.notes.toArray(),
      db.concepts.toArray(),
      db.relations.toArray(),
      db.mistakes.toArray(),
      db.mistakeImages.toArray(),
      db.englishItems.toArray(),
      db.englishRecords.toArray(),
      db.favorites.toArray(),
      db.recentVisits.toArray(),
      db.learningEvents.toArray(),
    ])
  const mistakeImages: BackupMistakeImage[] = await Promise.all(
    images.map(async (image) => ({
      id: image.id,
      mistakeId: image.mistakeId,
      name: image.name,
      mime: image.mime,
      size: image.size,
      createdAt: image.createdAt,
      dataUrl: await blobToDataUrl(image.blob),
    })),
  )
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: '知序 ATLAS',
    exportedAt: new Date().toISOString(),
    data: {
      courses,
      notes,
      concepts,
      relations,
      mistakes,
      mistakeImages,
      englishItems,
      englishRecords,
      favorites,
      recentVisits,
      learningEvents,
      ...(pendingDrafts.length > 0 ? { drafts: pendingDrafts } : {}),
      ...(conflictSnapshots.length > 0 ? { conflictSnapshots } : {}),
    },
  }
}

export function backupFileName(at = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `zhixu-atlas-backup-${at.getFullYear()}${pad(at.getMonth() + 1)}${pad(
    at.getDate(),
  )}-${pad(at.getHours())}${pad(at.getMinutes())}.json`
}

export function downloadBackup(backup: BackupFile): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = backupFileName()
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function emptyBucket(): RestoreBucket {
  return { add: 0, update: 0, conflict: 0, skip: 0 }
}

function emptyPlan(): RestorePlan {
  return {
    courses: emptyBucket(),
    notes: emptyBucket(),
    concepts: emptyBucket(),
    relations: emptyBucket(),
    mistakes: emptyBucket(),
    mistakeImages: emptyBucket(),
    englishItems: emptyBucket(),
    englishRecords: emptyBucket(),
    favorites: emptyBucket(),
    recentVisits: emptyBucket(),
    learningEvents: emptyBucket(),
    skipReasons: {},
    warnings: {},
    adjustments: { conceptCourseCleared: 0 },
    sampleRemap: { courses: 0, notes: 0 },
    partial: false,
  }
}

function addSkip(plan: RestorePlan, reason: string): void {
  plan.skipReasons[reason] = (plan.skipReasons[reason] ?? 0) + 1
  if (reason !== UNCHANGED_REASON) plan.partial = true
}

function addWarning(plan: RestorePlan, reason: string): void {
  plan.warnings[reason] = (plan.warnings[reason] ?? 0) + 1
}

function sameStringList(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false
  return a.every((value, index) => value === b[index])
}

function sameNote(a: Note, b: Note): boolean {
  return (
    a.title === b.title &&
    a.text === b.text &&
    JSON.stringify(a.content) === JSON.stringify(b.content)
  )
}

/**
 * 预览与写入共用同一套分析逻辑：
 * - apply=false 时只读取，返回将要发生的变化
 * - apply=true 时在同一事务内写入，返回实际结果
 *
 * 示例数据去重：
 * 备份中 source === 'sample' 的课程/笔记，会优先映射到当前环境中同名的示例记录，
 * 并重写笔记、概念的引用。用户数据只按 ID 匹配，绝不按标题合并。
 */
async function runRestore(backup: BackupFile, apply: boolean): Promise<RestorePlan> {
  const plan = emptyPlan()

  await db.transaction(
    'rw',
    [
      db.courses,
      db.notes,
      db.concepts,
      db.relations,
      db.mistakes,
      db.mistakeImages,
      db.englishItems,
      db.englishRecords,
      db.favorites,
      db.recentVisits,
      db.learningEvents,
    ],
    async () => {
      const existingCourses = await db.courses.toArray()
      const courseById = new Map(existingCourses.map((course) => [course.id, course]))
      const sampleCourseByTitle = new Map<string, Course>()
      existingCourses.forEach((course) => {
        if (course.source === 'sample') sampleCourseByTitle.set(course.title, course)
      })

      const courseMap = new Map<string, string>()
      const knownCourseIds = new Set(existingCourses.map((course) => course.id))

      for (const course of backup.data.courses) {
        let targetId = course.id
        if (course.source === 'sample') {
          const match = sampleCourseByTitle.get(course.title)
          if (match && match.id !== course.id) {
            targetId = match.id
            plan.sampleRemap.courses += 1
          }
        }
        courseMap.set(course.id, targetId)

        const existing = courseById.get(targetId)
        if (!existing) {
          plan.courses.add += 1
          knownCourseIds.add(targetId)
          if (apply) await db.courses.add({ ...course, id: targetId })
          continue
        }
        if (
          existing.title === course.title &&
          existing.source === course.source
        ) {
          plan.courses.skip += 1
          addSkip(plan, UNCHANGED_REASON)
        } else if (course.updatedAt > existing.updatedAt) {
          plan.courses.update += 1
          if (apply) await db.courses.put({ ...course, id: targetId })
        } else if (course.updatedAt === existing.updatedAt) {
          plan.courses.conflict += 1
          plan.courses.skip += 1
          addSkip(plan, '同一时间戳下内容不同，已跳过')
        } else {
          plan.courses.skip += 1
          addSkip(plan, '本地版本较新，已保留本地')
        }
      }

      const existingNotes = await db.notes.toArray()
      const noteById = new Map(existingNotes.map((note) => [note.id, note]))
      const sampleNoteByKey = new Map<string, Note>()
      existingNotes.forEach((note) => {
        if (note.source === 'sample') {
          sampleNoteByKey.set(`${note.courseId}::${note.title}`, note)
        }
      })

      const noteMap = new Map<string, string>()
      const knownNoteIds = new Set(existingNotes.map((note) => note.id))

      for (const note of backup.data.notes) {
        const courseId = courseMap.get(note.courseId) ?? note.courseId
        if (!knownCourseIds.has(courseId)) {
          plan.notes.skip += 1
          addSkip(plan, '缺少所属课程')
          continue
        }

        let targetId = note.id
        if (note.source === 'sample') {
          const match = sampleNoteByKey.get(`${courseId}::${note.title}`)
          if (match && match.id !== note.id) {
            targetId = match.id
            plan.sampleRemap.notes += 1
          }
        }
        noteMap.set(note.id, targetId)

        const existing = noteById.get(targetId)
        if (!existing) {
          plan.notes.add += 1
          knownNoteIds.add(targetId)
          if (apply) {
            await db.notes.add({
              ...note,
              id: targetId,
              courseId,
              revision: note.revision ?? 0,
            })
          }
          continue
        }
        if (sameNote(existing, note)) {
          plan.notes.skip += 1
          addSkip(plan, UNCHANGED_REASON)
        } else if (note.updatedAt > existing.updatedAt) {
          plan.notes.update += 1
          if (apply) {
            await db.notes.put({
              ...note,
              id: targetId,
              courseId,
              revision: noteRevision(existing) + 1,
            })
          }
        } else if (note.updatedAt === existing.updatedAt) {
          plan.notes.conflict += 1
          plan.notes.skip += 1
          addSkip(plan, '同一时间戳下内容不同，已跳过')
        } else {
          plan.notes.skip += 1
          addSkip(plan, '本地版本较新，已保留本地')
        }
      }

      /**
       * 未落库草稿与冲突副本：一律恢复为独立副本，绝不覆盖正式笔记。
       * 使用确定性 id，重复恢复不会产生无限副本。
       */
      const incomingCopies: Array<{
        copyId: string
        sourceNoteId: string
        courseId?: string
        title: string
        content: Note['content']
        text: string
        rawMarkdown?: string
        createdAt: number
        suffix: string
      }> = [
        ...(backup.data.drafts ?? []).map((draft) => ({
          copyId: `draftcopy-${draft.noteId}-${draft.savedAt}`,
          sourceNoteId: draft.noteId,
          title: draft.title,
          content: draft.content,
          text: draft.text,
          createdAt: draft.savedAt,
          suffix: '（未落库草稿）',
        })),
        ...(backup.data.conflictSnapshots ?? []).map((snapshot) => ({
          copyId: `conflictcopy-${snapshot.id}`,
          sourceNoteId: snapshot.noteId,
          courseId: snapshot.courseId,
          title: snapshot.title,
          content: snapshot.content,
          text: snapshot.text,
          rawMarkdown: snapshot.rawMarkdown,
          createdAt: snapshot.savedAt,
          suffix: snapshot.side === 'local' ? '（冲突副本 · 本地）' : '（冲突副本 · 数据库）',
        })),
      ]

      for (const copy of incomingCopies) {
        const targetNoteId = noteMap.get(copy.sourceNoteId) ?? copy.sourceNoteId
        const baseNote = await db.notes.get(targetNoteId)
        const mappedCourse = copy.courseId
          ? courseMap.get(copy.courseId) ?? copy.courseId
          : undefined
        const courseId = baseNote?.courseId ?? (mappedCourse && knownCourseIds.has(mappedCourse) ? mappedCourse : null)
        if (!courseId) {
          addWarning(plan, '草稿副本缺少所属课程，未恢复')
          continue
        }
        const existingCopy = await db.notes.get(copy.copyId)
        if (existingCopy) {
          plan.notes.skip += 1
          addSkip(plan, UNCHANGED_REASON)
          continue
        }
        if (baseNote && sameNote(baseNote, { ...baseNote, title: copy.title, content: copy.content, text: copy.text })) {
          plan.notes.skip += 1
          addSkip(plan, UNCHANGED_REASON)
          continue
        }
        plan.notes.add += 1
        addWarning(plan, '未落库草稿或冲突副本已恢复为独立笔记')
        if (apply) {
          await db.notes.add({
            id: copy.copyId,
            courseId,
            title: `${copy.title.trim() || '未命名笔记'}${copy.suffix}`,
            content: copy.content,
            text: copy.text,
            rawMarkdown: copy.rawMarkdown,
            source: 'user',
            revision: 0,
            createdAt: copy.createdAt || Date.now(),
            updatedAt: copy.createdAt || Date.now(),
          })
        }
      }

      const existingConcepts = await db.concepts.toArray()
      const conceptById = new Map(
        existingConcepts.map((concept) => [concept.id, concept]),
      )
      const knownConceptIds = new Set(
        existingConcepts.map((concept) => concept.id),
      )

      for (const concept of backup.data.concepts) {
        const mappedCourse = concept.courseId
          ? courseMap.get(concept.courseId) ?? concept.courseId
          : null
        const courseId =
          mappedCourse && knownCourseIds.has(mappedCourse) ? mappedCourse : null
        const noteIds = concept.noteIds
          .map((id) => noteMap.get(id) ?? id)
          .filter((id) => knownNoteIds.has(id))
        const notesTrimmed = noteIds.length !== concept.noteIds.length
        /** 记录本身保留，但课程归属会被清空 */
        const courseCleared = Boolean(concept.courseId) && courseId === null

        const safe: Concept = { ...concept, courseId, noteIds }
        /** 只有记录真的被新增/更新时，字段调整才真的发生 */
        const noteAdjustments = () => {
          if (notesTrimmed) {
            addWarning(plan, '概念的部分来源笔记缺失，已裁剪')
          }
          if (courseCleared) {
            plan.adjustments.conceptCourseCleared += 1
          }
        }
        const existing = conceptById.get(safe.id)
        if (!existing) {
          plan.concepts.add += 1
          knownConceptIds.add(safe.id)
          noteAdjustments()
          if (apply) await db.concepts.add(safe)
          continue
        }
        if (
          existing.name === safe.name &&
          existing.summary === safe.summary &&
          existing.courseId === safe.courseId &&
          sameStringList(existing.noteIds, safe.noteIds)
        ) {
          plan.concepts.skip += 1
          addSkip(plan, UNCHANGED_REASON)
        } else if (safe.updatedAt > existing.updatedAt) {
          plan.concepts.update += 1
          noteAdjustments()
          if (apply) await db.concepts.put(safe)
        } else if (safe.updatedAt === existing.updatedAt) {
          plan.concepts.conflict += 1
          plan.concepts.skip += 1
          addSkip(plan, '同一时间戳下内容不同，已跳过')
        } else {
          plan.concepts.skip += 1
          addSkip(plan, '本地版本较新，已保留本地')
        }
      }

      for (const relation of backup.data.relations) {
        if (
          !knownConceptIds.has(relation.fromConceptId) ||
          !knownConceptIds.has(relation.toConceptId)
        ) {
          plan.relations.skip += 1
          addSkip(plan, '关联的概念缺失')
          continue
        }
        const existing = await db.relations.get(relation.id)
        if (existing) {
          plan.relations.skip += 1
          addSkip(plan, '关联已存在')
        } else {
          plan.relations.add += 1
          if (apply) await db.relations.add(relation)
        }
      }

      // 错题：按 id 去重；课程或来源笔记缺失时保留记录并清空悬空引用
      const existingMistakes = await db.mistakes.toArray()
      const mistakeById = new Map(existingMistakes.map((item) => [item.id, item]))
      const knownMistakeIds = new Set(existingMistakes.map((item) => item.id))

      for (const mistake of backup.data.mistakes ?? []) {
        const mappedCourse = mistake.courseId
          ? courseMap.get(mistake.courseId) ?? mistake.courseId
          : null
        const courseId =
          mappedCourse && knownCourseIds.has(mappedCourse) ? mappedCourse : null
        const mappedNote = mistake.sourceNoteId
          ? noteMap.get(mistake.sourceNoteId) ?? mistake.sourceNoteId
          : null
        const sourceNoteId =
          mappedNote && knownNoteIds.has(mappedNote) ? mappedNote : null
        const safe: Mistake = {
          ...mistake,
          courseId,
          sourceNoteId,
          revision: mistake.revision ?? 1,
        }
        const existing = mistakeById.get(safe.id)
        if (!existing) {
          plan.mistakes.add += 1
          knownMistakeIds.add(safe.id)
          if (apply) await db.mistakes.add(safe)
        } else if (safe.updatedAt > existing.updatedAt) {
          plan.mistakes.update += 1
          if (apply) await db.mistakes.put(safe)
        } else if (safe.updatedAt === existing.updatedAt) {
          plan.mistakes.skip += 1
          addSkip(plan, '错题已存在且内容一致')
        } else {
          plan.mistakes.skip += 1
          addSkip(plan, '本地错题较新，已保留本地')
        }
      }

      // 图片：先校验 dataURL 与声明大小，再写入 Blob
      const existingImages = await db.mistakeImages.toArray()
      const knownImageIds = new Set(existingImages.map((item) => item.id))

      for (const image of backup.data.mistakeImages ?? []) {
        if (!knownMistakeIds.has(image.mistakeId)) {
          plan.mistakeImages.skip += 1
          addSkip(plan, '错题图片所属错题缺失')
          continue
        }
        if (knownImageIds.has(image.id)) {
          plan.mistakeImages.skip += 1
          addSkip(plan, UNCHANGED_REASON)
          continue
        }
        let blob: Blob
        try {
          blob = dataUrlToBlob(image.dataUrl, image.mime)
        } catch {
          plan.mistakeImages.skip += 1
          addWarning(plan, '错题图片数据损坏，已跳过')
          continue
        }
        if (image.size > 0 && blob.size !== image.size) {
          plan.mistakeImages.skip += 1
          addWarning(plan, '错题图片资源校验失败，已跳过')
          continue
        }
        plan.mistakeImages.add += 1
        knownImageIds.add(image.id)
        if (apply) {
          await db.mistakeImages.add({
            id: image.id,
            mistakeId: image.mistakeId,
            name: image.name,
            mime: image.mime,
            size: blob.size,
            createdAt: image.createdAt,
            blob,
          })
        }
      }

      // 语境英语：只恢复用户自定义词条；内置词条来自源码，不需要写入数据库
      const existingItems = await db.englishItems.toArray()
      // 内置词条来自源码分片，按稳定 ID 前缀判断，无需加载全部词库
      const knownItemIds = new Set<string>(
        existingItems.map((item) => item.id),
      )
      const existingItemById = new Map(existingItems.map((item) => [item.id, item]))
      const existingTerms = new Set(
        existingItems.map((item) => item.term.trim().toLocaleLowerCase()),
      )

      for (const item of backup.data.englishItems ?? []) {
        if (item.source === 'builtin') {
          plan.englishItems.skip += 1
          addSkip(plan, UNCHANGED_REASON)
          continue
        }
        const key = item.term.trim().toLocaleLowerCase()
        if (!key) {
          plan.englishItems.skip += 1
          addSkip(plan, '自定义词条缺少英文内容')
          continue
        }
        if (existingItemById.has(item.id)) {
          plan.englishItems.skip += 1
          addSkip(plan, UNCHANGED_REASON)
          continue
        }
        if (existingTerms.has(key)) {
          plan.englishItems.skip += 1
          addSkip(plan, '已存在相同词条')
          continue
        }
        plan.englishItems.add += 1
        existingItemById.set(item.id, item)
        existingTerms.add(key)
        knownItemIds.add(item.id)
        if (apply) await db.englishItems.add({ ...item, category: 'custom' })
      }

      // 学习记录：按条目 ID 合并，保留最近一次练习时间较新的一方
      const existingRecords = await db.englishRecords.toArray()
      const recordById = new Map(existingRecords.map((record) => [record.itemId, record]))

      for (const record of backup.data.englishRecords ?? []) {
        const isBuiltin = /^en:[ws]:/.test(record.itemId)
        if (!isBuiltin && !knownItemIds.has(record.itemId)) {
          plan.englishRecords.skip += 1
          addSkip(plan, '学习记录对应的词条缺失')
          continue
        }
        const existing = recordById.get(record.itemId)
        const backupTime = record.lastStudiedAt ?? 0
        if (!existing) {
          plan.englishRecords.add += 1
          recordById.set(record.itemId, record)
          if (apply) await db.englishRecords.put(record)
          continue
        }
        const localTime = existing.lastStudiedAt ?? 0
        if (backupTime > localTime) {
          plan.englishRecords.update += 1
          recordById.set(record.itemId, record)
          if (apply) await db.englishRecords.put(record)
        } else {
          plan.englishRecords.skip += 1
          addSkip(plan, backupTime === localTime ? UNCHANGED_REASON : '本地学习记录较新')
        }
      }

      // 收藏：按稳定 key 并集合并；已存在即视为一致，不做覆盖
      const existingFavorites = await db.favorites.toArray()
      const knownFavoriteKeys = new Set(existingFavorites.map((item) => item.key))
      for (const favorite of backup.data.favorites ?? []) {
        if (knownFavoriteKeys.has(favorite.key)) {
          plan.favorites.skip += 1
          addSkip(plan, UNCHANGED_REASON)
          continue
        }
        plan.favorites.add += 1
        knownFavoriteKeys.add(favorite.key)
        if (apply) await db.favorites.put(favorite)
      }

      // 最近学习位置：同一模块只保留较新的一条
      const existingVisits = await db.recentVisits.toArray()
      const visitByKind = new Map(existingVisits.map((item) => [item.kind, item]))
      for (const visit of backup.data.recentVisits ?? []) {
        const existing = visitByKind.get(visit.kind)
        if (!existing) {
          plan.recentVisits.add += 1
          visitByKind.set(visit.kind, visit)
          if (apply) await db.recentVisits.put(visit)
          continue
        }
        if (visit.updatedAt > existing.updatedAt) {
          plan.recentVisits.update += 1
          visitByKind.set(visit.kind, visit)
          if (apply) await db.recentVisits.put(visit)
        } else {
          plan.recentVisits.skip += 1
          addSkip(
            plan,
            visit.updatedAt === existing.updatedAt
              ? UNCHANGED_REASON
              : '本地学习位置较新',
          )
        }
      }

      // 学习事件：按 id 去重，只新增缺失事件
      const existingEvents = await db.learningEvents.toArray()
      const knownEventIds = new Set(existingEvents.map((item) => item.id))
      for (const event of backup.data.learningEvents ?? []) {
        if (knownEventIds.has(event.id)) {
          plan.learningEvents.skip += 1
          addSkip(plan, UNCHANGED_REASON)
          continue
        }
        plan.learningEvents.add += 1
        knownEventIds.add(event.id)
        if (apply) await db.learningEvents.put(event)
      }
    },
  )

  return plan
}

/** 只读分析：恢复前的预览，不会写入任何数据 */
export async function planRestore(backup: BackupFile): Promise<RestorePlan> {
  return runRestore(backup, false)
}

/** 合并恢复；返回的是事务内实际处理结果，与预览使用同一套规则 */
export async function restoreBackup(backup: BackupFile): Promise<RestorePlan> {
  return runRestore(backup, true)
}
