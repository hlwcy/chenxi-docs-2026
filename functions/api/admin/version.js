import { isAuthorized } from '../../_lib/auth.js'
import { json } from '../../_lib/json.js'
import { isSupabaseConfigured, supabaseFetch } from '../../_lib/supabase.js'

export async function onRequestGet({ request, env }) {
  if (!(await isAuthorized(request, env))) {
    return json({ ok: false, error: '未授权' }, { status: 401 })
  }
  if (!isSupabaseConfigured(env)) {
    return json({ ok: false, error: 'Supabase 未配置' }, { status: 503 })
  }

  const res = await supabaseFetch('/rest/v1/page_versions?select=id,created_at,editor&order=created_at.desc&limit=20', env, {
    method: 'GET',
  })
  if (!res.ok) {
    return json({ ok: false, error: `版本读取失败：${res.status}` }, { status: 500 })
  }

  return json({
    ok: true,
    items: await res.json(),
  })
}
