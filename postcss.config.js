import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'

/**
 * KaTeX 默认用 font-display: block，冷启动时字体未到会整段隐藏字形，
 * 页面上只剩分数线（看起来像一条细线）。改为 swap：先用回退字体显示，字体到达后替换。
 */
const katexFontDisplaySwap = {
  postcssPlugin: 'katex-font-display-swap',
  Declaration(decl) {
    if (
      decl.prop === 'font-display' &&
      decl.value === 'block' &&
      decl.parent?.type === 'atrule' &&
      decl.parent.name === 'font-face'
    ) {
      decl.value = 'swap'
    }
  },
}

export default {
  plugins: [tailwindcss(), katexFontDisplaySwap, autoprefixer()],
}
