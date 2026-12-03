import type { ReactNode } from 'react'
import { renderLatexToHtml } from '../lib/katex'
import { cn } from '../lib/utils'

/**
 * 轻量 Markdown + LaTeX 阅读渲染。
 * 只处理错题中常见的结构，不引入新的 Markdown 依赖。
 */

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern =
    /(\$[^$\n]+\$|\\\(.+?\\\)|`[^`]+`|\*\*[^*]+\*\*|__[^_]+__)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let index = 0
  while ((match = pattern.exec(text))) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    const key = `${keyPrefix}-i${index}`
    if (token.startsWith('$') || token.startsWith('\\(')) {
      const latex = token
        .replace(/^\$/, '')
        .replace(/\$$/, '')
        .replace(/^\\\(/, '')
        .replace(/\\\)$/, '')
      nodes.push(
        <span
          key={key}
          className="inline-math"
          dangerouslySetInnerHTML={{ __html: renderLatexToHtml(latex) }}
        />,
      )
    } else if (token.startsWith('`')) {
      nodes.push(
        <code key={key} className="bg-ink/5 px-1 py-0.5 font-mono text-[0.9em]">
          {token.slice(1, -1)}
        </code>,
      )
    } else {
      nodes.push(
        <strong key={key} className="font-semibold">
          {token.replace(/^\*\*|\*\*$/g, '').replace(/^__|__$/g, '')}
        </strong>,
      )
    }
    lastIndex = match.index + token.length
    index += 1
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex))
  return nodes
}

function isBlockStart(line: string): boolean {
  return (
    /^\s*#{1,6}\s+/.test(line) ||
    /^\s*```/.test(line) ||
    /^\s*\$\$/.test(line) ||
    /^\s*>\s?/.test(line) ||
    /^\s*[-*+]\s+/.test(line) ||
    /^\s*\d+[.)]\s+/.test(line)
  )
}

export function MistakeMarkdown({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let index = 0
  let blockKey = 0

  while (index < lines.length) {
    const line = lines[index]
    if (!line.trim()) {
      index += 1
      continue
    }

    if (/^\s*```/.test(line)) {
      const body: string[] = []
      index += 1
      while (index < lines.length && !/^\s*```/.test(lines[index])) {
        body.push(lines[index])
        index += 1
      }
      index += 1
      blocks.push(
        <pre
          key={`b${blockKey++}`}
          className="overflow-x-auto border-l-2 border-ink/20 bg-ink/5 px-3 py-2 font-mono text-[13px] leading-relaxed text-ink"
        >
          {body.join('\n')}
        </pre>,
      )
      continue
    }

    if (/^\s*\$\$/.test(line)) {
      const body: string[] = []
      const first = line.replace(/^\s*\$\$\s*/, '').replace(/\$\$\s*$/, '')
      if (first) body.push(first)
      index += 1
      while (index < lines.length && !/\$\$\s*$/.test(lines[index])) {
        body.push(lines[index])
        index += 1
      }
      if (index < lines.length) {
        body.push(lines[index].replace(/\$\$\s*$/, ''))
        index += 1
      }
      blocks.push(
        <div
          key={`b${blockKey++}`}
          className="overflow-x-auto py-1 text-center"
          dangerouslySetInnerHTML={{
            __html: renderLatexToHtml(body.join('\n'), true),
          }}
        />,
      )
      continue
    }

    const heading = line.match(/^\s*(#{1,6})\s+(.*)$/)
    if (heading) {
      const level = heading[1].length
      blocks.push(
        <p
          key={`b${blockKey++}`}
          className={cn(
            'font-semibold text-ink',
            level <= 2 ? 'text-[17px]' : 'text-[15px]',
          )}
        >
          {renderInline(heading[2], `h${blockKey}`)}
        </p>,
      )
      index += 1
      continue
    }

    if (/^\s*>\s?/.test(line)) {
      const body: string[] = []
      while (index < lines.length && /^\s*>\s?/.test(lines[index])) {
        body.push(lines[index].replace(/^\s*>\s?/, ''))
        index += 1
      }
      blocks.push(
        <blockquote
          key={`b${blockKey++}`}
          className="border-l-2 border-klein/50 pl-3 text-[14.5px] leading-[1.7] text-ink-soft"
        >
          {renderInline(body.join('\n'), `q${blockKey}`)}
        </blockquote>,
      )
      continue
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*[-*+]\s+/, ''))
        index += 1
      }
      blocks.push(
        <ul key={`b${blockKey++}`} className="list-disc space-y-1 pl-5">
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `u${blockKey}-${itemIndex}`)}</li>
          ))}
        </ul>,
      )
      continue
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = []
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ''))
        index += 1
      }
      blocks.push(
        <ol key={`b${blockKey++}`} className="list-decimal space-y-1 pl-5">
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, `o${blockKey}-${itemIndex}`)}</li>
          ))}
        </ol>,
      )
      continue
    }

    const paragraph: string[] = [line]
    index += 1
    while (
      index < lines.length &&
      lines[index].trim() &&
      !isBlockStart(lines[index])
    ) {
      paragraph.push(lines[index])
      index += 1
    }
    blocks.push(
      <p key={`b${blockKey++}`} className="whitespace-pre-wrap">
        {renderInline(paragraph.join('\n'), `p${blockKey}`)}
      </p>,
    )
  }

  if (!blocks.length) return null

  return (
    <div
      className={cn(
        'space-y-2.5 text-[15.5px] leading-[1.75] text-ink',
        className,
      )}
    >
      {blocks}
    </div>
  )
}
