export function json(data, init = {}) {
  const headers = new Headers(init.headers || {})
  headers.set('content-type', 'application/json; charset=utf-8')
  headers.set('cache-control', 'no-store')
  return new Response(JSON.stringify(data), {
    ...init,
    headers,
  })
}

export async function readJsonBody(request) {
  const text = await request.text()
  if (!text) return {}
  return JSON.parse(text)
}
