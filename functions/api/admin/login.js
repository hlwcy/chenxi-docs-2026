import { buildAdminCookie, buildAdminSessionToken, verifyAdminPassword } from '../../_lib/auth.js'
import { json, readJsonBody } from '../../_lib/json.js'

export async function onRequestPost({ request, env }) {
  const body = await readJsonBody(request)
  const ok = await verifyAdminPassword(body.password, env)
  if (!ok) {
    return json({ ok: false, error: '密码错误' }, { status: 401 })
  }

  const token = await buildAdminSessionToken(env)
  return json(
    {
      ok: true,
      token,
    },
    {
      headers: {
        'set-cookie': buildAdminCookie(token),
      },
    }
  )
}
