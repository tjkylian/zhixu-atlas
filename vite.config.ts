import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5180,
    strictPort: true,
    watch: {
      // 比赛材料与构建产物不参与热更新，避免截图文件被占用时 watch 崩溃
      ignored: ['**/docs/**', '**/dist/**'],
    },
  },
})
