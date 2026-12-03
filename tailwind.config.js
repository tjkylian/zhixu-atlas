/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /** 知序 ATLAS：象牙白纸面 / 墨黑 / 克莱因蓝 / 明黄 / 朱红 */
        paper: {
          DEFAULT: '#F2EFE6',
          deep: '#E6E0D0',
        },
        sidebar: '#ECE7D7',
        surface: '#FBF8F0',
        ink: {
          DEFAULT: '#191919',
          soft: '#3B3932',
          muted: '#57534A',
        },
        line: {
          DEFAULT: '#D3CBB7',
          soft: '#E1DAC9',
        },
        klein: {
          DEFAULT: '#2448D8',
          dark: '#1935A8',
          soft: '#DFE5FB',
        },
        yellow: {
          DEFAULT: '#F2C62E',
          dark: '#8A6A00',
          soft: '#F9EFC4',
        },
        vermillion: {
          DEFAULT: '#E64B35',
          dark: '#C03522',
          soft: '#FBE1DA',
        },
        /** 兼容单 L 拼写（英语模块历史命名），避免朱红状态丢失颜色 */
        vermilion: {
          DEFAULT: '#E64B35',
          dark: '#C03522',
          soft: '#FBE1DA',
        },
        /** 兼容旧组件命名：统一映射到新品牌色，避免残留手账绿 */
        sage: {
          DEFAULT: '#2448D8',
          dark: '#1935A8',
          soft: '#DFE5FB',
        },
        clay: {
          DEFAULT: '#E64B35',
          dark: '#C03522',
          soft: '#FBE1DA',
        },
        orbit: {
          DEFAULT: '#2448D8',
          soft: '#DFE5FB',
        },
      },
      fontFamily: {
        sans: [
          '"Helvetica Neue"',
          'Helvetica',
          'Arial',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
        display: [
          '"Helvetica Neue"',
          'Helvetica',
          'Arial',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Consolas',
          '"Liberation Mono"',
          'monospace',
        ],
      },
      borderRadius: {
        md: '2px',
        lg: '2px',
        xl: '2px',
        '2xl': '3px',
      },
      letterSpacing: {
        widest2: '0.24em',
      },
      boxShadow: {
        /** 硬边印刷投影：只用一种语言，不再叠加柔和玻璃光 */
        float: '5px 5px 0 0 #191919',
        card: '3px 3px 0 0 #191919',
        sheet: '7px 7px 0 0 #191919',
        lift: '4px 4px 0 0 #191919',
      },
      keyframes: {
        fade: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pageIn: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        cardIn: {
          '0%': { opacity: '0', transform: 'translateY(9px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        sheetIn: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        blockIn: {
          '0%': { clipPath: 'inset(0 100% 0 0)' },
          '100%': { clipPath: 'inset(0 0 0 0)' },
        },
        blockRise: {
          '0%': { clipPath: 'inset(100% 0 0 0)' },
          '100%': { clipPath: 'inset(0 0 0 0)' },
        },
        ruleGrow: {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' },
        },
        formulaPop: {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '60%': { opacity: '1', transform: 'scale(1.03)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        fade: 'fade 180ms ease-out',
        rise: 'rise 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in': 'slideIn 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        'page-in': 'pageIn 340ms cubic-bezier(0.16, 1, 0.3, 1)',
        'card-in': 'cardIn 320ms cubic-bezier(0.16, 1, 0.3, 1)',
        'sheet-in': 'sheetIn 280ms cubic-bezier(0.16, 1, 0.3, 1)',
        'block-in': 'blockIn 620ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'block-rise': 'blockRise 560ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'rule-grow': 'ruleGrow 720ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'formula-pop': 'formulaPop 280ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}
