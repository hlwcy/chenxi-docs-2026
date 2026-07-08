/**
 * 飞书 API 自动同步脚本模板。
 *
 * 这个文件不会在前端运行，也不能上传密钥到 Cloudflare Pages 前端。
 * 正确用法是在本地或 CI 中读取环境变量，导出内容后生成 data/docs.json。
 *
 * 需要的环境变量：
 * - FEISHU_APP_ID
 * - FEISHU_APP_SECRET
 * - FEISHU_ROOT_DOC_URL
 */

const FEISHU_BASE = 'https://open.feishu.cn/open-apis'

const env = {
  appId: process.env.FEISHU_APP_ID,
  appSecret: process.env.FEISHU_APP_SECRET,
  rootDocUrl: process.env.FEISHU_ROOT_DOC_URL,
}

if (!env.appId || !env.appSecret || !env.rootDocUrl) {
  console.log('请先设置 FEISHU_APP_ID、FEISHU_APP_SECRET、FEISHU_ROOT_DOC_URL')
  console.log('当前脚本是模板，建议先用 imports/ 导出文件方式完成第一版网站。')
  process.exit(0)
}

const token = await getTenantAccessToken()
console.log('已获取 tenant_access_token')
console.log('下一步需要按你的飞书应用权限接入：读取集合文档 blocks、解析 docx 链接、逐篇导出正文。')
console.log('为避免误用权限，本模板不自动下载任何私有文档。')

async function getTenantAccessToken() {
  const response = await fetch(`${FEISHU_BASE}/auth/v3/tenant_access_token/internal`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify({
      app_id: env.appId,
      app_secret: env.appSecret,
    }),
  })

  const data = await response.json()
  if (data.code !== 0) {
    throw new Error(`获取 tenant_access_token 失败：${data.msg || JSON.stringify(data)}`)
  }
  return data.tenant_access_token
}

export {}
