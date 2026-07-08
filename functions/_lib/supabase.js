function normalizeProjectUrl(env) {
  return String(env.SUPABASE_URL || env.SUPABASE_PROJECT_URL || '').replace(/\/$/, '')
}

function buildHeaders(env) {
  const apiKey = String(env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || '').trim()
  return {
    apikey: apiKey,
    Authorization: `Bearer ${apiKey}`,
    'content-type': 'application/json',
    Prefer: 'return=representation',
  }
}

export function isSupabaseConfigured(env) {
  return Boolean(normalizeProjectUrl(env) && (env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY))
}

export async function supabaseFetch(path, env, init = {}) {
  const projectUrl = normalizeProjectUrl(env)
  if (!projectUrl) {
    throw new Error('SUPABASE_URL 未配置')
  }
  const res = await fetch(`${projectUrl}${path}`, {
    ...init,
    headers: {
      ...buildHeaders(env),
      ...(init.headers || {}),
    },
  })
  return res
}

export function getSupabaseStorageBucket(env) {
  return String(env.SUPABASE_STORAGE_BUCKET || 'docs-assets').trim()
}

export function getSupabasePublicObjectUrl(env, bucket, path) {
  const projectUrl = normalizeProjectUrl(env)
  if (!projectUrl) {
    throw new Error('SUPABASE_URL 未配置')
  }
  return `${projectUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${path
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/')}`
}

export async function uploadSupabaseObject(env, bucket, path, file) {
  const projectUrl = normalizeProjectUrl(env)
  const apiKey = String(env.SUPABASE_SERVICE_ROLE_KEY || '').trim()
  if (!projectUrl) {
    throw new Error('SUPABASE_URL 未配置')
  }
  if (!apiKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY 未配置')
  }
  return fetch(
    `${projectUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${path
      .split('/')
      .map((part) => encodeURIComponent(part))
      .join('/')}`,
    {
      method: 'POST',
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        'content-type': file.type || 'application/octet-stream',
        'x-upsert': 'true',
      },
      body: file,
    }
  )
}

export function localDocToPage(doc, category) {
  return {
    slug: String(doc.slug || doc.id || '').replace(/^文档目录-/, ''),
    title: doc.title || '未命名文档',
    category: category || '文档目录',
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
  }
}

export function localBlockToRemote(block, sortOrder) {
  const payload = {}
  if (block.type === 'h2' || block.type === 'h3' || block.type === 'h4' || block.type === 'p' || block.type === 'blockquote') {
    payload.text = block.text || ''
    payload.html = block.html || ''
  }
  if (block.type === 'html') {
    payload.html = block.html || ''
  }
  if (block.type === 'ul' || block.type === 'ol') {
    payload.items = Array.isArray(block.items) ? block.items : []
  }
  if (block.type === 'image') {
    payload.src = block.src || ''
    payload.alt = block.alt || ''
    payload.caption = block.caption || ''
  }
  if (block.type === 'file') {
    payload.href = block.href || ''
    payload.text = block.text || '查看文件'
  }
  if (block.type === 'table') {
    payload.headers = Array.isArray(block.headers) ? block.headers : []
    payload.rows = Array.isArray(block.rows) ? block.rows : []
  }
  return {
    sort_order: sortOrder,
    type: block.type || 'p',
    payload,
  }
}
