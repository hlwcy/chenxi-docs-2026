import fs from 'node:fs/promises'
import path from 'node:path'

const siteRoot = path.resolve(process.cwd())
const docsPath = path.join(siteRoot, 'data', 'docs.json')
const outputPath = path.join(siteRoot, 'supabase', 'core-pages-export.json')

const CORE_KEYWORDS = [
  '晨熙情感研习社·知识星球介绍',
  '女性情感会员目录',
  '两性可乐会员目录',
  '情感恋爱书籍目录',
  '晨熙研习社简介',
]

const raw = await fs.readFile(docsPath, 'utf8')
const data = JSON.parse(raw)

const docs = data.categories.flatMap((category) =>
  category.items.map((doc) => ({
    ...doc,
    category: category.title,
  }))
)

const selected = docs.filter((doc) => CORE_KEYWORDS.some((keyword) => doc.title.includes(keyword)))

const payload = selected.map((doc) => ({
  page: {
    slug: toSlugValue(doc.id),
    title: doc.title,
    category: doc.category,
    status: doc.status || 'published',
    updated_at: doc.updatedAt,
    source_url: doc.sourceUrl || '',
    tags: doc.tags || [],
    meta: {
      sourceType: 'local',
    },
  },
  blocks: (doc.content || []).map((block, index) => ({
    sort_order: index,
    type: block.type,
    payload: mapLocalBlockToSupabasePayload(block),
  })),
}))

const navItems = [
  { code: 'knowledgeStarIntro', title: '晨熙情感研习社·知识星球介绍', target_type: 'page', target_value: '晨熙情感研习社-知识星球介绍', sort_order: 10 },
  { code: 'maleDirectory', title: '男性情感会员总目录(往下翻)', target_type: 'external', target_value: 'https://gxiyndwppt6.feishu.cn/docx/GHewda8Ubote4fxgZhGciTn1nNc?from=from_copylink', sort_order: 20 },
  { code: 'femaleDirectory', title: '女性情感会员目录(往下翻)', target_type: 'page', target_value: '女性情感会员目录-往下翻', sort_order: 30 },
  { code: 'colaDirectory', title: '两性可乐会员目录(往下翻)', target_type: 'page', target_value: '两性可乐会员目录-往下翻', sort_order: 40 },
  { code: 'booksDirectory', title: '情感恋爱书籍目录', target_type: 'page', target_value: '情感恋爱书籍目录', sort_order: 50 },
  { code: 'freeMaterials', title: '免费领取情感资料', target_type: 'external', target_value: 'https://my.feishu.cn/wiki/Wl0wwBJkoiDgLOkPJ3Lc4PMrnMh?from=from_copylink', sort_order: 60 },
  { code: 'loveBasics', title: '情感恋爱基础知识', target_type: 'external', target_value: 'https://gxiyndwppt6.feishu.cn/docx/VuAPdA2boonK0HxDOU5cHRRInUe', sort_order: 70 },
  { code: 'mindMap', title: '基础课程笔记思维导图', target_type: 'external', target_value: 'https://gxiyndwppt6.feishu.cn/docx/OmMrdkdsHonQesxnlW2cYibxnDd?from=from_copylink', sort_order: 80 },
  { code: 'emotionDirectory', title: '晨熙研习社-情感目录', target_type: 'external', target_value: 'https://my.feishu.cn/wiki/CxWXwMy0QizDPIk9fKUcFMxhnBg?from=from_copylink', sort_order: 90 },
  { code: 'courseNotes', title: '将这个课程内容写成一本教材白皮书', target_type: 'external', target_value: 'https://my.feishu.cn/wiki/QWruwBcogiGvnWkGlj1cywNPnEh', sort_order: 100 },
  { code: 'oldDirectory', title: '旧版-晨熙研习社-情感目录', target_type: 'external', target_value: 'https://docs.qq.com/doc/DTW1Fc2NycFFWTkVM', sort_order: 110 },
  { code: 'vpn', title: '永久免费VPN', target_type: 'external', target_value: 'https://my.feishu.cn/wiki/S1IiwfiEyi9utSkdm6McQ4YFnHc', sort_order: 120 },
].map((item) => ({
  ...item,
  category: '文档目录',
  is_visible: true,
}))

await fs.mkdir(path.dirname(outputPath), { recursive: true })
await fs.writeFile(outputPath, JSON.stringify({ pages: payload, navItems }, null, 2), 'utf8')

console.log(`Exported ${payload.length} core pages and ${navItems.length} nav items to ${outputPath}`)

function toSlugValue(value = '') {
  return String(value)
    .replace(/^文档目录-/, '')
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-|-$/g, '')
}

function mapLocalBlockToSupabasePayload(block) {
  if (block.type === 'h2' || block.type === 'h3' || block.type === 'h4' || block.type === 'p' || block.type === 'blockquote') {
    return { text: block.text || '' }
  }
  if (block.type === 'html') {
    return { html: block.html || '', text: block.text || '' }
  }
  if (block.type === 'ul' || block.type === 'ol') {
    return { items: Array.isArray(block.items) ? block.items : [] }
  }
  if (block.type === 'image') {
    return { src: block.src || '', alt: block.alt || '', caption: block.caption || '' }
  }
  if (block.type === 'file') {
    return { href: block.href || '', text: block.text || '' }
  }
  if (block.type === 'table') {
    return { headers: block.headers || [], rows: block.rows || [] }
  }
  return {}
}
