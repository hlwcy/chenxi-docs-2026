import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const output = resolve(root, '../../outputs/feishu-docs-preview.html')

const html = readFileSync(resolve(root, 'index.html'), 'utf8')
const css = readFileSync(resolve(root, 'assets/styles.css'), 'utf8')
const app = readFileSync(resolve(root, 'assets/app.js'), 'utf8')
const docs = readFileSync(resolve(root, 'data/docs.json'), 'utf8')
const admin = readFileSync(resolve(root, 'admin.html'), 'utf8')
const cmsConfigPath = resolve(root, 'data', 'cms.config.json')
const cmsConfig = readFileSync(cmsConfigPath, 'utf8')

const preview = html
  .replace('    <link rel="stylesheet" href="./assets/styles.css" />', `    <style>\n${css}\n    </style>`)
  .replace(
    '    <script src="./assets/app.js" type="module"></script>',
    `    <script>window.__DOCS_DATA__ = ${docs}; window.__CMS_CONFIG__ = ${cmsConfig}; window.__PREVIEW_MODE__ = true;</script>\n    <script type="module">\n${app}\n    </script>`
  )
  .replace('href="./DEPLOY.md"', 'href="#/cloudflare"')
  .replace('href="./index.html?edit=1"', 'href="./feishu-docs-preview.html?edit=1"')
  .replace('href="./index.html"', 'href="./feishu-docs-site/index.html"')

const previewAdmin = admin
  .replace('url=../feishu-docs-preview.html?edit=1', 'url=../feishu-docs-preview.html?edit=1')
  .replace('href="../feishu-docs-preview.html?edit=1"', 'href="../feishu-docs-preview.html?edit=1"')
  .replace("location.replace('../feishu-docs-preview.html?edit=1')", "location.replace('../feishu-docs-preview.html?edit=1')")

writeFileSync(output, preview)
writeFileSync(resolve(root, '../../outputs/feishu-docs-site/admin.html'), previewAdmin)
console.log(output)
