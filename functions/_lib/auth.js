const ADMIN_SESSION_COOKIE = 'feishu_admin_session'

async function sha256Hex(value) {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(buffer)].map((item) => item.toString(16).padStart(2, '0')).join('')
}

export async function verifyAdminPassword(password, env) {
  const normalized = String(password || '').trim()
  if (!normalized) return false
  if (env.ADMIN_PASSWORD_HASH) {
    return (await sha256Hex(normalized)) === String(env.ADMIN_PASSWORD_HASH).trim()
  }
  if (env.ADMIN_PASSWORD_FALLBACK) {
    return normalized === String(env.ADMIN_PASSWORD_FALLBACK).trim()
  }
  return false
}

export async function buildAdminSessionToken(env) {
  const seed = `${env.ADMIN_PASSWORD_HASH || env.ADMIN_PASSWORD_FALLBACK || 'chenxi2026'}::${new Date().toISOString().slice(0, 10)}`
  return sha256Hex(seed)
}

export async function isAuthorized(request, env) {
  const authHeader = request.headers.get('authorization') || ''
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  const cookie = request.headers.get('cookie') || ''
  const cookieMatch = cookie.match(new RegExp(`${ADMIN_SESSION_COOKIE}=([^;]+)`))
  const cookieToken = cookieMatch?.[1] || ''
  const expected = await buildAdminSessionToken(env)
  return bearer === expected || cookieToken === expected
}

export function buildAdminCookie(token) {
  return `${ADMIN_SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=86400`
}
