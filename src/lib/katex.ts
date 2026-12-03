import katex from 'katex'

/** 统一封装 KaTeX 渲染，任何异常都退化为原始 LaTeX 文本，避免公式撑坏编辑器 */
export function renderLatexToHtml(latex: string, displayMode = false): string {
  try {
    return katex.renderToString(latex, {
      throwOnError: false,
      displayMode,
      strict: 'ignore',
      trust: false,
    })
  } catch {
    return ''
  }
}

/** 直接渲染到已有 DOM，供 Tiptap 公式节点使用 */
export function renderLatexInto(
  element: HTMLElement,
  latex: string,
  displayMode = false,
) {
  try {
    katex.render(latex, element, {
      throwOnError: false,
      displayMode,
      strict: 'ignore',
      trust: false,
    })
  } catch {
    element.textContent = latex
  }
}
