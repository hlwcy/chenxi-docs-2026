import { isAuthorized } from '../../_lib/auth.js'
import { json, readJsonBody } from '../../_lib/json.js'
import { isSupabaseConfigured, localBlockToRemote, localDocToPage, supabaseFetch } from '../../_lib/supabase.js'

async function upsertPage(page, env) {
  const res = await supabaseFetch('/rest/v1/pages?on_conflict=slug', env, {
    method: 'POST',
    headers: {
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify([page]),
  })
  if (!res.ok) {
    throw new Error(`pages upsert failed: ${res.status}`)
  }
  const rows = await res.json()
  return rows[0]
}

async function replacePageBlocks(pageId, blocks, env) {
  await supabaseFetch(`/rest/v1/page_blocks?page_id=eq.${encodeURIComponent(pageId)}`, env, {
    method: 'DELETE',
    headers: {
      Prefer: 'return=minimal',
    },
  })
  if (!blocks.length) return
  const rows = blocks.map((block, index) => ({
    page_id: pageId,
    ...localBlockToRemote(block, index + 1),
  }))
  const res = await supabaseFetch('/rest/v1/page_blocks', env, {
    method: 'POST',
    body: JSON.stringify(rows),
  })
  if (!res.ok) {
    throw new Error(`page_blocks insert failed: ${res.status}`)
  }
}

async function replaceNavItems(navLinks, env) {
  await supabaseFetch('/rest/v1/nav_items?code=not.is.null', env, {
    method: 'DELETE',
    headers: {
      Prefer: 'return=minimal',
    },
  })
  const entries = Object.entries(navLinks || {})
  if (!entries.length) return
  const rows = entries.map(([code, targetValue], index) => ({
    code,
    title: code,
    category: '文档目录',
    target_type: String(targetValue || '').startsWith('#/') ? 'page' : 'external',
    target_value: String(targetValue || '').replace(/^#\/文档目录-/, ''),
    sort_order: (index + 1) * 10,
    is_visible: true,
  }))
  const res = await supabaseFetch('/rest/v1/nav_items', env, {
    method: 'POST',
    body: JSON.stringify(rows),
  })
  if (!res.ok) {
    throw new Error(`nav_items replace failed: ${res.status}`)
  }
}

async function saveVersionSnapshot(body, env) {
  const res = await supabaseFetch('/rest/v1/page_versions', env, {
    method: 'POST',
    headers: {
      Prefer: 'return=representation',
    },
    body: JSON.stringify([
      {
        editor: 'admin',
        snapshot: body,
      },
    ]),
  })
  if (!res.ok) {
    throw new Error(`page_versions insert failed: ${res.status}`)
  }
  const rows = await res.json()
  return rows[0] || null
}

async function deleteRemovedPages(incomingSlugs, env) {
  const res = await supabaseFetch('/rest/v1/pages?select=id,slug,meta', env, {
    method: 'GET',
  })
  if (!res.ok) {
    throw new Error(`pages fetch failed: ${res.status}`)
  }
  const rows = await res.json()
  const staleIds = rows
    .filter((row) => row?.meta?.managedBy === 'feishu-docs-site')
    .filter((row) => !incomingSlugs.has(row.slug))
    .map((row) => row.id)

  for (const id of staleIds) {
    const deleteRes = await supabaseFetch(`/rest/v1/pages?id=eq.${encodeURIComponent(id)}`, env, {
      method: 'DELETE',
      headers: {
        Prefer: 'return=minimal',
      },
    })
    if (!deleteRes.ok) {
      throw new Error(`pages delete failed: ${deleteRes.status}`)
    }
  }
}

export async function onRequestPost({ request, env }) {
  if (!(await isAuthorized(request, env))) {
    return json({ ok: false, error: '未授权' }, { status: 401 })
  }
  if (!isSupabaseConfigured(env)) {
    return json({ ok: false, error: 'Supabase 未配置' }, { status: 503 })
  }

  const body = await readJsonBody(request)
  const categories = Array.isArray(body.categories) ? body.categories : []

  try {
    const version = await saveVersionSnapshot(body, env)
    const incomingSlugs = new Set()
    for (const category of categories) {
      for (const doc of category.items || []) {
        const localPage = localDocToPage(doc, category.title)
        incomingSlugs.add(localPage.slug)
        const page = await upsertPage(localPage, env)
        await replacePageBlocks(page.id, Array.isArray(doc.content) ? doc.content : [], env)
      }
    }
    await deleteRemovedPages(incomingSlugs, env)
    await replaceNavItems(body.navLinks || {}, env)
    return json({
      ok: true,
      savedAt: new Date().toISOString(),
      versionId: version?.id || '',
      versionCreatedAt: version?.created_at || '',
      message: '已成功保存到线上文档库',
    })
  } catch (error) {
    return json(
      {
        ok: false,
        error: error instanceof Error ? error.message : '保存失败',
      },
      { status: 500 }
    )
  }
}
