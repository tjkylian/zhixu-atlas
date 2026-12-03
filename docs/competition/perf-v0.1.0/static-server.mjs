import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const port = Number(process.argv[2] || 4180)
const root = path.resolve(process.argv[3] || 'dist')
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
}

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    let file = path.join(root, urlPath === '/' ? 'index.html' : urlPath)
    if (!file.startsWith(root)) {
      res.writeHead(403).end()
      return
    }
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      // SPA 回退到 index.html（本项目为单页应用）
      file = path.join(root, 'index.html')
    }
    const ext = path.extname(file)
    const body = fs.readFileSync(file)
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' }
    if (file.includes(`${path.sep}assets${path.sep}`)) {
      headers['Cache-Control'] = 'public, max-age=31536000, immutable'
    } else {
      headers['Cache-Control'] = 'no-cache'
    }
    const accept = String(req.headers['accept-encoding'] || '')
    if (/gzip/.test(accept) && body.length > 1024 && /\.(js|css|html|json|svg)$/.test(ext)) {
      const gz = zlib.gzipSync(body, { level: 9 })
      headers['Content-Encoding'] = 'gzip'
      headers['Content-Length'] = gz.length
      res.writeHead(200, headers)
      res.end(gz)
      return
    }
    headers['Content-Length'] = body.length
    res.writeHead(200, headers)
    res.end(body)
  })
  .listen(port, '127.0.0.1', () => console.log(`serving ${root} on http://127.0.0.1:${port}/`))
