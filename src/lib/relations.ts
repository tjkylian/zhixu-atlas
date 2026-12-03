import { db, newId } from '../db/db'

/**
 * 建立无向概念关联：两个 ID 排序后存储，已存在同一对概念时不重复写入。
 * 只有用户主动点击时才调用，不会自动建链。
 */
export async function linkConcepts(a: string, b: string): Promise<void> {
  if (a === b) return
  const [fromConceptId, toConceptId] = [a, b].sort()
  const existed = await db.relations
    .where('fromConceptId')
    .equals(fromConceptId)
    .filter((relation) => relation.toConceptId === toConceptId)
    .count()
  if (existed > 0) return
  await db.relations.add({
    id: newId(),
    fromConceptId,
    toConceptId,
    kind: 'related',
    createdAt: Date.now(),
  })
}
