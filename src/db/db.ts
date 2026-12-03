import Dexie, { type Table } from 'dexie'
import type {
  Canvas,
  Concept,
  Course,
  Favorite,
  GlossaryCacheEntry,
  LearningEvent,
  Mistake,
  MistakeImage,
  Note,
  RecentVisit,
  Relation,
  Setting,
} from '../types/models'
import type { EnItem, EnRecord } from '../types/english'

class AtlasDB extends Dexie {
  courses!: Table<Course, string>
  notes!: Table<Note, string>
  concepts!: Table<Concept, string>
  relations!: Table<Relation, string>
  canvases!: Table<Canvas, string>
  learningEvents!: Table<LearningEvent, string>
  settings!: Table<Setting, string>
  glossaryCache!: Table<GlossaryCacheEntry, string>
  mistakes!: Table<Mistake, string>
  mistakeImages!: Table<MistakeImage, string>
  englishItems!: Table<EnItem, string>
  englishRecords!: Table<EnRecord, string>
  favorites!: Table<Favorite, string>
  recentVisits!: Table<RecentVisit, string>

  constructor() {
    super('zhixu-atlas')
    this.version(1).stores({
      courses: 'id, title, createdAt, updatedAt',
      notes: 'id, courseId, title, createdAt, updatedAt',
      concepts: 'id, courseId, name, createdAt',
      relations: 'id, fromConceptId, toConceptId, createdAt',
      canvases: 'id, courseId, createdAt',
      learningEvents: 'id, type, entityId, createdAt',
      settings: 'key',
    })
    // v2 只新增知识卡片缓存，不修改既有表结构
    this.version(2).stores({
      glossaryCache: 'key, name, fetchedAt',
    })
    // v3 新增错题本；图片 Blob 独立存表，既有表结构不变
    this.version(3).stores({
      mistakes: 'id, courseId, sourceNoteId, status, createdAt, updatedAt',
      mistakeImages: 'id, mistakeId, createdAt',
    })
    // v4 新增语境英语模块：用户导入内容与学习记录，内置词库不写入数据库
    this.version(4).stores({
      englishItems: 'id, kind, category, source, term',
      englishRecords: 'itemId, dueAt, lastStudiedAt, familiarity',
    })
    // v5 新增统一收藏与最近学习位置；只新增表，旧数据原样保留
    this.version(5).stores({
      favorites: 'key, type, targetId, createdAt',
      recentVisits: 'kind, updatedAt',
    })
  }
}

export const db = new AtlasDB()

export function newId(): string {
  return crypto.randomUUID()
}
