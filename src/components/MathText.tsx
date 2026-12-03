import { Fragment, type ReactNode } from 'react'
import { renderLatexToHtml } from '../lib/katex'
import { cn } from '../lib/utils'

/**
 * 统一数学公式渲染。
 *
 * - 独立公式字段用 MathFormula：整段按 KaTeX 展示，失败时回退原始文本；
 * - 正文用 MathText：只识别显式的 $…$、$$…$$、\(…\)、\[…\]，普通中英文、
 *   代码与金额（如 $100）不会被误判成公式。
 */

const TOKEN_PATTERN =
  /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g

function isMathCandidate(value: string): boolean {
  const text = value.trim()
  if (!text) return false
  // 中文内容不当作公式，避免把文学文本误渲染
  if (/[\u4e00-\u9fff]/.test(text)) return false
  // 至少包含一个字母、反斜杠或数学运算符，排除纯数字金额
  return /[A-Za-z\\^_=+\-*/<>≤≥≈≠∫Σ√ΔΩαβγθλμσφπ]/.test(text)
}

function renderMath(latex: string, display: boolean): string | null {
  const html = renderLatexToHtml(latex, display)
  if (!html || html.includes('katex-error')) return null
  return html
}

export function MathFormula({
  latex,
  className,
}: {
  latex: string
  className?: string
}) {
  const source = latex.trim()
  if (!source) return null

  // 带中文说明的「公式」不是纯数学表达式，保留可读原文，避免把中文排成斜体数学
  const hasCjk = /[\u4e00-\u9fff]/.test(source)
  const hasDelimiter = /\$|\\\(|\\\[/.test(source)
  const looksLikeCode =
    /#|\b(?:True|False|None)\b|==|;\s|\b(?:def|print|import)\b|\b0[xbo][0-9a-f]/i.test(
      source,
    )
  if (looksLikeCode || (hasCjk && !hasDelimiter)) {
    return (
      <p
        className={cn(
          'break-words font-mono text-[14px] leading-relaxed text-ink',
          className,
        )}
      >
        {source}
      </p>
    )
  }
  if (hasDelimiter) {
    return (
      <div className={cn('text-ink', className)}>
        <MathText text={source} />
      </div>
    )
  }

  const html = renderMath(source, true)
  if (!html) {
    return (
      <p
        className={cn(
          'break-words font-mono text-[15px] leading-relaxed text-ink',
          className,
        )}
      >
        {source}
      </p>
    )
  }
  return (
    <div
      className={cn('formula-preview overflow-x-auto text-ink', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export function MathText({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  if (!text) return null
  const nodes: ReactNode[] = []
  let last = 0
  let match: RegExpExecArray | null
  const pattern = new RegExp(TOKEN_PATTERN.source, 'g')

  while ((match = pattern.exec(text))) {
    const token = match[0]
    if (match.index > last) nodes.push(text.slice(last, match.index))

    const isDisplay = token.startsWith('$$') || token.startsWith('\\[')
    const inner = token.startsWith('$')
      ? token.slice(token.startsWith('$$') ? 2 : 1, token.endsWith('$$') ? -2 : -1)
      : token.slice(2, -2)
    const shouldRender =
      isDisplay ||
      !token.startsWith('$') ||
      isMathCandidate(inner)

    const html = shouldRender ? renderMath(inner, isDisplay) : null
    if (html) {
      nodes.push(
        <span
          key={`math-${match.index}`}
          className={cn(
            'max-w-full overflow-x-auto',
            isDisplay
              ? 'formula-preview my-1 block'
              : 'inline-block align-baseline',
          )}
          dangerouslySetInnerHTML={{ __html: html }}
        />,
      )
    } else {
      nodes.push(token)
    }
    last = match.index + token.length
  }

  if (last < text.length) nodes.push(text.slice(last))
  if (nodes.length === 0) return <>{text}</>

  return (
    <span className={className}>
      {nodes.map((node, index) =>
        typeof node === 'string' ? (
          <Fragment key={`t-${index}`}>{node}</Fragment>
        ) : (
          node
        ),
      )}
    </span>
  )
}
