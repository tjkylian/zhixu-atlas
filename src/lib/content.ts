import type { JSONContent } from '@tiptap/react'

export const UNTITLED_NOTE = '未命名笔记'

/** 本地时区的 YYYY-MM-DD，避免 toISOString 的 UTC 偏移 */
export function todayISODate(): string {
  return isoDateFromTimestamp(Date.now())
}

export function isoDateFromTimestamp(timestamp: number): string {
  const date = new Date(timestamp)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const emptyDoc: JSONContent = {
  type: 'doc',
  content: [{ type: 'paragraph' }],
}

/** 递归提取纯文本，用于搜索与列表摘要 */
export function docToPlainText(node: JSONContent): string {
  if (!node) return ''
  if (node.type === 'text') return node.text ?? ''
  // 公式节点没有子节点；纯文本保留定界符，便于搜索并保持原文可核对
  if (node.type === 'formula') {
    const latex = String(node.attrs?.latex ?? '').trim()
    return latex ? `$${latex}$` : ''
  }
  const children = node.content ?? []
  return children
    .map((child) => {
      const text = docToPlainText(child)
      return child.type === 'text' ? text : `${text}\n`
    })
    .join('')
    .trim()
}
