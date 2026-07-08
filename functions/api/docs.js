import { json } from '../_lib/json.js'
import { isSupabaseConfigured, supabaseFetch } from '../_lib/supabase.js'

function mapSupabaseBlock(block) {
  const payload = block.payload || {}
  if (block.type === 'h2' || block.type === 'h3' || block.type === 'h4') return { type: block.type, text: payload.text || '', html: payload.html || '' }
  if (block.type === 'p' || block.type === 'blockquote') return { type: block.type, text: payload.text || '', html: payload.html || '' }
  if (block.type === 'html') return { type: 'html', html: payload.html || '' }
  if (block.type === 'ul' || block.type === 'ol') return { type: block.type, items: Array.isArray(payload.items) ? payload.items : [] }
  if (block.type === 'image') return { type: 'image', src: payload.src || '', alt: payload.alt || '', caption: payload.caption || '' }
  if (block.type === 'file') return { type: 'file', href: payload.href || '', text: payload.text || '查看文件' }
  if (block.type === 'table') return { type: 'table', headers: payload.headers || [], rows: payload.rows || [] }
  if (block.type === 'hr') return { type: 'hr' }
  return null
}

export async function onRequestGet({ env }) {
  if (!isSupabaseConfigured(env)) {
    return json({ ok: false, error: 'Supabase 未配置' }, { status: 503 })
  }

  const [pagesRes, blocksRes, navRes] = await Promise.all([
    supabaseFetch('/rest/v1/pages?select=id,slug,title,category,status,updated_at,source_url,tags,meta&status=eq.published&order=updated_at.desc', env),
    supabaseFetch('/rest/v1/page_blocks?select=id,page_id,sort_order,type,payload&order=sort_order.asc', env),
    supabaseFetch('/rest/v1/nav_items?select=code,title,target_type,target_value,sort_order,is_visible&is_visible=eq.true&order=sort_order.asc', env),
  ])

  if (!pagesRes.ok || !blocksRes.ok || !navRes.ok) {
    return json({ ok: false, error: '远程文档读取失败' }, { status: 502 })
  }

  const [pages, blocks, navItems] = await Promise.all([pagesRes.json(), blocksRes.json(), navRes.json()])
  const blockMap = new Map()
  blocks.forEach((block) => {
    if (!blockMap.has(block.page_id)) blockMap.set(block.page_id, [])
    blockMap.get(block.page_id).push(block)
  })

  const grouped = new Map()
  pages.forEach((page) => {
    const category = page.category || '文档目录'
    if (!grouped.has(category)) grouped.set(category, [])
    grouped.get(category).push({
      id: `文档目录-${page.slug}`,
      title: page.title,
      type: page.meta?.type || 'page',
      updatedAt: String(page.updated_at || '').slice(0, 10),
      tags: Array.isArray(page.tags) ? page.tags : [],
      sourceUrl: page.source_url || '',
      visible: page.meta?.visible !== false,
      order: Number(page.meta?.order || 0),
      slug: page.slug,
      href: page.meta?.href || '',
      meta: page.meta || {},
      content: (blockMap.get(page.id) || []).map(mapSupabaseBlock).filter(Boolean),
    })
  })

  const navLinks = {}
  navItems.forEach((item) => {
    if (!item.code) return
    if (item.target_type === 'page') {
      navLinks[item.code] = String(item.target_value || '').startsWith('#/')
        ? item.target_value
        : `#/文档目录-${item.target_value}`
      return
    }
    navLinks[item.code] = item.target_value || '#'
  })

  return json({
    ok: true,
    site: {
      title: env.PUBLIC_SITE_NAME || '客户文档中心',
      updatedAt: new Date().toISOString().slice(0, 10),
      source: 'Supabase CMS',
    },
    navLinks,
    categories: [...grouped.entries()].map(([title, items]) => ({ title, items })),
  })
}
