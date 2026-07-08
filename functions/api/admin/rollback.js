import { isAuthorized } from '../../_lib/auth.js'
import { json, readJsonBody } from '../../_lib/json.js'
import { isSupabaseConfigured, supabaseFetch } from '../../_lib/supabase.js'

async function loadVersionSnapshot(versionId, env) {
  const res = await supabaseFetch(`/rest/v1/page_versions?id=eq.${encodeURIComponent(versionId)}&select=id,created_at,snapshot&limit=1`, env, {
    method: 'GET',
  })
  if (!res.ok) {
    throw new Error(`版本读取失败：${res.status}`)
  }
  const rows = await res.json()
  return rows[0] || null
}

async function deleteManagedPages(env) {
  const listRes = await supabaseFetch('/rest/v1/pages?select=id,meta', env, {
    method: 'GET',
  })
  if (!listRes.ok) {
    throw new Error(`页面列表读取失败：${listRes.status}`)
  }
  const pages = await listRes.json()
  const managedIds = pages.filter((row) => row?.meta?.managedBy === 'feishu-docs-site').map((row) => row.id)
  for (const id of managedIds) {
    const deleteRes = await supabaseFetch(`/rest/v1/pages?id=eq.${encodeURIComponent(id)}`, env, {
      method: 'DELETE',
      headers: {
        Prefer: 'return=minimal',
      },
    })
    if (!deleteRes.ok) {
      throw new Error(`页面删除失败：${deleteRes.status}`)
    }
  }
}

async function upsertAllPages(snapshot, env) {
  const categories = Array.isArray(snapshot?.categories) ? snapshot.categories : []
  const navLinks = snapshot?.navLinks || {}

  for (const category of categories) {
    for (const doc of category.items || []) {
      const pageRes = await supabaseFetch('/rest/v1/pages?on_conflict=slug', env, {
        method: 'POST',
        headers: {
          Prefer: 'resolution=merge-duplicates,return=representation',
        },
        body: JSON.stringify([
          {
            slug: String(doc.slug || doc.id || '').replace(/^文档目录-/, ''),
            title: doc.title || '未命名文档',
            category: category.title || '文档目录',
            status: doc.visible === false ? 'draft' : 'published',
            source_url: doc.sourceUrl || '',
            tags: Array.isArray(doc.tags) ? doc.tags : [],
            meta: {
              order: Number(doc.order || 0),
              visible: doc.visible !== false,
              type: doc.type || 'page',
              localId: doc.id || '',
              managedBy: 'feishu-docs-site',
              ...(doc.meta || {}),
              href: doc.type === 'link' ? doc.href || '' : '',
            },
          },
        ]),
      })
      if (!pageRes.ok) {
        throw new Error(`页面恢复失败：${pageRes.status}`)
      }
      const rows = await pageRes.json()
      const page = rows[0]

      await supabaseFetch(`/rest/v1/page_blocks?page_id=eq.${encodeURIComponent(page.id)}`, env, {
        method: 'DELETE',
        headers: {
          Prefer: 'return=minimal',
        },
      })

      const blocks = Array.isArray(doc.content) ? doc.content : []
      if (blocks.length) {
        const blockRows = blocks.map((block, index) => ({
          page_id: page.id,
          sort_order: index + 1,
          type: block.type || 'p',
          payload:
            block.type === 'ul' || block.type === 'ol'
              ? { items: block.items || [] }
              : block.type === 'image'
                ? { src: block.src || '', alt: block.alt || '', caption: block.caption || '' }
                : block.type === 'file'
                  ? { href: block.href || '', text: block.text || '查看文件' }
                  : block.type === 'table'
                    ? { headers: block.headers || [], rows: block.rows || [] }
                    : block.type === 'html'
                      ? { html: block.html || '' }
                      : { text: block.text || '' },
        }))
        const blocksRes = await supabaseFetch('/rest/v1/page_blocks', env, {
          method: 'POST',
          body: JSON.stringify(blockRows),
        })
        if (!blocksRes.ok) {
          throw new Error(`区块恢复失败：${blocksRes.status}`)
        }
      }
    }
  }

  await supabaseFetch('/rest/v1/nav_items?code=not.is.null', env, {
    method: 'DELETE',
    headers: {
      Prefer: 'return=minimal',
    },
  })
  const navRows = Object.entries(navLinks).map(([code, targetValue], index) => ({
    code,
    title: code,
    category: '文档目录',
    target_type: String(targetValue || '').startsWith('#/') ? 'page' : 'external',
    target_value: String(targetValue || '').replace(/^#\/文档目录-/, ''),
    sort_order: (index + 1) * 10,
    is_visible: true,
  }))
  if (navRows.length) {
    const navRes = await supabaseFetch('/rest/v1/nav_items', env, {
      method: 'POST',
      body: JSON.stringify(navRows),
    })
    if (!navRes.ok) {
      throw new Error(`导航恢复失败：${navRes.status}`)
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
  const versionId = String(body.versionId || '').trim()
  if (!versionId) {
    return json({ ok: false, error: '缺少 versionId' }, { status: 400 })
  }

  try {
    const version = await loadVersionSnapshot(versionId, env)
    if (!version?.snapshot) {
      return json({ ok: false, error: '未找到指定版本' }, { status: 404 })
    }
    await deleteManagedPages(env)
    await upsertAllPages(version.snapshot, env)
    return json({
      ok: true,
      message: '已成功回滚到指定版本',
      versionId: version.id,
      versionCreatedAt: version.created_at,
    })
  } catch (error) {
    return json(
      {
        ok: false,
        error: error instanceof Error ? error.message : '回滚失败',
      },
      { status: 500 }
    )
  }
}
