import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import 'katex/dist/katex.min.css'
import './index.css'

// 构建标识：便于部署验收时确认当前页面加载的入口脚本版本
;(window as Window & { __ATLAS_BUILD__?: string }).__ATLAS_BUILD__ = import.meta.url

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
