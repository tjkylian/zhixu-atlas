import { db } from '../db/db'
import type { MistakeImage } from '../types/models'

/** 单张图片上限，避免一次写入把本地存储撑爆 */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `mistake-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function isImageFile(file: Blob & { name?: string }): boolean {
  return file.type.startsWith('image/')
}

export async function saveMistakeImage(
  file: File,
  mistakeId: string,
): Promise<MistakeImage> {
  if (!isImageFile(file)) {
    throw new Error('仅支持图片文件')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('单张图片不能超过 8MB')
  }
  const record: MistakeImage = {
    id: newId(),
    mistakeId,
    name: file.name || '截图',
    mime: file.type || 'image/png',
    size: file.size,
    createdAt: Date.now(),
    blob: file.slice(0, file.size, file.type || 'image/png'),
  }
  await db.mistakeImages.put(record)
  return record
}

export async function deleteMistakeImages(ids: string[]): Promise<void> {
  if (!ids.length) return
  await db.mistakeImages.bulkDelete(ids)
}

/** 删除错题时一并清理图片资源 */
export async function deleteMistakeWithImages(mistakeId: string): Promise<void> {
  const images = await db.mistakeImages.where('mistakeId').equals(mistakeId).toArray()
  await db.transaction('rw', db.mistakes, db.mistakeImages, async () => {
    await db.mistakeImages.bulkDelete(images.map((item) => item.id))
    await db.mistakes.delete(mistakeId)
  })
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error ?? new Error('图片读取失败'))
    reader.readAsDataURL(blob)
  })
}

export function dataUrlToBlob(dataUrl: string, mime: string): Blob {
  const comma = dataUrl.indexOf(',')
  if (comma < 0) throw new Error('图片数据格式不正确')
  const meta = dataUrl.slice(0, comma)
  const body = dataUrl.slice(comma + 1)
  const isBase64 = /;base64/i.test(meta)
  if (!isBase64) {
    return new Blob([decodeURIComponent(body)], { type: mime })
  }
  const binary = atob(body)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return new Blob([bytes], { type: mime })
}
