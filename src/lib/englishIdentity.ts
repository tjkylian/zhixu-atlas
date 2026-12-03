import { db } from '../db/db'
import { loadAllPacks } from '../data/english'
import { buildLegacyIdMap } from '../data/english/packCore'

const MIGRATION_MARK = 'zhixu-atlas:english-ids-v2'

let running: Promise<void> | null = null

/**
 * 旧句子 id 只取前 6 个单词，前缀相同的句子会共用一个 id。
 * 这里只迁移「旧 id 唯一对应一条新内容」的记录；
 * 有歧义的旧 id 不做任何分配，保留原始数据，避免张冠李戴。
 */
export async function migrateEnglishIds(): Promise<void> {
  try {
    if (window.localStorage.getItem(MIGRATION_MARK) === 'done') return
  } catch {
    return
  }
  if (!running) {
    running = runMigration().finally(() => {
      running = null
    })
  }
  return running
}

async function runMigration(): Promise<void> {
  await loadAllPacks()
  const legacyMap = buildLegacyIdMap()

  if (legacyMap.size > 0) {
    const favorites = await db.favorites.where('type').equals('english').toArray()
    for (const favorite of favorites) {
      const next = legacyMap.get(favorite.targetId)
      if (!next || next === favorite.targetId) continue
      const nextKey = `english:${next}`
      await db.transaction('rw', db.favorites, async () => {
        const existing = await db.favorites.get(nextKey)
        if (!existing) {
          await db.favorites.add({
            ...favorite,
            key: nextKey,
            targetId: next,
          })
        }
        await db.favorites.delete(favorite.key)
      })
    }

    const records = await db.englishRecords.toArray()
    for (const record of records) {
      const next = legacyMap.get(record.itemId)
      if (!next || next === record.itemId) continue
      await db.transaction('rw', db.englishRecords, async () => {
        const existing = await db.englishRecords.get(next)
        if (!existing) {
          await db.englishRecords.add({ ...record, itemId: next })
        }
        await db.englishRecords.delete(record.itemId)
      })
    }
  }

  try {
    window.localStorage.setItem(MIGRATION_MARK, 'done')
  } catch {
    // 标记写入失败时下次继续尝试，迁移本身是幂等的
  }
}
