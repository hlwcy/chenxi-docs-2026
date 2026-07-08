import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, extname, join, relative, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const importsDir = resolve(root, 'imports')
const outputFile = resolve(root, 'data/docs.json')

const supportedExts = new Set(['.md', '.markdown', '.txt', '.html', '.htm'])

if (!existsSync(importsDir)) {
  mkdirSync(importsDir, { recursive: true })
}

const rootItems = readdirSync(importsDir, { withFileTypes: true })
  .filter((file) => file.isFile() && supportedExts.has(extname(file.name).toLowerCase()))
  .filter((file) => file.name.toLowerCase() !== 'readme.md')
  .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
  .map((file) => parseDocument(join(importsDir, file.name), '文档目录'))

const directoryCategories = readdirSync(importsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
  .map((entry) => {
    const categoryPath = join(importsDir, entry.name)
    const items = readdirSync(categoryPath, { withFileTypes: true })
      .filter((file) => file.isFile() && supportedExts.has(extname(file.name).toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
      .map((file) => parseDocument(join(categoryPath, file.name), cleanTitle(entry.name)))

    return {
      title: cleanTitle(entry.name),
      items,
    }
  })
  .filter((category) => category.items.length > 0)

const categories = [
  ...(rootItems.length > 0 ? [{ title: '文档目录', items: rootItems }] : []),
  ...directoryCategories,
]

const data = {
  site: {
    title: '客户文档中心',
    updatedAt: new Date().toISOString().slice(0, 10),
    source: '飞书文档导出',
  },
  categories,
}

replaceInternalDocumentLinks(data)

writeFileSync(outputFile, `${JSON.stringify(data, null, 2)}\n`)
console.log(`Imported ${categories.reduce((sum, category) => sum + category.items.length, 0)} documents`)
console.log(relative(root, outputFile))

function replaceInternalDocumentLinks(data) {
  const replacements = new Map([
    [
      'https://gxiyndwppt6.feishu.cn/wiki/UjWywx4IOiMtICk4f2McOeacn6b?from=from_copylink',
      '#/文档目录-晨熙情感研习社-知识星球介绍',
    ],
    [
      'https://my.feishu.cn/wiki/CYm8whTUniPTY4kLxKXcGRyHnbg?from=from_copylink',
      '#/文档目录-两性可乐会员目录-往下翻',
    ],
    [
      'https://gxiyndwppt6.feishu.cn/docx/N7dOdQHh9oTFPuxBJnWc9gFEngc?from=from_copylink',
      '#/文档目录-两性可乐会员目录-往下翻',
    ],
  ])

  for (const category of data.categories) {
    for (const doc of category.items) {
      for (const block of doc.content) {
        if (typeof block.text === 'string') {
          for (const [from, to] of replacements) {
            block.text = block.text.replaceAll(from, to)
          }
        }
      }
    }
  }
}

function parseDocument(filePath, category) {
  const ext = extname(filePath).toLowerCase()
  const raw = readFileSync(filePath, 'utf8')
  const parsed = parseFrontmatter(raw)
  const fallbackTitle = cleanTitle(basename(filePath, extname(filePath)))
  const title = cleanTitle(parsed.meta.title || extractTitle(parsed.body, ext) || fallbackTitle)

  return {
    id: createSlug(`${category}-${title}`),
    title,
    updatedAt: parsed.meta.updatedAt || parsed.meta.updated || new Date().toISOString().slice(0, 10),
    tags: parseTags(parsed.meta.tags || category),
    sourceUrl: parsed.meta.sourceUrl || '',
    content: ext === '.html' || ext === '.htm' ? parseHtml(parsed.body) : parseMarkdown(parsed.body),
  }
}

function parseFrontmatter(raw) {
  if (!raw.startsWith('---')) {
    return { meta: {}, body: raw }
  }

  const end = raw.indexOf('\n---', 3)
  if (end === -1) {
    return { meta: {}, body: raw }
  }

  const metaText = raw.slice(3, end).trim()
  const body = raw.slice(end + 4).trim()
  const meta = {}

  for (const line of metaText.split('\n')) {
    const index = line.indexOf(':')
    if (index === -1) continue
    const key = line.slice(0, index).trim()
    const value = line.slice(index + 1).trim().replace(/^["']|["']$/g, '')
    meta[key] = value
  }

  return { meta, body }
}

function parseMarkdown(raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  let paragraph = []
  let list = null
  let table = []

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: 'p', text: paragraph.join(' ').trim() })
      paragraph = []
    }
  }

  const flushList = () => {
    if (list) {
      blocks.push(list)
      list = null
    }
  }

  const flushTable = () => {
    if (table.length >= 2) {
      const headers = splitTableRow(table[0])
      const rows = table
        .slice(2)
        .map(splitTableRow)
        .filter((row) => row.length > 0)
      blocks.push({ type: 'table', headers, rows })
    } else if (table.length > 0) {
      paragraph.push(...table)
    }
    table = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()

    if (!line) {
      flushParagraph()
      flushList()
      flushTable()
      continue
    }

    if (/^-{3,}$/.test(line)) {
      flushParagraph()
      flushList()
      flushTable()
      blocks.push({ type: 'hr' })
      continue
    }

    if (line.startsWith('|')) {
      flushParagraph()
      flushList()
      table.push(line)
      continue
    }

    flushTable()

    if (/^#{4,6}\s+/.test(line)) {
      flushParagraph()
      flushList()
      blocks.push({ type: 'h4', text: line.replace(/^#{4,6}\s+/, '').trim() })
      continue
    }

    if (line.startsWith('### ')) {
      flushParagraph()
      flushList()
      blocks.push({ type: 'h3', text: line.slice(4).trim() })
      continue
    }

    if (line.startsWith('## ')) {
      flushParagraph()
      flushList()
      blocks.push({ type: 'h2', text: line.slice(3).trim() })
      continue
    }

    if (line.startsWith('# ')) {
      flushParagraph()
      flushList()
      blocks.push({ type: 'h2', text: line.slice(2).trim() })
      continue
    }

    if (line.startsWith('> ')) {
      flushParagraph()
      flushList()
      blocks.push({ type: 'blockquote', text: line.slice(2).trim() })
      continue
    }

    const ordered = line.match(/^\d+\.\s+(.+)$/)
    const unordered = line.match(/^[-*]\s+(.+)$/)
    if (ordered || unordered) {
      flushParagraph()
      const type = ordered ? 'ol' : 'ul'
      if (!list || list.type !== type) {
        flushList()
        list = { type, items: [] }
      }
      list.items.push((ordered?.[1] || unordered?.[1] || '').trim())
      continue
    }

    paragraph.push(line)
  }

  flushParagraph()
  flushList()
  flushTable()

  return blocks.length > 0 ? blocks : [{ type: 'p', text: raw.trim() }]
}

function parseHtml(raw) {
  return [{ type: 'html', html: raw.trim() }]
}

function extractTitle(body, ext) {
  if (ext === '.html' || ext === '.htm') {
    const match = body.match(/<h1[^>]*>(.*?)<\/h1>/i) || body.match(/<title[^>]*>(.*?)<\/title>/i)
    return match ? stripHtml(match[1]).trim() : ''
  }

  const line = body
    .split(/\r?\n/)
    .map((item) => item.trim())
    .find((item) => item.startsWith('# '))
  return line ? line.slice(2).trim() : ''
}

function splitTableRow(line) {
  return line
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim())
    .filter((cell) => !/^:?-{3,}:?$/.test(cell))
}

function parseTags(value) {
  if (Array.isArray(value)) return value
  return String(value)
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
}

function cleanTitle(value) {
  return value
    .replace(/^\d+[-_.\s]*/, '')
    .replace(/\\([\\`*_{}\[\]()#+\-.!|])/g, '$1')
    .replace(/\*\*/g, '')
    .trim()
}

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-|-$/g, '')
}

function stripHtml(value) {
  return value.replace(/<[^>]+>/g, '')
}
