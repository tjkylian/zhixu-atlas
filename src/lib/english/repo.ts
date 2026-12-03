import { db, newId } from '../../db/db'
import {
  DEFAULT_EN_PREFS,
  EN_PREFS_KEY,
  type EnItem,
  type EnKindFilter,
  type EnPrefs,
  type EnRecord,
  type Familiarity,
} from '../../types/english'
import { applyRating, applyTypingResult, emptyRecord } from './review'

/** 读取偏好；字段缺失或非法时回落到默认值 */
export async function loadPrefs(): Promise<EnPrefs> {
  try {
    const setting = await db.settings.get(EN_PREFS_KEY)
    if (!setting) return { ...DEFAULT_EN_PREFS }
    const parsed: unknown = JSON.parse(setting.value)
    if (typeof parsed !== 'object' || parsed === null) return { ...DEFAULT_EN_PREFS }
    const value = parsed as Partial<EnPrefs>
    const typingMode =
      value.typingMode === 'hint' || value.typingMode === 'dictation'
        ? value.typingMode
        : 'follow'
    const lastKind: EnKindFilter =
      value.lastKind === 'word' ||
      value.lastKind === 'phrase' ||
      value.lastKind === 'sentence'
        ? value.lastKind
        : 'all'
    const legacyScope =
      typeof value.lastScope === 'string' ? value.lastScope : ''
    const lastPack =
      typeof value.lastPack === 'string' && value.lastPack
        ? value.lastPack
        : legacyScope.startsWith('pack:')
          ? legacyScope.slice(5)
          : DEFAULT_EN_PREFS.lastPack
    const sessionSize =
      value.sessionSize === 20 || value.sessionSize === 50
        ? value.sessionSize
        : 10
    return {
      autoAdvance:
        typeof value.autoAdvance === 'boolean'
          ? value.autoAdvance
          : DEFAULT_EN_PREFS.autoAdvance,
      caseSensitive:
        typeof value.caseSensitive === 'boolean'
          ? value.caseSensitive
          : DEFAULT_EN_PREFS.caseSensitive,
      typingMode,
      ttsVoiceURI:
        typeof value.ttsVoiceURI === 'string' ? value.ttsVoiceURI : null,
      ttsRate:
        typeof value.ttsRate === 'number' && Number.isFinite(value.ttsRate)
          ? Math.min(1.5, Math.max(0.5, value.ttsRate))
          : DEFAULT_EN_PREFS.ttsRate,
      lastScope: legacyScope || `pack:${lastPack}`,
      lastPack,
      lastKind,
      sessionSize,
      sound:
        typeof value.sound === 'boolean' ? value.sound : DEFAULT_EN_PREFS.sound,
    }
  } catch {
    return { ...DEFAULT_EN_PREFS }
  }
}

export async function savePrefs(prefs: EnPrefs): Promise<void> {
  await db.settings.put({ key: EN_PREFS_KEY, value: JSON.stringify(prefs) })
}

export async function getRecord(itemId: string): Promise<EnRecord | undefined> {
  return db.englishRecords.get(itemId)
}

/** 撤销 FLOW 的上一次判断：恢复判断前的记录，没有记录则删除 */
export async function restoreRecord(
  itemId: string,
  record: EnRecord | undefined,
): Promise<void> {
  if (record) await db.englishRecords.put(record)
  else await db.englishRecords.delete(itemId)
}

export async function recordRating(
  itemId: string,
  familiarity: Familiarity,
  packId?: string,
  now = Date.now(),
): Promise<EnRecord> {
  const previous = await db.englishRecords.get(itemId)
  const next = applyRating(
    { ...(previous ?? emptyRecord(itemId)), itemId },
    familiarity,
    now,
  )
  if (packId) next.packId = packId
  await db.englishRecords.put(next)
  return next
}

export async function recordTyping(
  itemId: string,
  input: { correct: boolean; spellingErrors: number },
  packId?: string,
  now = Date.now(),
): Promise<EnRecord> {
  const previous = await db.englishRecords.get(itemId)
  const next = applyTypingResult(previous, itemId, input, now)
  if (packId) next.packId = packId
  await db.englishRecords.put(next)
  return next
}

/** 导入用户内容：按词条去重，已存在的词条不会覆盖 */
export async function addUserItems(items: EnItem[]): Promise<number> {
  const existing = await db.englishItems.toArray()
  const terms = new Set(
    existing.map((item) => item.term.trim().toLocaleLowerCase()),
  )
  const fresh = items.filter((item) => {
    const key = item.term.trim().toLocaleLowerCase()
    if (!key || terms.has(key)) return false
    terms.add(key)
    return true
  })
  if (fresh.length > 0) await db.englishItems.bulkPut(fresh)
  return fresh.length
}

export async function deleteUserItem(itemId: string): Promise<void> {
  await db.transaction('rw', db.englishItems, db.englishRecords, async () => {
    await db.englishItems.delete(itemId)
    await db.englishRecords.delete(itemId)
  })
}

export async function countUserItems(): Promise<number> {
  return db.englishItems.count()
}

export function makeUserItemId(): string {
  return newId()
}
