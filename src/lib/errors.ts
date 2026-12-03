/**
 * 把底层存储/数据库异常转换成普通用户能理解的中文提示。
 * 英文原始信息只写入控制台与开发日志，不直接展示。
 */
export function toUserMessage(
  error: unknown,
  fallback = '操作没有完成，请稍后重试。',
): string {
  if (!error) return fallback

  const name =
    typeof error === 'object' && error !== null && 'name' in error
      ? String((error as { name?: unknown }).name ?? '')
      : ''
  const raw = error instanceof Error ? error.message : String(error)
  const message = raw.toLowerCase()

  if (
    name === 'QuotaExceededError' ||
    name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    message.includes('quota')
  ) {
    return '浏览器本地存储空间不足。请先导出备份并清理空间后重试。'
  }
  if (name === 'AbortError' || message.includes('aborted')) {
    return '写入被中断，内容还没有保存完成，请重试。'
  }
  if (name === 'VersionError') {
    return '本地数据版本不兼容，请刷新页面后重试。'
  }
  if (
    name === 'NotFoundError' ||
    name === 'InvalidStateError' ||
    name === 'DatabaseClosedError'
  ) {
    return '本地数据库暂时不可用，请刷新页面后重试。'
  }
  if (name === 'DataError' || name === 'DataCloneError') {
    return '数据格式无法写入本地数据库，请重试或先导出备份。'
  }
  if (name === 'ConstraintError') {
    return '数据与现有记录冲突，本次操作已取消。'
  }
  if (name === 'SecurityError') {
    return '浏览器阻止了本地存储访问，请检查隐私设置后重试。'
  }
  return fallback
}

/**
 * 优先保留应用自己写好的中文提示（如备份校验原因），
 * 只有底层英文错误才走映射，避免向用户暴露 AbortError 等堆栈信息。
 */
export function describeError(error: unknown, fallback: string): string {
  const message = error instanceof Error ? error.message : ''
  if (message && /[\u4e00-\u9fa5]/.test(message)) return message
  return toUserMessage(error, fallback)
}
