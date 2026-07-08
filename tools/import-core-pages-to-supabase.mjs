import fs from 'node:fs/promises'
import path from 'node:path'

const projectUrl = process.env.SUPABASE_PROJECT_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!projectUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_PROJECT_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const siteRoot = path.resolve(process.cwd())
const inputPath = path.join(siteRoot, 'supabase', 'core-pages-export.json')
const raw = await fs.readFile(inputPath, 'utf8')
const payload = JSON.parse(raw)
const pages = Array.isArray(payload) ? payload : payload.pages || []
const navItems = Array.isArray(payload.navItems) ? payload.navItems : []

for (const item of pages) {
  const pageRes = await fetch(`${stripSlash(projectUrl)}/rest/v1/pages?on_conflict=slug`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      Prefer: 'resolution=merge-duplicates,return=representation',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(item.page),
  })

  const pageRows = await pageRes.json()
  if (!pageRes.ok || !Array.isArray(pageRows) || pageRows.length === 0) {
    throw new Error(`Failed to import page: ${item.page.title}`)
  }

  const pageId = pageRows[0].id

  await fetch(`${stripSlash(projectUrl)}/rest/v1/page_blocks?page_id=eq.${encodeURIComponent(pageId)}`, {
    method: 'DELETE',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
  })

  const blocks = item.blocks.map((block) => ({
    page_id: pageId,
    sort_order: block.sort_order,
    type: block.type,
    payload: block.payload,
  }))

  const blocksRes = await fetch(`${stripSlash(projectUrl)}/rest/v1/page_blocks`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(blocks),
  })

  if (!blocksRes.ok) {
    throw new Error(`Failed to import blocks: ${item.page.title}`)
  }

  console.log(`Imported: ${item.page.title}`)
}

if (navItems.length > 0) {
  const navRes = await fetch(`${stripSlash(projectUrl)}/rest/v1/nav_items`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      Prefer: 'resolution=merge-duplicates',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(navItems),
  })

  if (!navRes.ok) {
    throw new Error('Failed to import nav_items')
  }

  console.log(`Imported ${navItems.length} nav items`)
}

console.log(`Imported ${pages.length} core pages to Supabase.`)

function stripSlash(value) {
  return String(value).replace(/\/$/, '')
}
