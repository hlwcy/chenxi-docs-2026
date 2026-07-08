import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'

const root = resolve(import.meta.dirname, '..')
const filesDir = resolve(root, 'files')
const pagesDir = resolve(root, 'pages')
const pdftoppm = '/Users/mac/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/pdftoppm'

mkdirSync(pagesDir, { recursive: true })

const pdfs = readdirSync(filesDir)
  .filter((file) => file.toLowerCase().endsWith('.pdf'))
  .sort((a, b) => a.localeCompare(b, 'zh-CN'))

const manifest = {}

for (const pdf of pdfs) {
  const title = basename(pdf, extname(pdf))
  const slug = slugify(title)
  const outDir = join(pagesDir, slug)
  mkdirSync(outDir, { recursive: true })

  const prefix = join(outDir, 'page')
  execFileSync(pdftoppm, ['-jpeg', '-r', '130', '-jpegopt', 'quality=86,progressive=y,optimize=y', join(filesDir, pdf), prefix], {
    stdio: 'inherit',
  })

  const images = readdirSync(outDir)
    .filter((file) => /^page-\d+\.jpg$/i.test(file))
    .sort((a, b) => pageNumber(a) - pageNumber(b))

  writeFileSync(join(outDir, 'index.html'), renderPage(title, images))
  manifest[title] = `./pages/${slug}/index.html`
}

writeFileSync(join(pagesDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`Generated ${pdfs.length} PDF HTML pages`)

function renderPage(title, images) {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        background: #f4f1e8;
        color: #1f2933;
        font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
      }
      header {
        position: sticky;
        top: 0;
        z-index: 2;
        padding: 14px 18px;
        background: rgba(255, 253, 247, 0.94);
        border-bottom: 1px solid #e4dcc9;
        backdrop-filter: blur(14px);
      }
      h1 {
        max-width: 980px;
        margin: 0 auto;
        font-size: 18px;
      }
      main {
        max-width: 980px;
        margin: 0 auto;
        padding: 18px;
      }
      img {
        display: block;
        width: 100%;
        height: auto;
        margin: 0 auto 18px;
        background: #fff;
        border-radius: 8px;
        box-shadow: 0 10px 28px rgba(31, 41, 51, 0.12);
      }
      @media (max-width: 760px) {
        h1 { font-size: 15px; }
        main { padding: 8px; }
        img { border-radius: 4px; margin-bottom: 10px; }
      }
    </style>
  </head>
  <body>
    <header><h1>${escapeHtml(title)}</h1></header>
    <main>
      ${images.map((image, index) => `<img src="./${image}" alt="${escapeHtml(title)} 第 ${index + 1} 页" loading="lazy" />`).join('\n      ')}
    </main>
  </body>
</html>
`
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-|-$/g, '')
}

function pageNumber(file) {
  return Number(file.match(/-(\d+)\.jpg$/i)?.[1] || 0)
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}
