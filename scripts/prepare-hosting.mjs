import { mkdir, readdir, readFile, copyFile, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'

const dist = join(process.cwd(), 'dist')
const files = {}
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' }

async function collect(folder) {
  for (const item of await readdir(folder, { withFileTypes: true })) {
    const full = join(folder, item.name)
    if (item.isDirectory()) await collect(full)
    else {
      const path = `/${relative(dist, full).split(sep).join('/')}`
      const extension = path.slice(path.lastIndexOf('.'))
      files[path] = { body: (await readFile(full)).toString('base64'), type: mime[extension] || 'application/octet-stream' }
    }
  }
}

await collect(dist)
await mkdir(join(dist, 'server'), { recursive: true })
await mkdir(join(dist, '.openai'), { recursive: true })
await copyFile(join(process.cwd(), '.openai', 'hosting.json'), join(dist, '.openai', 'hosting.json'))
const worker = `const assets=${JSON.stringify(files)};\nexport default {fetch(request){const path=new URL(request.url).pathname;const item=assets[path]||assets['/index.html'];const binary=atob(item.body);const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));return new Response(bytes,{headers:{'content-type':item.type,'cache-control':path==='/index.html'?'no-cache':'public, max-age=31536000, immutable'}})}};\n`
await writeFile(join(dist, 'server', 'index.js'), worker)
