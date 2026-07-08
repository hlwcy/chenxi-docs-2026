import { isAuthorized } from '../../_lib/auth.js'
import { json } from '../../_lib/json.js'
import {
  getSupabasePublicObjectUrl,
  getSupabaseStorageBucket,
  isSupabaseConfigured,
  uploadSupabaseObject,
} from '../../_lib/supabase.js'

const MAX_UPLOAD_SIZE = 30 * 1024 * 1024

function sanitizeFileName(name) {
  const safe = String(name || 'asset')
    .normalize('NFKC')
    .replace(/[\\/:*?"<>|#%{}^~[\]`]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return safe || 'asset'
}

function getFileKind(file) {
  const type = String(file.type || '').toLowerCase()
  if (type.startsWith('image/')) return 'image'
  if (type === 'application/pdf') return 'pdf'
  return 'file'
}

export async function onRequestPost({ request, env }) {
  if (!(await isAuthorized(request, env))) {
    return json({ ok: false, error: '未授权' }, { status: 401 })
  }
  if (!isSupabaseConfigured(env)) {
    return json({ ok: false, error: 'Supabase 未配置' }, { status: 503 })
  }

  const formData = await request.formData()
  const file = formData.get('file')
  if (!(file instanceof File)) {
    return json({ ok: false, error: '没有收到上传文件' }, { status: 400 })
  }
  if (file.size <= 0) {
    return json({ ok: false, error: '文件为空' }, { status: 400 })
  }
  if (file.size > MAX_UPLOAD_SIZE) {
    return json({ ok: false, error: '文件不能超过 30MB' }, { status: 413 })
  }

  try {
    const bucket = getSupabaseStorageBucket(env)
    const date = new Date().toISOString().slice(0, 10)
    const fileName = sanitizeFileName(file.name)
    const path = `uploads/${date}/${crypto.randomUUID()}-${fileName}`
    const uploadRes = await uploadSupabaseObject(env, bucket, path, file)
    const uploadText = await uploadRes.text()
    if (!uploadRes.ok) {
      throw new Error(uploadText || `Storage 上传失败：${uploadRes.status}`)
    }

    return json({
      ok: true,
      bucket,
      path,
      url: getSupabasePublicObjectUrl(env, bucket, path),
      name: file.name || fileName,
      mime: file.type || 'application/octet-stream',
      size: file.size,
      kind: getFileKind(file),
      message: '上传成功',
    })
  } catch (error) {
    return json(
      {
        ok: false,
        error: error instanceof Error ? error.message : '上传失败',
      },
      { status: 500 }
    )
  }
}
