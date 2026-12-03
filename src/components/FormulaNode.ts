import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { FormulaView } from './FormulaView'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    formula: {
      /** 在光标处插入公式节点，保留原始 LaTeX */
      insertFormula: (latex: string) => ReturnType
    }
  }
}

/**
 * 行内公式节点。
 * 内容不可直接编辑（atom），但保留 latex 属性；
 * 使用 NodeView 调用 KaTeX 排版，原始 LaTeX 随笔记 JSON 一同保存。
 */
export const FormulaNode = Node.create({
  name: 'formula',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,
  draggable: false,

  addAttributes() {
    return {
      latex: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-latex') ?? '',
        renderHTML: (attributes) => ({ 'data-latex': attributes.latex }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'span[data-formula-latex]' }, { tag: 'span[data-latex]' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-formula-latex': node.attrs.latex,
        class: 'formula-node-html',
      }),
      `$${node.attrs.latex}$`,
    ]
  },

  renderText({ node }) {
    return `$${node.attrs.latex}$`
  },

  addNodeView() {
    return ReactNodeViewRenderer(FormulaView)
  },

  addCommands() {
    return {
      insertFormula:
        (latex: string) =>
        ({ chain }) =>
          chain().insertContent({ type: this.name, attrs: { latex } }).run(),
    }
  },
})
