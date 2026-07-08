const state = {
  docs: [],
  categories: [],
  activeId: null,
  site: null,
  sourceData: null,
  cms: null,
  navLinks: null,
  adminAuthenticated: false,
  editMode: false,
  activeBlockIndex: -1,
  activeListIndex: -1,
  activeEditNodeId: '',
  creationMode: null,
  inlineAssetCleanup: null,
  inlineTextToolbarCleanup: null,
  activeEditingNode: null,
  pendingFocusTarget: null,
  draftSnapshot: null,
  saveIndicatorTimer: null,
  remoteSaveEnabled: false,
  adminToken: '',
  dirty: false,
  undoStack: [],
  redoStack: [],
  isApplyingHistory: false,
}

const ADMIN_SESSION_KEY = 'feishu-inline-docs-admin-auth'
const ADMIN_REMOTE_TOKEN_KEY = 'feishu-inline-docs-admin-token'
const ADMIN_PASSWORD_HASH = '6a5c7e8040988bc79190c3aec78d288d4e538f472b7396872e5a9fcefc7898ad'
const ADMIN_PASSWORD_FALLBACK = 'chenxi2026'

const defaultDirectoryLinks = {
  knowledgeStarIntro: '#/文档目录-晨熙情感研习社-知识星球介绍',
  maleDirectory: 'https://gxiyndwppt6.feishu.cn/docx/GHewda8Ubote4fxgZhGciTn1nNc?from=from_copylink',
  femaleDirectory: '#/文档目录-女性情感会员目录-往下翻',
  colaDirectory: '#/文档目录-两性可乐会员目录-往下翻',
  booksDirectory: '#/文档目录-情感恋爱书籍目录',
  freeMaterials: '#/文档目录-免费领取情感资料',
  loveBasics: '#/文档目录-情感恋爱基础知识',
  mindMap: '#/文档目录-基础课程笔记思维导图',
  emotionDirectory: '#/文档目录-晨熙研习社-情感目录',
  courseNotes: '#/文档目录-将这个课程内容写成一本教材白皮书',
  oldDirectory: 'https://docs.qq.com/doc/DTW1Fc2NycFFWTkVM',
  vpn: 'https://my.feishu.cn/wiki/S1IiwfiEyi9utSkdm6McQ4YFnHc',
}

const els = {
  docTree: document.querySelector('#docTree'),
  docCount: document.querySelector('#docCount'),
  homeView: document.querySelector('#homeView'),
  docView: document.querySelector('#docView'),
  docMeta: document.querySelector('#docMeta'),
  docTitle: document.querySelector('#docTitle'),
  docTags: document.querySelector('#docTags'),
  docContent: document.querySelector('#docContent'),
  outline: document.querySelector('#outline'),
  searchInput: document.querySelector('#searchInput'),
  searchResults: document.querySelector('#searchResults'),
  startReading: document.querySelector('#startReading'),
  openPlan: document.querySelector('#openPlan'),
  menuButton: document.querySelector('#menuButton'),
  sidebar: document.querySelector('#sidebar'),
  adminLink: document.querySelector('#adminLink'),
  adminLogoutLink: document.querySelector('#adminLogoutLink'),
  editToolbar: document.querySelector('#editToolbar'),
  editStatus: document.querySelector('#editStatus'),
  saveIndicator: document.querySelector('#saveIndicator'),
  editModeToggle: document.querySelector('#editModeToggle'),
  undoButton: document.querySelector('#undoButton'),
  redoButton: document.querySelector('#redoButton'),
  addDocButton: document.querySelector('#addDocButton'),
  addLinkDocButton: document.querySelector('#addLinkDocButton'),
  addChildDocButton: document.querySelector('#addChildDocButton'),
  moveDocUpButton: document.querySelector('#moveDocUpButton'),
  moveDocDownButton: document.querySelector('#moveDocDownButton'),
  saveDraftButton: document.querySelector('#saveDraftButton'),
  versionHistoryButton: document.querySelector('#versionHistoryButton'),
  restoreDraftButton: document.querySelector('#restoreDraftButton'),
  clearDraftButton: document.querySelector('#clearDraftButton'),
  exportJsonButton: document.querySelector('#exportJsonButton'),
  inlineAssetEditor: document.querySelector('#inlineAssetEditor'),
  inlineAssetEditorTitle: document.querySelector('#inlineAssetEditorTitle'),
  inlineAssetPrimaryLabel: document.querySelector('#inlineAssetPrimaryLabel'),
  inlineAssetPrimary: document.querySelector('#inlineAssetPrimary'),
  inlineAssetSecondaryField: document.querySelector('#inlineAssetSecondaryField'),
  inlineAssetSecondaryLabel: document.querySelector('#inlineAssetSecondaryLabel'),
  inlineAssetSecondary: document.querySelector('#inlineAssetSecondary'),
  inlineAssetSave: document.querySelector('#inlineAssetSave'),
  inlineAssetCancel: document.querySelector('#inlineAssetCancel'),
  inlineAssetDismiss: document.querySelector('#inlineAssetDismiss'),
  adminAuthModal: document.querySelector('#adminAuthModal'),
  adminPasswordInput: document.querySelector('#adminPasswordInput'),
  adminAuthSubmit: document.querySelector('#adminAuthSubmit'),
  adminAuthCancel: document.querySelector('#adminAuthCancel'),
  adminAuthError: document.querySelector('#adminAuthError'),
  versionModal: document.querySelector('#versionModal'),
  versionModalClose: document.querySelector('#versionModalClose'),
  versionList: document.querySelector('#versionList'),
  editorDrawer: document.querySelector('#editorDrawer'),
  editorDrawerTitle: document.querySelector('#editorDrawerTitle'),
  editorDrawerClose: document.querySelector('#editorDrawerClose'),
  editorDocTitle: document.querySelector('#editorDocTitle'),
  editorDocType: document.querySelector('#editorDocType'),
  editorDocCategory: document.querySelector('#editorDocCategory'),
  editorDocOrder: document.querySelector('#editorDocOrder'),
  editorDocVisible: document.querySelector('#editorDocVisible'),
  editorDocSourceUrl: document.querySelector('#editorDocSourceUrl'),
  editorDocHrefField: document.querySelector('#editorDocHrefField'),
  editorDocHref: document.querySelector('#editorDocHref'),
  editorDocTags: document.querySelector('#editorDocTags'),
  editorBlockType: document.querySelector('#editorBlockType'),
  editorBlockTextLabel: document.querySelector('#editorBlockTextLabel'),
  editorBlockText: document.querySelector('#editorBlockText'),
  editorApplyBlock: document.querySelector('#editorApplyBlock'),
  editorAddBlock: document.querySelector('#editorAddBlock'),
  editorMoveBlockUp: document.querySelector('#editorMoveBlockUp'),
  editorMoveBlockDown: document.querySelector('#editorMoveBlockDown'),
  editorDeleteBlock: document.querySelector('#editorDeleteBlock'),
  editorUploadInput: document.querySelector('#editorUploadInput'),
  editorUploadButton: document.querySelector('#editorUploadButton'),
  editorUploadStatus: document.querySelector('#editorUploadStatus'),
  editorLinkText: document.querySelector('#editorLinkText'),
  editorLinkHref: document.querySelector('#editorLinkHref'),
  editorApplyLink: document.querySelector('#editorApplyLink'),
  editorInsertLink: document.querySelector('#editorInsertLink'),
  editorSaveDocMeta: document.querySelector('#editorSaveDocMeta'),
  editorDeleteDoc: document.querySelector('#editorDeleteDoc'),
}

async function init() {
  state.editMode = isEditMode()
  state.remoteSaveEnabled = canUseRemoteSave()
  if (shouldRedirectLocalEditMode()) {
    redirectToLocalPreviewEditMode()
    return
  }
  const authenticated = await isAdminAuthenticated()
  state.adminAuthenticated = authenticated
  if (state.editMode && !authenticated) {
    state.editMode = false
    updateEditModeUrl()
  }
  const data = await loadSiteData()
  const draftData = loadDraftData()
  const effectiveData = draftData ? mergeDocsData(data, draftData) : data

  state.sourceData = JSON.parse(JSON.stringify(effectiveData))
  state.site = effectiveData.site
  state.categories = normalizeCategories(effectiveData.categories)
  state.navLinks = effectiveData.navLinks || data.navLinks || buildDefaultNavLinks()
  state.docs = state.categories.flatMap((category) =>
    category.items.map((doc) => ({ ...doc, category: category.title }))
  )

  document.title = effectiveData.site.title
  applyEditModeUi(authenticated)
  els.docCount.textContent = state.docs.length
  renderTree()
  bindEvents()

  const initialId = getHashId() || getDefaultDocId()
  if (initialId) {
    openDoc(initialId)
  } else {
    els.homeView.classList.remove('hidden')
  }
}

async function loadSiteData() {
  const apiData = await loadDocsFromApi()
  if (apiData?.categories?.length) {
    state.cms = { enabled: true, provider: 'cloudflare-functions' }
    return apiData
  }
  const localData = await loadLocalDocs()
  localData.navLinks = buildDefaultNavLinks()
  migrateLegacyEmotionDirectoryLinks(localData)
  const cmsConfig = await loadCmsConfig()
  state.cms = cmsConfig

  if (!cmsConfig?.enabled || cmsConfig.provider !== 'supabase' || !cmsConfig.projectUrl || !cmsConfig.anonKey) {
    return localData
  }

  try {
    const remoteData = await loadSupabaseDocs(cmsConfig)
    if (remoteData?.categories?.length || remoteData?.navLinks) {
      return mergeDocsData(localData, remoteData)
    }
  } catch (error) {
    console.warn('Supabase CMS load failed, fallback to local docs.', error)
  }

  return localData
}

async function loadLocalDocs() {
  if (window.__PREVIEW_MODE__ && window.__DOCS_DATA__) {
    return window.__DOCS_DATA__
  }
  const res = await fetch('./data/docs.json')
  return res.json()
}

async function loadDocsFromApi() {
  if (window.__PREVIEW_MODE__ || location.protocol === 'file:') return null
  try {
    const res = await fetch('./api/docs', {
      headers: {
        accept: 'application/json',
      },
    })
    if (!res.ok) return null
    const data = await res.json()
    if (!data?.ok) return null
    return {
      site: data.site,
      navLinks: data.navLinks,
      categories: data.categories,
    }
  } catch {
    return null
  }
}

function canUseRemoteSave() {
  return !window.__PREVIEW_MODE__ && location.protocol !== 'file:'
}

function isEditMode() {
  const params = new URLSearchParams(location.search)
  return params.get('edit') === '1'
}

function shouldRedirectLocalEditMode() {
  return state.editMode && location.protocol === 'file:' && !window.__PREVIEW_MODE__
}

function applyEditModeUi(authenticated = false) {
  document.body.classList.toggle('is-editing', state.editMode)
  els.editToolbar.classList.toggle('hidden', !state.editMode)
  els.editStatus.classList.toggle('hidden', !state.editMode)
  els.adminLink.textContent = state.editMode ? '后台编辑模式中' : '管理员登录'
  els.adminLink.href = buildEditModeHref()
  els.adminLogoutLink?.classList.toggle('hidden', !authenticated)
}

function buildEditModeHref() {
  const url = new URL(location.href)
  url.searchParams.set('edit', '1')
  if (location.hash) {
    url.hash = location.hash
  }
  return url.toString()
}

function updateEditModeUrl() {
  const url = new URL(location.href)
  if (state.editMode) {
    url.searchParams.set('edit', '1')
  } else {
    url.searchParams.delete('edit')
  }
  history.replaceState({}, '', url.toString())
}

async function isAdminAuthenticated() {
  if (state.adminAuthenticated) return true
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === ADMIN_PASSWORD_HASH
  } catch {
    return false
  }
}

function setAdminAuthenticated(value) {
  state.adminAuthenticated = Boolean(value)
  try {
    if (value) {
      localStorage.setItem(ADMIN_SESSION_KEY, ADMIN_PASSWORD_HASH)
      return
    }
    localStorage.removeItem(ADMIN_SESSION_KEY)
    localStorage.removeItem(ADMIN_REMOTE_TOKEN_KEY)
  } catch {
    // Fallback to in-memory admin session for restrictive local preview environments.
  }
}

async function verifyAdminPassword(value) {
  const normalized = String(value || '').trim()
  if (!normalized) return false
  try {
    const hash = await sha256(normalized)
    return hash === ADMIN_PASSWORD_HASH
  } catch {
    return normalized === ADMIN_PASSWORD_FALLBACK
  }
}

async function sha256(value) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('SubtleCrypto unavailable')
  }
  const encoded = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', encoded)
  return [...new Uint8Array(digest)].map((item) => item.toString(16).padStart(2, '0')).join('')
}

function setAdminAuthenticatedAndRefresh(value) {
  if (value) {
    setAdminAuthenticated(true)
    applyEditModeUi(true)
    return
  }
  setAdminAuthenticated(false)
  applyEditModeUi(false)
}

async function requestAdminAccess() {
  return new Promise((resolve) => {
    if (!els.adminAuthModal || !els.adminPasswordInput || !els.adminAuthSubmit || !els.adminAuthCancel || !els.adminAuthError) {
      resolve(false)
      return
    }

    const close = (granted) => {
      els.adminAuthModal.classList.add('hidden')
      els.adminAuthModal.setAttribute('aria-hidden', 'true')
      els.adminPasswordInput.value = ''
      els.adminAuthError.classList.add('hidden')
      els.adminPasswordInput.removeEventListener('keydown', onKeyDown)
      els.adminAuthSubmit.removeEventListener('click', onSubmit)
      els.adminAuthCancel.removeEventListener('click', onCancel)
      resolve(granted)
    }

    const onCancel = () => close(false)

    const onSubmit = async () => {
      const valid = await verifyAdminPassword(els.adminPasswordInput.value)
      if (!valid) {
        els.adminAuthError.classList.remove('hidden')
        els.adminPasswordInput.focus()
        els.adminPasswordInput.select()
        return
      }
      await loginRemoteAdmin(els.adminPasswordInput.value)
      setAdminAuthenticatedAndRefresh(true)
      close(true)
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close(false)
        return
      }
      if (event.key === 'Enter') {
        event.preventDefault()
        onSubmit()
      }
    }

    els.adminAuthModal.classList.remove('hidden')
    els.adminAuthModal.setAttribute('aria-hidden', 'false')
    els.adminAuthError.classList.add('hidden')
    els.adminAuthSubmit.addEventListener('click', onSubmit)
    els.adminAuthCancel.addEventListener('click', onCancel)
    els.adminPasswordInput.addEventListener('keydown', onKeyDown)
    queueMicrotask(() => els.adminPasswordInput.focus())
  })
}

function rebuildDocsForCurrentMode() {
  const sourceCategories = state.sourceData?.categories || []
  state.categories = normalizeCategories(sourceCategories)
  state.docs = state.categories.flatMap((category) =>
    category.items.map((doc) => ({ ...doc, category: category.title }))
  )
  renderTree()
  els.docCount.textContent = state.docs.length
}

function redirectToLocalPreviewEditMode() {
  const hash = location.hash || ''
  const target = `${new URL('../feishu-docs-preview.html?edit=1', location.href).toString()}${hash}`
  location.replace(target)
}

function loadDraftData() {
  try {
    const raw = localStorage.getItem('feishu-inline-docs-draft')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    migrateLegacyEmotionDirectoryLinks(parsed)
    return parsed
  } catch {
    return state.draftSnapshot ? JSON.parse(JSON.stringify(state.draftSnapshot)) : null
  }
}

function migrateLegacyEmotionDirectoryLinks(data) {
  if (!data || typeof data !== 'object') return data

  const targetHref = '#/文档目录-晨熙研习社-情感目录'
  const courseNotesTargetHref = '#/文档目录-将这个课程内容写成一本教材白皮书'
  const freeMaterialsTargetHref = '#/文档目录-免费领取情感资料'
  const loveBasicsTargetHref = '#/文档目录-情感恋爱基础知识'
  const wasteTestTargetHref = '#/文档目录-废物测试-核心要点'
  const r8TargetHref = '#/文档目录-极致把妹-r8模型'
  const legacyHrefs = new Set([
    'https://docs.qq.com/doc/DTW1Fc2NycFFWTkVM',
    'https://gxiyndwppt6.feishu.cn/docx/DpXqdtFohoQ8JZxAjG6cI2NEnue',
  ])
  const legacyCourseNotesHrefs = new Set([
    'https://my.feishu.cn/wiki/QWruwBcogiGvnWkGlj1cywNPnEh',
  ])
  const legacyFreeMaterialsHrefs = new Set([
    'https://my.feishu.cn/wiki/Wl0wwBJkoiDgLOkPJ3Lc4PMrnMh',
    'https://my.feishu.cn/wiki/Wl0wwBJkoiDgLOkPJ3Lc4PMrnMh?from=from_copylink',
  ])
  const legacyLoveBasicsHrefs = new Set([
    'https://gxiyndwppt6.feishu.cn/docx/VuAPdA2boonK0HxDOU5cHRRInUe',
    'https://gxiyndwppt6.feishu.cn/docx/VuAPdA2boonK0HxDOU5cHRRInUe?from=from_copylink',
  ])
  const legacyWasteTestHrefs = new Set([
    'https://my.feishu.cn/wiki/D1M8wASJtiA9jqkB7LGcyt2WnYb',
    'https://my.feishu.cn/wiki/D1M8wASJtiA9jqkB7LGcyt2WnYb?from=from_copylink',
  ])
  const legacyR8Hrefs = new Set([
    'https://my.feishu.cn/wiki/NGgJwbbzQiU7BokQxk1cUjPNnWc',
    'https://my.feishu.cn/wiki/NGgJwbbzQiU7BokQxk1cUjPNnWc?from=from_copylink',
  ])

  if (data.navLinks && typeof data.navLinks === 'object') {
    if (data.navLinks.emotionDirectory && legacyHrefs.has(data.navLinks.emotionDirectory)) {
      data.navLinks.emotionDirectory = targetHref
    }
    if (data.navLinks.courseNotes && legacyCourseNotesHrefs.has(data.navLinks.courseNotes)) {
      data.navLinks.courseNotes = courseNotesTargetHref
    }
    if (data.navLinks.freeMaterials && legacyFreeMaterialsHrefs.has(data.navLinks.freeMaterials)) {
      data.navLinks.freeMaterials = freeMaterialsTargetHref
    }
    if (data.navLinks.loveBasics && legacyLoveBasicsHrefs.has(data.navLinks.loveBasics)) {
      data.navLinks.loveBasics = loveBasicsTargetHref
    }
  }

  const replaceLegacyText = (value) => {
    if (typeof value !== 'string') return value
    let next = value
    legacyHrefs.forEach((href) => {
      next = next.split(href).join(targetHref)
    })
    legacyCourseNotesHrefs.forEach((href) => {
      next = next.split(href).join(courseNotesTargetHref)
    })
    legacyFreeMaterialsHrefs.forEach((href) => {
      next = next.split(href).join(freeMaterialsTargetHref)
    })
    legacyLoveBasicsHrefs.forEach((href) => {
      next = next.split(href).join(loveBasicsTargetHref)
    })
    legacyWasteTestHrefs.forEach((href) => {
      next = next.split(href).join(wasteTestTargetHref)
    })
    legacyR8Hrefs.forEach((href) => {
      next = next.split(href).join(r8TargetHref)
    })
    return next
  }

  const categories = Array.isArray(data.categories) ? data.categories : []
  categories.forEach((category) => {
    const items = Array.isArray(category?.items) ? category.items : []
    items.forEach((doc) => {
      if (Array.isArray(doc?.content)) {
        doc.content.forEach((block) => {
          if (typeof block?.text === 'string') {
            block.text = replaceLegacyText(block.text)
          }
          if (typeof block?.html === 'string') {
            block.html = replaceLegacyText(block.html)
          }
        })
      }
      if (doc?.meta && typeof doc.meta.inlineHtmlOverride === 'string') {
        doc.meta.inlineHtmlOverride = replaceLegacyText(doc.meta.inlineHtmlOverride)
      }
      if (doc?.link && legacyHrefs.has(doc.link)) {
        doc.link = targetHref
      }
      if (doc?.link && legacyFreeMaterialsHrefs.has(doc.link)) {
        doc.link = freeMaterialsTargetHref
      }
      if (doc?.href && legacyFreeMaterialsHrefs.has(doc.href)) {
        doc.href = freeMaterialsTargetHref
      }
      if (doc?.href && legacyLoveBasicsHrefs.has(doc.href)) {
        doc.href = loveBasicsTargetHref
      }
    })
  })

  return data
}

async function loadCmsConfig() {
  if (window.__PREVIEW_MODE__) {
    return window.__CMS_CONFIG__ || null
  }
  try {
    const res = await fetch('./data/cms.config.json')
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

async function loginRemoteAdmin(password) {
  if (!canUseRemoteSave()) return
  try {
    const res = await fetch('./api/admin/login', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({ password }),
    })
    if (!res.ok) return
    const data = await res.json()
    if (!data?.ok || !data.token) return
    state.adminToken = data.token
    try {
      localStorage.setItem(ADMIN_REMOTE_TOKEN_KEY, data.token)
    } catch {
      // ignore
    }
  } catch {
    // keep local-only edit mode fallback
  }
}

function getRemoteAdminToken() {
  if (state.adminToken) return state.adminToken
  try {
    state.adminToken = localStorage.getItem(ADMIN_REMOTE_TOKEN_KEY) || ''
  } catch {
    state.adminToken = ''
  }
  return state.adminToken
}

async function loadSupabaseDocs(config) {
  const projectUrl = String(config.projectUrl).replace(/\/$/, '')
  const headers = {
    apikey: config.anonKey,
    Authorization: `Bearer ${config.anonKey}`,
  }

  const [pagesRes, blocksRes] = await Promise.all([
    fetch(`${projectUrl}/rest/v1/pages?select=id,slug,title,category,status,updated_at,source_url,tags,meta&status=eq.published&order=updated_at.desc`, {
      headers,
    }),
    fetch(`${projectUrl}/rest/v1/page_blocks?select=id,page_id,sort_order,type,payload&order=sort_order.asc`, {
      headers,
    }),
  ])

  if (!pagesRes.ok || !blocksRes.ok) {
    throw new Error(`Supabase request failed: ${pagesRes.status}/${blocksRes.status}`)
  }

  const pages = await pagesRes.json()
  const blocks = await blocksRes.json()
  const navLinks = await loadSupabaseNavLinks(projectUrl, headers)
  const blockMap = new Map()

  blocks.forEach((block) => {
    if (!blockMap.has(block.page_id)) blockMap.set(block.page_id, [])
    blockMap.get(block.page_id).push(block)
  })

  const categoriesMap = new Map()

  pages.forEach((page) => {
    const content = (blockMap.get(page.id) || []).map(mapSupabaseBlockToLocalBlock).filter(Boolean)
    const category = page.category || '文档目录'
    if (!categoriesMap.has(category)) categoriesMap.set(category, [])
    categoriesMap.get(category).push({
      id: `文档目录-${page.slug}`,
      type: 'page',
      title: page.title,
      updatedAt: formatDate(page.updated_at),
      tags: Array.isArray(page.tags) ? page.tags : [category],
      sourceUrl: page.source_url || '',
      slug: page.slug || '',
      order: Number(page.meta?.order || 0),
      visible: page.meta?.visible !== false,
      content,
      meta: page.meta || {},
    })
  })

  return {
    site: {
      title: config.publicSiteName || '客户文档中心',
      updatedAt: formatDate(new Date().toISOString()),
      source: 'Supabase CMS',
    },
    navLinks,
    categories: [...categoriesMap.entries()].map(([title, items]) => ({
      title,
      items,
    })),
  }
}

function mergeDocsData(localData, remoteData) {
  const remoteCategories = Array.isArray(remoteData.categories) ? remoteData.categories : []
  const remoteIds = new Set(
    remoteCategories.flatMap((category) => category.items.map((doc) => doc.id))
  )

  const mergedCategories = new Map()

  localData.categories.forEach((category) => {
    mergedCategories.set(category.title, {
      title: category.title,
      items: category.items.filter((doc) => !remoteIds.has(doc.id)),
    })
  })

  remoteCategories.forEach((category) => {
    const existing = mergedCategories.get(category.title)
    if (!existing) {
      mergedCategories.set(category.title, { title: category.title, items: [...category.items] })
      return
    }
    existing.items = [...category.items, ...existing.items]
  })

  return {
    site: remoteData.site || localData.site,
    navLinks: {
      ...(localData.navLinks || buildDefaultNavLinks()),
      ...(remoteData.navLinks || {}),
    },
    categories: normalizeCategories(
      [...mergedCategories.values()].filter((category) => category.items.length > 0)
    ),
  }
}

function normalizeCategories(categories = []) {
  return (Array.isArray(categories) ? categories : [])
    .map((category, categoryIndex) => {
      const title = String(category?.title || '文档目录').trim() || '文档目录'
      const items = (Array.isArray(category?.items) ? category.items : [])
        .map((doc, itemIndex) => normalizeDocItem(doc, title, categoryIndex, itemIndex))
        .filter((doc) => state.editMode || doc.visible !== false)
        .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'zh-CN'))

      return { title, items }
    })
    .filter((category) => category.items.length > 0)
    .sort((a, b) => getCategoryOrder(a) - getCategoryOrder(b))
}

function normalizeDocItem(doc = {}, categoryTitle = '文档目录', categoryIndex = 0, itemIndex = 0) {
  const fallbackId = `${categoryTitle}-${itemIndex + 1}`
  const id = String(doc.id || `文档目录-${doc.slug || fallbackId}`).trim()
  const title = String(doc.title || '未命名文档').trim() || '未命名文档'
  const type = doc.type === 'link' || doc.href ? 'link' : 'page'
  const order = Number.isFinite(Number(doc.order)) ? Number(doc.order) : (categoryIndex + 1) * 1000 + (itemIndex + 1) * 10
  const meta = { ...(doc.meta || {}) }

  // This page should always render the imported original content, not an old
  // generated专题页 override that may still exist in local draft data.
  if (title.includes('知识星球介绍')) {
    delete meta.inlineHtmlOverride
  }

  return {
    ...doc,
    id,
    title,
    type,
    slug: String(doc.slug || id.replace(/^文档目录-/, '')).trim(),
    order,
    visible: doc.visible !== false,
    href: type === 'link' ? String(doc.href || '').trim() : '',
    sourceUrl: String(doc.sourceUrl || '').trim(),
    updatedAt: doc.updatedAt || '',
    tags: Array.isArray(doc.tags) ? doc.tags.filter(Boolean) : [categoryTitle],
    content: Array.isArray(doc.content) ? doc.content : [],
    meta,
  }
}

function getCategoryOrder(category) {
  const firstItem = category?.items?.[0]
  return Number.isFinite(Number(firstItem?.order)) ? Number(firstItem.order) : Number.MAX_SAFE_INTEGER
}

async function loadSupabaseNavLinks(projectUrl, headers) {
  const primaryUrl = `${projectUrl}/rest/v1/nav_items?select=code,title,target_type,target_value,is_visible&is_visible=eq.true&order=sort_order.asc`
  const fallbackUrl = `${projectUrl}/rest/v1/nav_items?select=title,target_type,target_value,is_visible&is_visible=eq.true&order=sort_order.asc`

  try {
    let res = await fetch(primaryUrl, { headers })
    let items = []

    if (!res.ok) {
      res = await fetch(fallbackUrl, { headers })
    }

    if (!res.ok) {
      console.warn('Supabase nav_items load skipped.', res.status)
      return null
    }

    items = await res.json()
    if (!Array.isArray(items) || items.length === 0) return null

    return items.reduce((map, item) => {
      const code = item.code || deriveNavCodeFromTitle(item.title)
      const href = mapNavItemToHref(item)
      if (code && href) map[code] = href
      return map
    }, {})
  } catch (error) {
    console.warn('Supabase nav_items load failed.', error)
    return null
  }
}

function mapNavItemToHref(item = {}) {
  if (item.target_type === 'page') {
    return normalizePageTargetValue(item.target_value)
  }
  return String(item.target_value || '').trim()
}

function normalizePageTargetValue(value = '') {
  const target = String(value).trim()
  if (!target) return '#'
  if (target.startsWith('#/')) return target
  if (target.startsWith('http://') || target.startsWith('https://')) return target
  if (target.startsWith('文档目录-')) return `#/${target}`
  return `#/文档目录-${target}`
}

function deriveNavCodeFromTitle(value = '') {
  const title = String(value).replace(/\s+/g, '')
  const patterns = [
    ['knowledgeStarIntro', ['知识星球介绍']],
    ['maleDirectory', ['男性情感会员总目录', '男性情感会员目录']],
    ['femaleDirectory', ['女性情感会员目录']],
    ['colaDirectory', ['两性可乐会员目录']],
    ['booksDirectory', ['情感恋爱书籍目录']],
    ['freeMaterials', ['免费领取情感资料']],
    ['loveBasics', ['情感恋爱基础知识']],
    ['mindMap', ['基础课程笔记思维导图']],
    ['emotionDirectory', ['晨熙研习社-情感目录', '情感目录']],
    ['courseNotes', ['教材白皮书']],
    ['oldDirectory', ['旧版']],
    ['vpn', ['永久免费VPN', '社群会员免费']],
  ]

  const matched = patterns.find(([, keywords]) => keywords.some((keyword) => title.includes(keyword)))
  return matched?.[0] || ''
}

function buildDefaultNavLinks() {
  return { ...defaultDirectoryLinks }
}

function cloneSnapshot(snapshot) {
  return snapshot ? JSON.parse(JSON.stringify(snapshot)) : null
}

function resetHistoryStacks() {
  state.undoStack = []
  state.redoStack = []
  updateHistoryButtons()
}

function updateHistoryButtons() {
  if (els.undoButton) {
    els.undoButton.disabled = !state.undoStack.length
  }
  if (els.redoButton) {
    els.redoButton.disabled = !state.redoStack.length
  }
}

function pushUndoSnapshot(snapshot) {
  if (!snapshot) return
  state.undoStack.push(cloneSnapshot(snapshot))
  if (state.undoStack.length > 60) {
    state.undoStack.shift()
  }
  state.redoStack = []
  updateHistoryButtons()
}

function hydrateFromSnapshot(snapshot) {
  if (!snapshot) return
  state.sourceData = cloneSnapshot(snapshot)
  state.site = snapshot.site || state.site
  state.navLinks = snapshot.navLinks || state.navLinks || buildDefaultNavLinks()
  state.categories = normalizeCategories(snapshot.categories || [])
  state.docs = state.categories.flatMap((category) =>
    category.items.map((doc) => ({ ...doc, category: category.title }))
  )
  renderTree()
  els.docCount.textContent = state.docs.length
  const nextId = state.activeId && state.docs.find((doc) => doc.id === state.activeId) ? state.activeId : getDefaultDocId()
  if (nextId) {
    openDoc(nextId)
  } else {
    els.docView.classList.add('hidden')
    els.homeView.classList.remove('hidden')
  }
}

function applyHistorySnapshot(snapshot, message) {
  if (!snapshot) return
  state.isApplyingHistory = true
  hydrateFromSnapshot(snapshot)
  state.dirty = true
  saveDraftData(false)
  state.isApplyingHistory = false
  els.editStatus.textContent = message
  updateHistoryButtons()
}

function undoLastChange() {
  if (!state.undoStack.length) {
    els.editStatus.textContent = '当前没有可以撤销的修改。'
    return
  }
  const previous = state.undoStack.pop()
  if (state.sourceData) {
    state.redoStack.push(cloneSnapshot(state.sourceData))
  }
  applyHistorySnapshot(previous, '已撤销上一步修改。记得点击“保存更新”同步到客户页面。')
}

function redoLastChange() {
  if (!state.redoStack.length) {
    els.editStatus.textContent = '当前没有可以重做的修改。'
    return
  }
  const next = state.redoStack.pop()
  if (state.sourceData) {
    state.undoStack.push(cloneSnapshot(state.sourceData))
  }
  applyHistorySnapshot(next, '已重做上一步修改。记得点击“保存更新”同步到客户页面。')
}

function getNavHref(code) {
  return state.navLinks?.[code] || defaultDirectoryLinks[code] || '#'
}

function renderLinkAttrs(href) {
  return isExternalHref(href) ? ' target="_blank" rel="noreferrer"' : ''
}

function isExternalHref(href = '') {
  return /^(https?:)?\/\//i.test(String(href).trim())
}

function isInternalDocHref(href = '') {
  return String(href).trim().startsWith('#/')
}

function buildSmartLinkHtml(href, text, className = '') {
  const safeHref = safeUrl(href)
  const classAttr = className ? ` class="${className}"` : ''
  const attrs = isExternalHref(href) ? ' target="_blank" rel="noreferrer"' : ''
  const onclickAttr = isInternalDocHref(href)
    ? ` onclick="return window.__openLocalDoc('${escapeHtml(decodeInternalDocHref(href))}')"`
    : ''
  return `<a${classAttr} href="${safeHref}"${attrs}${onclickAttr}>${escapeHtml(text)}</a>`
}

function mapSupabaseBlockToLocalBlock(block) {
  const payload = block.payload || {}

  if (block.type === 'h2' || block.type === 'h3' || block.type === 'h4') {
    return { type: block.type, text: payload.text || '', html: payload.html || '' }
  }
  if (block.type === 'p' || block.type === 'blockquote' || block.type === 'html') {
    return { type: block.type, text: payload.text || '', html: payload.html || '' }
  }
  if (block.type === 'ul' || block.type === 'ol') {
    return { type: block.type, items: Array.isArray(payload.items) ? payload.items : [] }
  }
  if (block.type === 'image') {
    return { type: 'image', src: payload.src || '', alt: payload.alt || '', caption: payload.caption || '' }
  }
  if (block.type === 'file') {
    return { type: 'file', href: payload.href || '', text: payload.text || '查看文件' }
  }
  if (block.type === 'table') {
    return { type: 'table', headers: payload.headers || [], rows: payload.rows || [] }
  }
  if (block.type === 'hr') {
    return { type: 'hr' }
  }
  return null
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value || '').slice(0, 10)
  return date.toISOString().slice(0, 10)
}

function bindEvents() {
  els.adminLink?.addEventListener('click', async (event) => {
    event.preventDefault()
    const authenticated = await isAdminAuthenticated()
    if (!authenticated) {
      const granted = await requestAdminAccess()
      if (!granted) return
    }
    if (state.editMode) return
    enterInlineEditMode()
  })

  els.adminLogoutLink?.addEventListener('click', (event) => {
    event.preventDefault()
    setAdminAuthenticatedAndRefresh(false)
    if (state.editMode) {
      exitInlineEditMode()
    }
    els.editStatus.textContent = '已退出管理员身份。客户侧无法进入编辑模式。'
  })

  els.searchInput.addEventListener('input', (event) => {
    const query = event.target.value.trim()
    if (!query) {
      els.searchResults.classList.add('hidden')
      if (state.activeId) {
        els.docView.classList.remove('hidden')
      }
      return
    }
    renderSearch(query)
  })

  els.startReading.addEventListener('click', () => openDoc(getDefaultDocId()))
  els.menuButton.addEventListener('click', () => els.sidebar.classList.toggle('open'))
  els.editModeToggle?.addEventListener('click', toggleEditMode)
  els.undoButton?.addEventListener('click', undoLastChange)
  els.redoButton?.addEventListener('click', redoLastChange)
  els.addDocButton?.addEventListener('click', createNewDoc)
  els.addLinkDocButton?.addEventListener('click', createNewLinkDoc)
  els.addChildDocButton?.addEventListener('click', createChildDoc)
  els.moveDocUpButton?.addEventListener('click', () => moveActiveDoc(-1))
  els.moveDocDownButton?.addEventListener('click', () => moveActiveDoc(1))
  els.saveDraftButton?.addEventListener('click', saveDocumentChanges)
  els.versionHistoryButton?.addEventListener('click', openVersionHistory)
  els.restoreDraftButton?.addEventListener('click', restoreDraftData)
  els.clearDraftButton?.addEventListener('click', clearDraftData)
  els.exportJsonButton?.addEventListener('click', exportDocsJson)
  els.inlineAssetCancel?.addEventListener('click', closeInlineAssetEditor)
  document.addEventListener('click', handleInternalDocLinkClick)
  window.__openLocalDoc = (docId) => {
    if (!docId) return false
    openDoc(String(docId))
    return false
  }
  els.inlineAssetDismiss?.addEventListener('click', closeInlineAssetEditor)
  els.adminAuthModal?.addEventListener('click', (event) => {
    if (event.target === els.adminAuthModal) {
      els.adminAuthCancel?.click()
    }
  })
  els.versionModal?.addEventListener('click', (event) => {
    if (event.target === els.versionModal) {
      closeVersionHistory()
    }
  })
  els.versionModalClose?.addEventListener('click', closeVersionHistory)
  els.editorDrawerClose?.addEventListener('click', closeEditorDrawer)
  els.editorSaveDocMeta?.addEventListener('click', saveDocMetaFromDrawer)
  els.editorApplyBlock?.addEventListener('click', applyBlockFromDrawer)
  els.editorAddBlock?.addEventListener('click', addBlockFromDrawer)
  els.editorMoveBlockUp?.addEventListener('click', () => moveActiveBlock(-1))
  els.editorMoveBlockDown?.addEventListener('click', () => moveActiveBlock(1))
  els.editorDeleteBlock?.addEventListener('click', deleteActiveBlock)
  els.editorUploadButton?.addEventListener('click', uploadEditorAsset)
  els.editorApplyLink?.addEventListener('click', applyLinkFromDrawer)
  els.editorInsertLink?.addEventListener('click', insertLinkIntoDoc)
  els.editorDeleteDoc?.addEventListener('click', deleteActiveDoc)
  els.editorBlockType?.addEventListener('change', () => {
    const doc = getActiveDoc()
    const block = doc?.content?.[state.activeBlockIndex] || null
    updateBlockEditorFields(block)
  })
  els.editorDocType?.addEventListener('change', () => {
    const isLink = els.editorDocType.value === 'link'
    els.editorDocHrefField?.classList.toggle('hidden', !isLink)
  })

  document.addEventListener('keydown', (event) => {
    if (!state.editMode) return
    const editingInline = state.activeEditingNode?.dataset?.inlineEditing === 'true'
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault()
      saveDocumentChanges()
      return
    }
    if (editingInline) return
    if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
      event.preventDefault()
      undoLastChange()
      return
    }
    if (((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === 'z') || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y')) {
      event.preventDefault()
      redoLastChange()
    }
  })

  window.addEventListener('hashchange', () => {
    openDoc(getHashId() || getDefaultDocId())
  })
}

function getDefaultDocId() {
  return state.docs.find((doc) => doc.title.includes('晨熙研习社简介'))?.id || state.docs[0]?.id
}

function renderTree() {
  if (!state.categories.length) {
    els.docTree.innerHTML = `<div class="tree-empty">当前还没有可显示的文档目录。</div>`
    return
  }

  els.docTree.innerHTML = state.categories
    .map(
      (category) => `
        <section class="tree-section">
          <div class="tree-section-title">${escapeHtml(category.title)}</div>
          ${renderTreeItems(category.items)}
        </section>
      `
    )
    .join('')

  els.docTree.querySelectorAll('[data-doc-id]').forEach((button) => {
    button.addEventListener('click', () => openDoc(button.dataset.docId))
    button.addEventListener('dblclick', (event) => {
      if (!state.editMode) return
      event.preventDefault()
      const doc = state.docs.find((item) => item.id === button.dataset.docId)
      if (!doc) return
      startTreeTitleInlineEdit(doc, button.querySelector('.tree-item-label'))
    })
  })

  els.docTree.querySelectorAll('[data-move-doc]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      moveDocById(button.dataset.moveDoc, Number(button.dataset.direction || 0))
    })
  })

  els.docTree.querySelectorAll('[data-tree-add-child]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      createChildDocFromTree(button.dataset.treeAddChild)
    })
  })

  els.docTree.querySelectorAll('[data-tree-delete-doc]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      deleteDocById(button.dataset.treeDeleteDoc)
    })
  })

  bindTreeDragSorting()
}

function renderTreeItems(items, parentId = '', depth = 0) {
  const currentLevel = items.filter((doc) => String(doc.meta?.parentId || '') === String(parentId || ''))
  return currentLevel
    .map((doc) => {
      const childHtml = renderTreeItems(items, doc.id, depth + 1)
      return `
        <div class="tree-node depth-${depth}" data-tree-node-id="${escapeHtml(doc.id)}" data-tree-parent-id="${escapeHtml(String(parentId || ''))}" data-tree-depth="${depth}">
          <div class="tree-item-row">
            <button class="tree-item${depth > 0 ? ' tree-item-child' : ''}" data-doc-id="${escapeHtml(doc.id)}" type="button" style="padding-left:${12 + depth * 18}px" ${state.editMode ? 'draggable="true"' : ''}>
              <span class="doc-dot"></span>
              <span class="tree-item-label">${escapeHtml(doc.title)}${state.editMode && doc.visible === false ? '（已隐藏）' : ''}</span>
            </button>
            ${
              state.editMode
                ? `
                  <div class="tree-sort-actions">
                    <button class="tree-sort-button" data-tree-add-child="${escapeHtml(doc.id)}" type="button">＋</button>
                    <button class="tree-sort-button" data-move-doc="${escapeHtml(doc.id)}" data-direction="-1" type="button">↑</button>
                    <button class="tree-sort-button" data-move-doc="${escapeHtml(doc.id)}" data-direction="1" type="button">↓</button>
                    <button class="tree-sort-button danger" data-tree-delete-doc="${escapeHtml(doc.id)}" type="button">×</button>
                  </div>
                `
                : ''
            }
          </div>
          ${childHtml ? `<div class="tree-children">${childHtml}</div>` : ''}
        </div>
      `
    })
    .join('')
}

function bindTreeDragSorting() {
  if (!state.editMode) return

  els.docTree.querySelectorAll('.tree-item[draggable="true"]').forEach((item) => {
    item.addEventListener('dragstart', (event) => {
      const node = item.closest('[data-tree-node-id]')
      const docId = item.dataset.docId || ''
      if (!node || !docId) return
      item.classList.add('tree-item-dragging')
      event.dataTransfer?.setData('text/plain', docId)
      event.dataTransfer?.setData('application/x-doc-parent', node.getAttribute('data-tree-parent-id') || '')
      event.dataTransfer?.setData('application/x-doc-depth', node.getAttribute('data-tree-depth') || '0')
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move'
      }
    })

    item.addEventListener('dragend', () => {
      item.classList.remove('tree-item-dragging')
      els.docTree.querySelectorAll('.tree-node-drop-target').forEach((node) => node.classList.remove('tree-node-drop-target'))
    })
  })

  els.docTree.querySelectorAll('[data-tree-node-id]').forEach((node) => {
    node.addEventListener('dragover', (event) => {
      const sourceParentId = event.dataTransfer?.getData('application/x-doc-parent') ?? ''
      const targetParentId = node.getAttribute('data-tree-parent-id') || ''
      if (sourceParentId !== targetParentId) return
      event.preventDefault()
      node.classList.add('tree-node-drop-target')
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'move'
      }
    })

    node.addEventListener('dragleave', () => {
      node.classList.remove('tree-node-drop-target')
    })

    node.addEventListener('drop', (event) => {
      event.preventDefault()
      node.classList.remove('tree-node-drop-target')
      const sourceId = event.dataTransfer?.getData('text/plain') || ''
      const targetId = node.getAttribute('data-tree-node-id') || ''
      const sourceParentId = event.dataTransfer?.getData('application/x-doc-parent') ?? ''
      const targetParentId = node.getAttribute('data-tree-parent-id') || ''
      if (!sourceId || !targetId || sourceId === targetId || sourceParentId !== targetParentId) return
      reorderDocsWithinSameParent(sourceId, targetId)
    })
  })
}

function openDoc(id) {
  removeInlineNodeToolbar()
  removeInlineTextToolbar()
  removeInlineContextMenu()
  state.activeEditNodeId = ''
  const doc = state.docs.find((item) => item.id === id) || state.docs[0]
  if (!doc) return

  if (doc.type === 'link') {
    if (state.editMode) {
      state.activeId = doc.id
      location.hash = `/${id}`
      els.homeView.classList.add('hidden')
      els.searchResults.classList.add('hidden')
      els.docView.classList.remove('hidden')
      els.sidebar.classList.remove('open')
      els.searchInput.value = ''
      els.docMeta.textContent = buildDocMeta(doc)
      els.docTitle.textContent = doc.title
      els.docTags.innerHTML = doc.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')
      els.docContent.innerHTML = `
        ${renderDocEditActions(doc)}
        <div class="source-link">${buildSmartLinkHtml(doc.href || doc.sourceUrl || '#', '打开当前链接')}</div>
        <p>当前为链接型文档。管理员可双击标题，或直接编辑该链接文档的跳转地址。</p>
      `
      els.outline.innerHTML = `<div class="outline-title">本页目录</div><div class="outline-empty">链接型文档没有正文目录。</div>`
      bindInlineEditors(doc)
      document.querySelectorAll('.tree-item').forEach((item) => {
        item.classList.toggle('active', item.dataset.docId === id)
      })
      return
    }

    const href = String(doc.href || doc.sourceUrl || '').trim()
    if (href.startsWith('#/')) {
      location.hash = href.slice(1)
    } else if (href) {
      window.open(href, isExternalHref(href) ? '_blank' : '_self', isExternalHref(href) ? 'noopener,noreferrer' : undefined)
    }
    return
  }

  state.activeId = doc.id
  location.hash = `/${id}`
  els.homeView.classList.add('hidden')
  els.searchResults.classList.add('hidden')
  els.docView.classList.remove('hidden')
  els.sidebar.classList.remove('open')
  els.searchInput.value = ''

  els.docMeta.textContent = buildDocMeta(doc)
  els.docTitle.textContent = doc.title
  els.docTags.innerHTML = doc.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')
  els.docContent.innerHTML = `${renderDocEditActions(doc)}${renderSourceLink(doc)}<div class="doc-body" id="docBody">${renderDocBody(doc)}</div>${renderChildDocManager(doc)}`
  renderOutlineForDoc(doc)
  bindInlineEditors(doc)
  restorePendingFocusTarget(doc)
  if (state.creationMode) {
    populateEditorDrawer(doc)
  }

  document.querySelectorAll('.tree-item').forEach((item) => {
    item.classList.toggle('active', item.dataset.docId === id)
  })
}

function renderDocEditActions(doc) {
  if (!state.editMode) return ''
  if (doc.type === 'link') {
    return `
      <div class="doc-edit-banner link-doc-banner">
        <div class="doc-edit-banner-copy">
          <strong>后台编辑模式</strong>
          <span>双击标题可修改；点击链接可编辑跳转地址，也可以给当前文档直接新增子文档。</span>
        </div>
        <div class="doc-edit-banner-actions">
          <button class="doc-edit-button" data-edit-title="1" type="button">编辑标题</button>
          <button class="doc-edit-button" data-edit-link="1" type="button">编辑链接</button>
          <button class="doc-edit-button" data-add-child-doc="1" type="button">新增子文档</button>
          <button class="doc-edit-button danger" data-delete-doc="1" type="button">删除文档</button>
        </div>
      </div>
    `
  }
  return `
    <div class="doc-edit-banner" id="docInlineHelper">
      <div class="doc-edit-banner-copy">
        <strong>后台编辑模式</strong>
        <span id="docInlineHelperText">双击标题、正文、图片、链接即可直接编辑；单击某个段落后会出现该段的新增和删除操作。</span>
      </div>
      <div class="doc-edit-banner-actions">
        <button class="doc-edit-button" data-quick-add-child="1" type="button">在当前文档下新增子文档</button>
        <button class="doc-edit-button" data-add-paragraph="1" type="button">新增段落</button>
        <button class="doc-edit-button" data-add-heading="1" type="button">新增标题</button>
        <button class="doc-edit-button" data-add-child-doc="1" type="button">新增子文档</button>
        <button class="doc-edit-button" data-edit-link="1" type="button">编辑链接</button>
        <button class="doc-edit-button danger" data-delete-doc="1" type="button">删除文档</button>
      </div>
    </div>
  `
}

function renderDocBody(doc) {
  if (doc.title.includes('晨熙研习社简介')) {
    return renderCourseDirectory()
  }
  if (doc.title.includes('两性可乐会员目录')) {
    return renderColaMemberDirectory(doc)
  }
  if (doc.title.includes('女性情感会员目录')) {
    return renderFemaleMemberDirectory(doc)
  }
  if (doc.title.includes('情感恋爱书籍目录')) {
    return renderBooksDirectory(doc)
  }
  if (doc.title.includes('基础课程笔记思维导图')) {
    return renderMindMapPage(doc)
  }
  if (doc.title.includes('免费领取情感资料')) {
    return renderFreeMaterialsPage()
  }
  if (doc.title.includes('晨熙研习社-情感目录')) {
    return renderEmotionDirectory(doc)
  }
  if (doc.title.includes('加入研习社永久会员VIP')) {
    return renderVipMembershipPage(doc)
  }
  if (doc.title.includes('知识星球介绍')) {
    return renderKnowledgeStarIntro(doc)
  }
  if (doc.meta?.inlineHtmlOverride) {
    return sanitizeEditorArtifacts(doc.meta.inlineHtmlOverride)
  }
  return renderContent(doc.content)
}

function renderChildDocManager(doc) {
  if (!state.editMode || !doc) return ''
  const childDocs = state.docs
    .filter((item) => String(item.meta?.parentId || '') === String(doc.id))
    .sort((a, b) => a.order - b.order)

  return `
    <section class="child-doc-manager" data-child-doc-manager="${escapeHtml(doc.id)}">
      <div class="child-doc-manager-head">
        <div>
          <strong>当前文档的子文档</strong>
          <span>可直接打开、上移、下移，或继续新增。</span>
        </div>
        <button class="doc-edit-button" data-quick-add-child="1" type="button">新增子文档</button>
      </div>
      <div class="child-doc-manager-list">
        ${
          childDocs.length
            ? childDocs
                .map(
                  (child) => `
                    <div class="child-doc-card" data-child-doc-id="${escapeHtml(child.id)}">
                      <button class="child-doc-open" data-open-child-doc="${escapeHtml(child.id)}" type="button">${escapeHtml(child.title)}</button>
                      <div class="child-doc-actions">
                        <button class="child-doc-action" data-move-doc="${escapeHtml(child.id)}" data-direction="-1" type="button">↑</button>
                        <button class="child-doc-action" data-move-doc="${escapeHtml(child.id)}" data-direction="1" type="button">↓</button>
                        <button class="child-doc-action danger" data-tree-delete-doc="${escapeHtml(child.id)}" type="button">删</button>
                      </div>
                    </div>
                  `
                )
                .join('')
            : '<div class="child-doc-empty">当前还没有子文档，可直接新增。</div>'
        }
      </div>
    </section>
  `
}

function shouldUseGeneratedHtml(doc) {
  if (!doc) return false
  return (
    doc.title.includes('晨熙研习社简介') ||
    doc.title.includes('两性可乐会员目录') ||
    doc.title.includes('女性情感会员目录') ||
    doc.title.includes('情感恋爱书籍目录') ||
    doc.title.includes('免费领取情感资料') ||
    doc.title.includes('晨熙研习社-情感目录') ||
    doc.title.includes('知识星球介绍')
  )
}

function renderOutlineForDoc(doc) {
  if (doc.meta?.inlineHtmlOverride) {
    const template = document.createElement('template')
    template.innerHTML = doc.meta.inlineHtmlOverride
    const headings = [...template.content.querySelectorAll('h2, h3, h4')].map((node, index) => ({
      type: node.tagName.toLowerCase(),
      text: node.textContent.trim(),
      slug: node.id || toSlug(node.textContent.trim(), index),
    }))

    if (headings.length === 0) {
      els.outline.innerHTML = `<div class="outline-title">本页目录</div><div class="outline-empty">当前页面没有可提取的小节标题。</div>`
      return
    }

    const body = els.docContent.querySelector('#docBody')
    body?.querySelectorAll('h2, h3, h4').forEach((node, index) => {
      if (!node.id) {
        node.id = headings[index]?.slug || toSlug(node.textContent.trim(), index)
      }
    })

    els.outline.innerHTML = `
      <div class="outline-title">本页目录</div>
      ${headings.map((heading) => `<a href="#${heading.slug}">${escapeHtml(heading.text)}</a>`).join('')}
    `
    return
  }

  renderOutline(doc.content)
}

function renderCourseDirectory() {
  const knowledgeStarIntroHref = getNavHref('knowledgeStarIntro')
  const maleDirectoryHref = getNavHref('maleDirectory')
  const femaleDirectoryHref = getNavHref('femaleDirectory')
  const colaDirectoryHref = getNavHref('colaDirectory')
  const booksDirectoryHref = getNavHref('booksDirectory')
  const freeMaterialsHref = getNavHref('freeMaterials')
  const loveBasicsHref = getNavHref('loveBasics')
  const mindMapHref = getNavHref('mindMap')
  const emotionDirectoryHref = getNavHref('emotionDirectory')
  const courseNotesHref = getNavHref('courseNotes')
  const oldDirectoryHref = 'https://docs.qq.com/doc/DTW1Fc2NycFFWTkVM'
  const vpnHref = getNavHref('vpn')

  return editableHtmlDoc(`
    <div class="course-directory">
      <div class="social-row">
        <span>🖊️B站:<a href="#">傻宝熙</a></span>
        <span>🌲公众号:<a href="#">傻宝熙</a></span>
        <span>🎶 抖音:<a href="#">傻宝熙</a></span>
        <span>📲 微信：<strong>hlwcy608</strong></span>
      </div>

      <a class="feature-card intro-card course-home-top-intro" href="${knowledgeStarIntroHref}"${renderLinkAttrs(knowledgeStarIntroHref)}>
        <span>🤓 简介：</span>
        <strong>😍 晨熙情感研习社·知识星球介绍</strong>
      </a>

      <div class="summary-copy">
        <p>研习社会员：内部实战交流社群 ==&gt; <strong>[撩妹+撩汉+杏爱+自我提升+情感恋爱书籍]</strong></p>
        <p><strong>--&gt;永久免费更新！！！</strong> <span>--&gt;涵盖全网内容！</span></p>
        <p class="summary-copy-emphasis"><strong>--&gt;导师指导学习+后期问题解答一起！！</strong></p>
      </div>

      <hr />

      <section class="course-grid course-home-grid">
        <div class="course-card purple-card course-home-main-card">
          <h2>💘 📖<mark>全网情感课程实时目录：</mark></h2>
          <a href="${maleDirectoryHref}"${renderLinkAttrs(maleDirectoryHref)}>🕵️男性情感会员总目录(往下翻)</a>
          <a href="${femaleDirectoryHref}"${renderLinkAttrs(femaleDirectoryHref)}>🚺女性情感会员目录(往下翻)</a>
          <a href="${colaDirectoryHref}"${renderLinkAttrs(colaDirectoryHref)}>💑两性可乐会员目录(往下翻)</a>
          <a href="${booksDirectoryHref}"${renderLinkAttrs(booksDirectoryHref)}>📕情感恋爱书籍目录</a>
        </div>

        <div class="side-stack course-home-right-stack">
          <a class="feature-card blue-card course-home-intro-card" href="${emotionDirectoryHref}"${renderLinkAttrs(emotionDirectoryHref)}>
            🏆 🕘 晨熙研习社-目录社群简介
          </a>

          <div class="course-card peach-card course-home-free-card">
            <a href="${freeMaterialsHref}"${renderLinkAttrs(freeMaterialsHref)}>❤️ 🦅 免费领取情感资料</a>
            <a href="${loveBasicsHref}"${renderLinkAttrs(loveBasicsHref)}>▣ 情感恋爱基础知识</a>
            <a href="${mindMapHref}"${renderLinkAttrs(mindMapHref)}>▣ 基础课程笔记思维导图</a>
          </div>
        </div>
      </section>

      <hr />

      <a class="feature-card yellow-card" href="${courseNotesHref}"${renderLinkAttrs(courseNotesHref)}>
        🏖️ ▣ 📒将这个课程内容写成一本教材白皮书。
      </a>

      <a class="feature-card green-card" href="${oldDirectoryHref}"${renderLinkAttrs(oldDirectoryHref)}>
        🤓 旧版-&gt;晨熙研习社-情感目录📚
      </a>

      <a class="feature-card yellow-card vpn-card" href="${vpnHref}"${renderLinkAttrs(vpnHref)}>
        🏖️ 🪜 <strong>永久免费VPN</strong>
        <span>非会员 <b>¥98</b> ----&gt;</span>
        <strong class="red">社群会员免费</strong>
      </a>
    </div>
  `)
}

function renderKnowledgeStarIntro() {
  const maleDirectoryHref = getNavHref('maleDirectory')
  const femaleDirectoryHref = getNavHref('femaleDirectory')
  const colaDirectoryHref = getNavHref('colaDirectory')
  const freeMaterialsHref = getNavHref('freeMaterials')
  const loveBasicsHref = getNavHref('loveBasics')
  const mindMapHref = getNavHref('mindMap')
  const emotionDirectoryHref = getNavHref('emotionDirectory')

  return editableHtmlDoc(`
    <div class="knowledge-star-page">
      <h1 class="ks-page-title">😍 晨熙情感研习社·知识星球介绍</h1>

      <div class="ks-meta-line">
        <span>👤 晨熙研习社</span>
        <span>昨天修改</span>
      </div>

      <div class="ks-topbar">
        <span>🖊️B站:<a href="#">傻宝熙</a></span>
        <span>🌲公众号:<a href="#">傻宝熙</a></span>
        <span>🎶 抖音:<a href="#">傻宝熙</a></span>
        <span>📲 微信：<strong>hlwcy608</strong></span>
      </div>

      <p>欢迎加入【晨熙研习社】，一个专注于情感成长的高质量学习圈子，已吸引超过 1400+ 位小伙伴加入。</p>
      <p>如果你正在寻找一套系统的成长路线、实战经验、导师答疑和高质量资源，这里就是你的最佳选择。</p>

      <div class="ks-member-copy">
        <p><strong>研习社会员：内部实战交流社群 ==&gt; [撩妹+撩汉+杏爱+自我提升+情感恋爱书籍]</strong></p>
        <p><strong>--&gt;永久免费更新！！！</strong></p>
        <p><strong>--&gt;导师指导学习+后期问题解答一起！！！</strong></p>
      </div>

      <hr />

      <section class="ks-section">
        <h2>📦 星球内容一览</h2>
        <div class="ks-overview-grid">
          <div class="ks-table-card">
            <table>
              <thead>
                <tr>
                  <th>模块</th>
                  <th>内容</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>晨熙简介</td><td>*晨熙是团队领导者，恋爱成长辅导</td></tr>
                <tr><td></td><td>*个人成长/聊天技巧/情感沟通/恋爱策略/长期关系</td></tr>
                <tr><td>研习社会员</td><td class="emphasis">-男神会员+PUA课程合集（价值398元）</td></tr>
                <tr><td></td><td class="emphasis">-女神必修情感提升课程合集（价值398元）</td></tr>
                <tr><td></td><td class="emphasis">-杏爱/两性可乐进阶课程合集（价值198元）</td></tr>
                <tr><td></td><td class="emphasis">-400+套学员课程/资料电子书/书籍（价值98元）</td></tr>
                <tr><td></td><td>*共 10T+ 精选资料，社群会员永久免费更新！</td></tr>
                <tr><td></td><td>*所有最新内容都可直接进群自助查看</td></tr>
                <tr><td>社群资源</td><td>专题直播交流群、组队实战、问题共研</td></tr>
                <tr><td>打卡挑战</td><td>15 天成长计划、超实习打卡</td></tr>
                <tr><td>嘉宾课程</td><td>导师直播教学，已完结多个系列内容</td></tr>
                <tr><td>成长底层</td><td>晨熙自己记录学习心得、真实分享</td></tr>
              </tbody>
            </table>
          </div>

          <div class="ks-link-stack">
            <div class="ks-link-card tone-pink">
              <div class="ks-link-card-title">🔥 实时课程详细目录：</div>
              <a href="${maleDirectoryHref}"${renderLinkAttrs(maleDirectoryHref)}>👑 男性情感会员总目录(往下翻)</a>
              <a href="${femaleDirectoryHref}"${renderLinkAttrs(femaleDirectoryHref)}>👸 女性情感会员目录(往下翻)</a>
              <a href="${colaDirectoryHref}"${renderLinkAttrs(colaDirectoryHref)}>🎭 两性可乐会员目录(往下翻)-已经连载</a>
            </div>

            <div class="ks-link-card tone-yellow">
              <a href="${freeMaterialsHref}"${renderLinkAttrs(freeMaterialsHref)}>❤️ 免费领取情感资料</a>
              <a href="${loveBasicsHref}"${renderLinkAttrs(loveBasicsHref)}>📘 情感恋爱基础知识</a>
              <a href="${mindMapHref}"${renderLinkAttrs(mindMapHref)}>🧠 基础课程笔记思维导图</a>
            </div>

            <div class="ks-link-card tone-blue">
              <div class="ks-link-card-title">🏆 内容知识目录：</div>
              <a href="${emotionDirectoryHref}"${renderLinkAttrs(emotionDirectoryHref)}>📘 晨熙研习社-情感目录</a>
            </div>
          </div>
        </div>
      </section>

      <div class="ks-banner tone-green">
        <p>🪴 研习社会员：内部实战交流社群 ==&gt; <strong>[撩妹+撩汉+杏爱+自我提升+情感恋爱书籍]</strong></p>
        <p><strong>--&gt;永久免费更新！！！</strong></p>
        <p><strong>--&gt;导师指导学习+后期问题解答一起！！！</strong></p>
      </div>

      <div class="ks-banner tone-rose">
        <p>💡 购买课程 请添加群主微信------&gt;早日才能实现情感自由，极速脱单</p>
        <p><strong>晨熙情感 2026 伴你同行，一路有您，专业一手情感资源更新。</strong></p>
      </div>

      <div class="ks-copy-block">
        <p><strong>晨熙情感：</strong></p>
        <p>一次加入会员，日后幸福。资源课程对接、实力派更新、售后保障，学习无忧。</p>
        <p>所有课程仅供自学、请勿传播。</p>
        <p>资源备份+后续更新+微信交流群+售后保障。</p>
      </div>

      <div class="ks-inline-tag">加入晨熙 VIP 情感课程会员：</div>

      <div class="ks-panels">
        <div class="ks-panel tone-amber">
          <p>🎞️ 包括目录里所有课程资源</p>
          <p>包括男杏情感会员+女杏撩汉会员+两杏×课全系列+所有情感书籍+内部交流群+永久免费更新！！！</p>
        </div>
      </div>

      <div class="ks-feature-grid">
        <div class="ks-panel tone-peach">
          <p>🎞️（并包括晨熙发布的所有课程、以及后续新课全部免费享受。总内存超过 18000G+所有情感类电子书+微信内部情感交流群+百度网盘永久会员资料群+永久免费更新）</p>
        </div>
        <div class="ks-panel tone-peach">
          <p>📚 所有资料全部永久共享、新课程发布自动更新网盘会员群，可网盘在线观看，无需保存以及担心网盘保存不下的问题，也可以转存您需要的任何课程或全部课程到您自己的网盘。</p>
        </div>
      </div>

      <div class="ks-copy-block">
        <p>加入会员可立刻可获得很多套实战教学核心课程，形象穿搭，摄影，聊天，心态，吸引力，拉升关系，调情，提升情绪价值，约会，长期关系，速约，女性倒追方法，×技巧课程，以及实战聊天案例全程。实战视频。</p>
        <p>更包括各大情感团队：🔮</p>
      </div>

      <hr />

      <section class="ks-section">
        <h2>🎯 为什么加入晨熙星球？</h2>
        <ul class="ks-icon-list check-list">
          <li>✅ 市面98%热门情感课程资源(10T课程资源)，一次打包，永久使用</li>
          <li>✅ 晨熙原创个人定制成长学习路线 + 每日更新学习笔记 + 根据个人情况定制学习方案（目标、人设、训练节奏）</li>
          <li>✅ 多位导师在线答疑，1对1定制成长方案</li>
          <li>✅ 每月一次直播答疑 + 超清回放 + 实战拆解</li>
          <li>✅ 专属社群交流，微信交流群，组队学习、打卡挑战、实战交流</li>
          <li>✅ 获取恋爱、社交、婚姻、心理等课程资料</li>
          <li>✅ 每月新增资源、课程、电子书，持续更新不掉队</li>
          <li>✅ 内容持续更新，优先使用权，省时省力</li>
          <li>✅ 支持 App / 网页 / 小程序，随时随地学习</li>
        </ul>
      </section>

      <hr />

      <section class="ks-section">
        <h2>💬 社群氛围真实可感</h2>
        <ul class="ks-icon-list dot-list">
          <li>已有1400+位同学加入，氛围积极、互动频繁</li>
          <li>每天都有干货分享、经验交流、实战反馈</li>
          <li>星球已完结20+期直播课程，内容涵盖恋爱、社交、职场、成长规划等</li>
          <li>不定期邀请情感导师、大咖嘉宾直播分享</li>
          <li>正在开发匹配系统，组队实战、互助成长更高效</li>
        </ul>
      </section>

      <hr />

      <section class="ks-section">
        <h2>💰 星球价格与加入方式</h2>
        <p class="ks-price-row"><strong>原价：398+398+198+98=¥1092 / 年</strong></p>
        <p class="ks-price-highlight"><span>限时优惠</span> ¥398 / 永久资源更新 <strong>一次付费，永久更新，无二次收费</strong> <em>每天一根雪糕的钱</em></p>
        <ul class="ks-icon-list gift-list">
          <li>🌟 福利①：购买任意单项课程后，24小时内可补差价升级为终身会员</li>
          <li>🌟 福利②：会员每月一次更新，导师指导学习 + 答疑服务</li>
          <li>🌟 福利③：加入会员群，参与打卡挑战、实战训练、资源共享</li>
          <li>🌟 福利④：学生党可定制目标，完成后享线下实战机会（赠送五步陷阱实战群）</li>
          <li>📍 加入方式：微信扫码添加晨熙 <strong>(hlwcy608)</strong></li>
        </ul>
        <p>备注“了解星球”，获取入圈链接和详细资料</p>
        <p>加入后请阅读【置顶帖】，了解使用方法和资源获取方式</p>
      </section>

      <hr />

      <section class="ks-section">
        <h2>👥 谁适合加入？</h2>
        <p><strong>欢迎以下同学：</strong></p>
        <ul class="ks-icon-list dot-list">
          <li>想提升自我价值但缺乏方向</li>
          <li>想提高聊天能力与情商</li>
          <li>想靠努力拿到好工作和高薪</li>
          <li>想找伙伴一起学习、组队成长</li>
          <li>想节省时间，领取高质量资料</li>
          <li>想近距离交流，获取第一手信息</li>
          <li>想养成创作与分享习惯</li>
        </ul>
        <p><strong>不适合加入：</strong></p>
        <ul class="ks-icon-list dot-list">
          <li>不喜欢组队学习氛围</li>
          <li>已有成熟圈子，不需要额外交流</li>
          <li>不考虑持续学习，只是想凑热闹</li>
        </ul>
      </section>

      <hr />

      <section class="ks-section">
        <h2>🎤 星球嘉宾阵容</h2>
        <p>晨熙将不定期邀请情感领域大咖入驻星球，进行直播分享与互动答疑。也欢迎热爱分享的朋友申请成为嘉宾，共建成长型社群！</p>
      </section>

      <hr />

      <section class="ks-section">
        <h2>🧠 为什么值得投资？</h2>
        <ol class="ks-number-list">
          <li>星球运营成本高，定价筛选真正想成长的同学</li>
          <li>免费群容易死群，付费用户更积极互动</li>
          <li>坚持学习，真正实现成长目标</li>
          <li>星球人数增加后将逐步涨价，早加入早受益</li>
        </ol>
      </section>

      <div class="ks-copy-block closing-copy">
        <p>如果你已经准备好开始成长，欢迎加入【晨熙研习社】</p>
        <p>📲 微信添加 hlwcy608，备注“了解星球”，我会亲自回复你！</p>
      </div>

      <div class="ks-poster-wrap">
        <img class="ks-poster" src="${safeUrl('./assets/intro-knowledge-star.png')}" alt="晨熙情感知识星球海报" />
      </div>

      <div class="ks-footer-card">
        <div class="ks-footer-tabs">
          <span>反向引用 (1)</span>
          <span>本文引用 (7)</span>
          <span>人关系图</span>
        </div>
        <div class="ks-footer-entry">📂 晨熙研习社简介-全网情感课程详细目录</div>
      </div>

      <div class="ks-like-wrap">
        <button class="ks-like-button" type="button" aria-label="点赞">👍</button>
      </div>
    </div>
  `)
}

function renderColaMemberDirectory(doc) {
  const catalog = extractColaCatalog(doc.content)
  const fullZipContent = renderContent(doc.content)

  return editableHtmlDoc(`
    <div class="cola-page">
      <header class="cola-doc-head">
        <h1>🍾🥂 两性可乐会员目录(往下翻)</h1>
      </header>

      <div class="cola-social-line">
        <span>🖊️B站:<a href="#">傻宝熙</a></span>
        <span>🌲公众号:<a href="#">傻宝熙</a></span>
        <span>🎶 抖音:<a href="#">傻宝熙</a></span>
        <span>📲 微信：<strong>hlwcy608</strong></span>
      </div>

      <div class="cola-heading">
        <p><strong>全网最全 爱爱持久课和女生快速潮吹课程</strong></p>
        <p><strong>最新课程发布急速更新，课程都有备份，都可以补发！</strong></p>
      </div>

      <section class="cola-poster-grid">
        <div class="cola-poster-left">
          <figure class="cola-poster-banner">
            <img src="${safeUrl('./assets/cola/entry-11.png')}" alt="猛男横幅" loading="lazy" />
          </figure>
          <figure class="cola-poster-red">
            <img src="${safeUrl('./assets/cola/entry-14.jpg')}" alt="可乐会员海报" loading="lazy" />
          </figure>
        </div>
        <figure class="cola-poster-dark">
          <img src="${safeUrl('./assets/cola/entry-16.jpg')}" alt="会员升级说明海报" loading="lazy" />
        </figure>
      </section>

      <section class="cola-info-grid">
        <div class="cola-info-card blue">
          <div class="cola-info-title">加入「巅峰技巧」VIP会员</div>
          <div class="cola-info-body">
            <p><strong>📌 学习之后，你将成为</strong></p>
            <p>1、性认识UP!UP!</p>
            <p class="accent">——从“玉女”变“欲女”</p>
            <p>2、男女性心理UP!UP!</p>
            <p class="accent">——成为TA心目中的「调情高手」</p>
            <p>3、性技巧UP!UP!</p>
            <p class="accent">——在床上获得终极满足，彻底将TA征服！</p>
          </div>
        </div>
        <div class="cola-info-card peach">
          <div class="cola-info-title strong">㊙️【两X SM高级会员】</div>
          <div class="cola-info-body">
            <p>✍️ 会员包括所有、xing能力、JJ增大加粗方法、男性延迟、早x训练、啪啪姿势讲解、音道收缩、潮c、男女x技巧、金手指、女性高潮课、男性高潮课、角色扮演系列课、SM系列课、前戏系列课，还有关于一切文档、电子书应有尽有。</p>
            <p>内容包含：香蕉公社、熙墨实验室言爱社、铁牛系列、绛妖精、德永佐藤、加藤鹰、花镇系列、密宗X爱、X爱大师、两性宝典、吴么西、罗兰希、童嵩珍、喷泉公园等其他内部课程。</p>
          </div>
        </div>
      </section>

      <section class="cola-info-grid lower">
        <div class="cola-info-card yellow">
          <div class="cola-info-body">
            <p><strong>🐵 持续学习还将获得：</strong></p>
            <p>1、性价值观更加多元化</p>
            <p class="accent">超越自我——做自己欲望的主人；</p>
            <p>2、习得在亲密关系中持续幸福的能力</p>
            <p class="accent">从婚姻亮起红灯到重新找回初恋的感觉，让彼此一次又一次的爱上对方；</p>
            <p>3、拥有100%性魅力</p>
            <p class="accent strong">90%的学员通过持续学习，都成为了让另一半「离不开的床上高手」！</p>
          </div>
        </div>
        <div class="cola-info-card plain">
          <div class="cola-highlight-line">
            <span>课程在线看压缩包都有。双重保障！！！！</span>
            <strong>【可乐会员】百度网盘更新群，永久免费更新服务</strong>
          </div>
          <div class="cola-highlight-paragraphs">
            <p>两性技巧会员包括所有、xing能力、JJ增大加粗方法、男性延迟课程、啪啪姿势讲解、音道收缩、女性高潮课、男性高潮课、角色扮演系列课、SM系列课、前戏系列课，还有关于一切文档电子书。</p>
            <p>所有关于啪啪课程，全部课程免费获取、目前已经有上千套课程更新完成。</p>
          </div>
        </div>
      </section>

      <section class="cola-gallery-section cola-gallery-section-tight">
        <div class="cola-section-head">
          <span>完整目录</span>
          <strong>左边图片目录，右边文字目录</strong>
        </div>
        <div class="cola-main-split">
          <div class="cola-main-images">
            ${renderColaImageGroups(catalog.imageGroups)}
          </div>
          <div class="cola-main-text">
            ${renderColaTextSections(catalog.textSections)}
          </div>
        </div>
      </section>

      <div class="cola-footer-box">
        <p>购买认准微信：<strong>hlwcy608</strong></p>
        <p>两性技巧会员包含在线课程、压缩包课程、电子书与持续更新内容。当前页面已按 ZIP 原图内容做站内展示。</p>
      </div>

      <section class="cola-raw-section">
        <div class="cola-section-head">
          <span>ZIP 全量内容</span>
          <strong>以下为“两性可乐会员目录(往下翻).zip”解析出的全部内容</strong>
        </div>
        <div class="cola-raw-content">
          ${fullZipContent}
        </div>
      </section>
    </div>
  `)
}

function renderFemaleMemberDirectory(doc) {
  const catalog = extractFemaleCatalog(doc.content)

  return editableHtmlDoc(`
    <div class="female-page">
      <header class="female-doc-head">
        <h1>🚺 女性情感会员目录(往下翻)</h1>
      </header>

      <div class="female-social-line">
        <span>🖊️B站:<a href="#">傻宝熙</a></span>
        <span>🌲公众号:<a href="#">傻宝熙</a></span>
        <span>🎶 抖音:<a href="#">傻宝熙</a></span>
        <span>📲 微信：<strong>hlwcy608</strong></span>
      </div>

      <section class="female-hero-grid">
        <figure class="female-main-poster">
          <img src="${safeUrl(catalog.heroImage)}" alt="女性情感会员海报" loading="lazy" />
        </figure>

        <div class="female-hero-copy">
          <div class="female-note-card">
            <p>👍 人手必备，早晚都要入手。</p>
            <p>你不学可以，但你的竞争对手早已学习多年，单身，恋爱，婚后都会有情感问题</p>
          </div>

          <div class="female-update-card">
            <p>☂️ <mark>2026已更新161套新课程</mark></p>
            <p><mark>2026已更新188套新课程</mark></p>
            <p><mark>2026已更新172套新课程</mark></p>
            <p><mark>2026持续更新中</mark></p>
          </div>

          <div class="female-yellow-lines">
            <p>*都是大机构，抖音，微博，小红书的热门女性情感课程</p>
            <p>*有专属的【女性情感会员】百度网盘更新群</p>
          </div>
        </div>
      </section>

      <section class="female-storage-row">
        <div>
          <figure class="female-storage-card">
            <img src="${safeUrl(catalog.storageImage)}" alt="女性情感会员文件容量" loading="lazy" />
          </figure>
          <h2>近5000G内容👇</h2>
          <p>每年更新100-200套女性情感新课</p>
        </div>
        <figure class="female-wide-shot">
          <img src="${safeUrl(catalog.wideImage)}" alt="女性课程展示图" loading="lazy" />
        </figure>
      </section>

      <div class="female-buy-tip">建议直接买【女性情感会员】近5000G内容，上千个课程，永久免费更新服务。</div>

      <section class="female-directory-section">
        <div class="female-section-title">课程详细目录</div>
        <div class="female-main-split">
          <div class="female-image-column">
            ${renderFemaleImageGroups(catalog.imageGroups)}
          </div>
          <div class="female-text-column">
            ${renderFemaleTextSections(catalog.textSections)}
          </div>
        </div>
      </section>
    </div>
  `)
}

function renderBooksDirectory(doc) {
  const catalog = extractBooksCatalog(doc.content)

  return editableHtmlDoc(`
    <div class="books-page">
      <header class="books-doc-head">
        <h1>📕 情感恋爱书籍目录</h1>
      </header>

      <div class="books-social-line">
        <span>🖊️B站:<a href="#">傻宝熙</a></span>
        <span>🌲公众号:<a href="#">傻宝熙</a></span>
        <span>🎶 抖音:<a href="#">傻宝熙</a></span>
        <span>📲 微信：<strong>hlwcy608</strong></span>
      </div>

      <p class="books-lead">-400本心理学/恋爱学/挽回电子书合集（价值198元）</p>

      <p class="books-link-row">
        <a href="${catalog.allBooksUrl}" target="_blank" rel="noreferrer">📖 晨熙情感恋爱书籍全部内容</a>
        <strong>+微信获取书籍密码</strong>
      </p>

      <div class="books-section-title">情感课程全部目录</div>

      <section class="books-directory-section">
        ${renderBooksSections(catalog)}
      </section>
    </div>
  `)
}

function renderMindMapPage() {
  const assets = [
    { label: '1、认识异性.png', href: './assets/mindmap/mindmap-01.png', type: 'image' },
    { label: '1认识异性.jpg', href: './assets/mindmap/mindmap-02.jpg', type: 'image' },
    { label: '2、朋友圈展示.jpg', href: './assets/mindmap/mindmap-03.jpg', type: 'image' },
    { label: '3恋爱流程步骤.jpg', href: './assets/mindmap/mindmap-04.jpg', type: 'image' },
    { label: '4-1、网络聊天四步法.jpg', href: './assets/mindmap/mindmap-05.jpg', type: 'image' },
    { label: '4-2、聊天-废物测试.jpg', href: './assets/mindmap/mindmap-06.jpg', type: 'image' },
    { label: '5、现场约会.jpg', href: './assets/mindmap/mindmap-07.jpg', type: 'image' },
    { label: '6、二人世界.jpg', href: './assets/mindmap/mindmap-08.jpg', type: 'image' },
    { label: '7、夜场玩法.jpg', href: './assets/mindmap/mindmap-09.jpg', type: 'image' },
    { label: '8、后期维护-长期关系.jpg', href: './assets/mindmap/mindmap-10.jpg', type: 'image' },
    { label: '9、自我提升价值.jpg', href: './assets/mindmap/mindmap-11.jpg', type: 'image' },
    { label: '1、吸引异性的特质.png', href: './assets/mindmap/mindmap-12.png', type: 'image' },
    { label: '吸引异性的特质-1.pdf', href: './assets/mindmap/mindmap-13.pdf', type: 'pdf' },
    { label: '吸引异性的特质.pdf', href: './assets/mindmap/mindmap-14.pdf', type: 'pdf' },
    { label: '微信.JPG', href: './assets/mindmap/mindmap-15.jpg', type: 'image' },
  ]

  return editableHtmlDoc(`
    <article class="mindmap-page">
      <h1>基础课程笔记思维导图</h1>

      <div class="mindmap-social-line">
        <span>🖊️B站:<a href="#">傻宝熙</a></span>
        <span>🌲公众号:<a href="#">傻宝熙</a></span>
        <span>🎶 抖音:<a href="#">傻宝熙</a></span>
        <span>📲 微信：<strong>hlwcy608</strong></span>
      </div>

      <section class="mindmap-file-list">
        ${assets
          .map((item, index) => {
            const href = safeUrl(item.href)
            if (item.type === 'pdf') {
              return `
                <section class="mindmap-item mindmap-pdf-item">
                  <h2>${index + 1}. ${escapeHtml(item.label)}</h2>
                  <a class="mindmap-pdf-link" href="${href}" target="_blank" rel="noreferrer">打开 PDF 原件预览</a>
                  <iframe src="${href}" title="${escapeHtml(item.label)}" loading="lazy"></iframe>
                </section>
              `
            }
            return `
              <figure class="mindmap-item">
                <figcaption>${index + 1}. ${escapeHtml(item.label)}</figcaption>
                <img src="${href}" alt="${escapeHtml(item.label)}" loading="lazy" />
              </figure>
            `
          })
          .join('')}
      </section>
    </article>
  `)
}

function renderFreeMaterialsPage() {
  const topCards = [
    {
      icon: '🦄',
      label: '情感恋爱基础知识',
      href: getNavHref('loveBasics'),
      tone: 'mint',
    },
    {
      icon: '🎼',
      label: '废物测试-核心要点',
      href: '#/文档目录-废物测试-核心要点',
      tone: 'lavender',
    },
    {
      icon: '🏆',
      label: '基础课程笔记思维导图',
      href: getNavHref('mindMap'),
      tone: 'cream',
    },
    {
      icon: '❤️',
      label: '晨熙内部课程作业（废物测试篇）正确答案.docx',
      href: freeMaterialPreviewHref('晨熙内部课程作业（废物测试篇）正确答案.docx'),
      tone: 'lavender',
      badge: 'W',
    },
    {
      icon: '🍰',
      label: '晨熙内部课程作业（废物测试篇）试卷.docx',
      href: freeMaterialPreviewHref('晨熙内部课程作业（废物测试篇）试卷.docx'),
      tone: 'green',
      badge: 'W',
    },
    {
      icon: '🍞',
      label: '情感恋爱速成内容',
      href: 'https://my.feishu.cn/wiki/DQF9wTVc2ivR4BkNW3icHq4OnBb',
      tone: 'rose',
      suffix: '+微信 <strong>取密码</strong>',
    },
  ]

  const leftFiles = [
    {
      icon: '⚽',
      label: '晨熙原创聊天五块令牌常用话术手册.doc',
      href: freeMaterialPreviewHref('晨熙原创聊天五块令牌常用话术手册.doc'),
      tone: 'yellow',
      badge: 'W',
    },
    {
      icon: '🎹',
      label: '晨熙团队大数据把妹流程操作分享.doc',
      href: freeMaterialPreviewHref('晨熙团队大数据把妹流程操作分享.doc'),
      tone: 'cream',
      badge: 'W',
    },
    {
      icon: '🍰',
      label: '晨熙团队外形改造手册.doc',
      href: freeMaterialPreviewHref('晨熙团队外形改造手册.doc'),
      tone: 'lavender',
      badge: 'W',
    },
    {
      icon: '🎁',
      label: '《极致把妹·R8模型》',
      href: '#/文档目录-极致把妹-r8模型',
      tone: 'violet',
    },
    {
      icon: '🌅',
      label: '晨熙团队凯格尔PC肌肉训练法.docx',
      href: freeMaterialPreviewHref('晨熙团队凯格尔PC肌肉训练法.docx'),
      tone: 'blue',
      badge: 'W',
    },
  ]

  const rightFiles = [
    {
      type: 'txt',
      label: '可复制聊天话术.txt',
      size: '83.53KB',
      href: freeMaterialPreviewHref('可复制聊天话术.txt'),
    },
    {
      type: 'word',
      label: '晨熙聊天秘籍话术手册.docx',
      size: '54.65KB',
      href: freeMaterialPreviewHref('晨熙聊天秘籍话术手册.docx'),
    },
    {
      type: 'word',
      label: '1.男人吸引女人的原理——晨熙情感.docx',
      size: '178.89KB',
      href: freeMaterialPreviewHref('1.男人吸引女人的原理——晨熙情感.docx'),
    },
    {
      type: 'word',
      label: '2从认识到熟悉——晨熙情感.docx',
      size: '837.93KB',
      href: freeMaterialPreviewHref('2从认识到熟悉——晨熙情感.docx'),
    },
  ]

  const lowerLinks = [
    {
      label: '3从熟悉到暧昧——晨熙情感.docx',
      href: freeMaterialPreviewHref('3从熟悉到暧昧——晨熙情感.docx'),
    },
    {
      label: '第一次见面就把上妹教程——晨熙情感.docx',
      href: freeMaterialPreviewHref('第一次见面就把上妹教程——晨熙情感.docx'),
    },
  ]

  return editableHtmlDoc(`
    <div class="free-materials-page">
      <header class="free-materials-head">
        <h1><span>🦅</span> 免费领取情感资料</h1>
      </header>

      <div class="free-social-line">
        <span>🖊️B站:<a href="#">傻宝熙</a></span>
        <span>🌲公众号:<a href="#">傻宝熙</a></span>
        <span>🎶 抖音:<a href="#">傻宝熙</a></span>
        <span>📲 微信：<strong>hlwcy608</strong></span>
      </div>

      <section class="free-top-grid">
        ${topCards.map(renderFreeMaterialColorCard).join('')}
      </section>

      <hr />

      <section class="free-file-grid">
        <div class="free-left-stack">
          ${leftFiles.map(renderFreeMaterialColorCard).join('')}
        </div>
        <div class="free-right-stack">
          ${rightFiles.map(renderFreeMaterialFileCard).join('')}
          <div class="free-small-links">
            ${lowerLinks
              .map((item) => `<a href="${safeUrl(item.href)}" target="_blank" rel="noreferrer"><span>W</span>${escapeHtml(item.label)}</a>`)
              .join('')}
          </div>
        </div>
      </section>
    </div>
  `)
}

function freeMaterialPreviewHref(fileName) {
  const hex = [...new TextEncoder().encode(fileName)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
  return `./files/free-materials-preview/${hex}.html`
}

function renderFreeMaterialColorCard(item) {
  const attrs = renderLinkAttrs(item.href)
  const badge = item.badge ? `<span class="free-word-badge">${escapeHtml(item.badge)}</span>` : '<span class="free-doc-icon">▣</span>'
  const suffix = item.suffix ? `<span class="free-card-suffix">${item.suffix}</span>` : ''
  return `
    <a class="free-color-card tone-${escapeHtml(item.tone)}" href="${safeUrl(item.href)}"${attrs}>
      <span class="free-card-icon">${escapeHtml(item.icon)}</span>
      ${badge}
      <strong>${escapeHtml(item.label)}</strong>
      ${suffix}
    </a>
  `
}

function renderFreeMaterialFileCard(item) {
  const iconText = item.type === 'txt' ? 'T' : 'W'
  return `
    <a class="free-file-card" href="${safeUrl(item.href)}" target="_blank" rel="noreferrer">
      <span class="free-file-icon">${iconText}</span>
      <span class="free-file-copy">
        <strong>${escapeHtml(item.label)}</strong>
        <em>${escapeHtml(item.size)}</em>
      </span>
      <span class="free-eye">⊙</span>
    </a>
  `
}

function renderEmotionDirectory(doc) {
  const maleDirectoryHref = getNavHref('maleDirectory')
  const femaleDirectoryHref = getNavHref('femaleDirectory')
  const colaDirectoryHref = getNavHref('colaDirectory')
  const booksDirectoryHref = getNavHref('booksDirectory')
  const emotionDirectoryHref = getNavHref('emotionDirectory')
  const vipHref = '#/文档目录-加入研习社永久会员VIP'

  return editableHtmlDoc(`
    <div class="emotion-directory-page">
      <h1 class="emotion-page-title">🕒 晨熙研习社-目录社群简介</h1>

      <div class="emotion-social-bar">
        <span>🖊️B站:<a href="#">傻宝熙</a></span>
        <span>🌲公众号:<a href="#">傻宝熙</a></span>
        <span>🎶 抖音:<a href="#">傻宝熙</a></span>
        <span>📲 微信：<strong>hlwcy608</strong></span>
      </div>

      <p class="emotion-vip-line"><a href="${vipHref}"${renderLinkAttrs(vipHref)}>🧾加入研习社永久会员VIP👈点击查看</a></p>
      <p class="emotion-copy">进入社群聊免费送恋爱音频课程</p>
      <p class="emotion-copy emotion-copy-red">晨熙情感：只做最专业的情感课程社群（hlwcy608）</p>

      <div class="emotion-link-list">
        <a href="${maleDirectoryHref}"${renderLinkAttrs(maleDirectoryHref)}>🕵️男性情感会员总目录(往下翻)</a>
        <a href="${femaleDirectoryHref}"${renderLinkAttrs(femaleDirectoryHref)}>🧍‍♀️女性情感会员目录(往下翻)</a>
        <a href="${colaDirectoryHref}"${renderLinkAttrs(colaDirectoryHref)}>🎀两性可乐会员目录(往下翻)</a>
        <a href="${booksDirectoryHref}"${renderLinkAttrs(booksDirectoryHref)}>📕情感恋爱书籍目录</a>
      </div>

      <div class="emotion-package-list">
        <p>套餐①：男神必修PUA课程合集398元</p>
        <p>套餐②：女神必修课程合集398元</p>
        <p>套餐③：杏爱必修课程合集198元</p>
        <p>套餐④：400本心理学/恋爱学/挽回等情感电子书合集98元</p>
      </div>

      <p class="emotion-copy"><strong>研习社会员VIP套餐</strong>（微信社群 + 网盘更新群 超高性价比 - 超省心）</p>
      <p class="emotion-copy">①+②+③+④套餐上百T精品课程资料，百度网盘群自由获取，并同步更新朋友圈课程。</p>

      <p class="emotion-highlight-inline">** 根据个人情况，导师定制专属个人学习路线！！</p>
      <p class="emotion-copy"><strong class="emotion-red">秒进会员微信交流群，实战交流</strong>，良好的学习氛围，更快的成长速度！</p>

      <p class="emotion-price-line"><strong>2026研习社终身制会员：原价398+398+198+98=<s>1092元</s> 最终定价<span>398元</span> 一次付费，永久更新，绝无二次收费。</strong></p>

      <p class="emotion-benefit-box">（福利①：购买任何课程可在24小时内补差价升级为研习社会员）</p>

      <p class="emotion-highlight-block">**研习社会员包括以后每个月一次更新一起和导师指导学习和后期问题解答一起</p>

      <p class="emotion-copy">可进入会员微信交流群，实战交流，良好的学习氛围，更快的成长速度。</p>
      <p class="emotion-copy"><strong>2026研习社会员价格：398元，无二次收费 感兴趣可以加入。hlwcy608</strong></p>

      <ul class="emotion-benefit-list">
        <li><strong>福利：购买任何课程 可在24小时内补差价升级为 研习社会员~</strong></li>
      </ul>

      <a class="emotion-footer-link" href="${emotionDirectoryHref}"${renderLinkAttrs(emotionDirectoryHref)}>晨熙研习社-情感目录📚</a>
    </div>
  `)
}

function renderVipMembershipPage(doc) {
  return editableHtmlDoc(`
    <article class="vip-membership-page">
      <h1>加入研习社永久会员VIP</h1>

      <section class="vip-card">
        <h2>合集套餐（无网盘群/微信群）</h2>
        <p>套餐①：男神必修课程合集398元</p>
        <p>套餐②：女神必修课程合集398元</p>
        <p>套餐③：杏爱必修课程合集198元</p>
        <p>套餐④：408本心理学/恋爱学/挽回等情感电子书合集98元</p>
      </section>

      <section class="vip-card vip-card-highlight">
        <h2>研习社会员VIP套餐（微信群 + 网盘更新群超高性价比~超省心）</h2>
        <p>①+②+③+④套餐上百T精品课程资料，百度网盘群自由获取，并同步更新朋友圈课程。</p>
        <p class="vip-red">秒进会员微信交流群，实战交流，良好的学习氛围，更快的成长速度！</p>
        <p class="vip-price"><strong>2026研习社终身制会员：原价398+298+198+98=<s>1092元</s> 最终定价<span>398元</span> 一次付费，永久更新，绝无二次收费。</strong></p>
        <p class="vip-benefit">（福利①：购买任何课程可在24小时内补差价升级为研习社会员）</p>
        <p><strong>晨熙情感：只做最专业的情感课程社群 （hlwcy608）</strong></p>
      </section>

      <section class="vip-card">
        <h2>进群聊免费送恋爱音频课程</h2>
        <p class="vip-highlight-line">研习社会员包括以后每个月一次更新一起和导师指导学习和后期问题解答一起</p>
      </section>
    </article>
  `)
}

function editableHtmlDoc(html) {
  return html
}

function extractColaCatalog(blocks) {
  const imageGroups = []
  const textSections = []
  let inTextDirectory = false
  let inImageDirectory = false
  let currentImageGroup = null
  let currentTextSection = null

  for (const block of blocks) {
    const rawText = typeof block.text === 'string' ? block.text : ''
    const text = normalizeCatalogText(rawText)
    const imageSrc = extractImageSrc(rawText)

    if (!inTextDirectory && text === '详细目录框架') {
      inTextDirectory = true
      currentImageGroup = null
      continue
    }

    if (!inTextDirectory) {
      if (block.type === 'h2') {
        if (!text || text === '两性可乐会员目录(往下翻)' || text.includes('微信：')) continue
        inImageDirectory = true
        currentImageGroup = { title: text, images: [] }
        imageGroups.push(currentImageGroup)
        continue
      }

      if (inImageDirectory && imageSrc) {
        if (!currentImageGroup) {
          currentImageGroup = { title: '图片目录', images: [] }
          imageGroups.push(currentImageGroup)
        }
        currentImageGroup.images.push(imageSrc)
      }
      continue
    }

    if (!text) continue

    if ((block.type === 'h2' || block.type === 'h3' || block.type === 'h4') && /^\[A\d+\]/.test(text)) {
      currentTextSection = { title: text, items: [] }
      textSections.push(currentTextSection)
      continue
    }

    if (!currentTextSection) {
      currentTextSection = { title: '详细目录框架', items: [] }
      textSections.push(currentTextSection)
    }

    if (block.type === 'ol' || block.type === 'ul') {
      const items = Array.isArray(block.items) ? block.items.map((item) => normalizeCatalogText(item)).filter(Boolean) : []
      currentTextSection.items.push(...items)
      continue
    }

    currentTextSection.items.push(text)
  }

  return { imageGroups, textSections }
}

function extractFemaleCatalog(blocks) {
  const heroImage = extractImageSrc(blocks[2]?.text || '') || './assets/female/entry-01.jpg'
  const storageImage = extractImageSrc(blocks[11]?.text || '') || './assets/female/entry-02.jpg'
  const catalog = {
    heroImage,
    storageImage,
    wideImage: './assets/female/entry-03.png',
    imageGroups: [],
    textSections: [],
  }
  let mode = 'intro'
  let currentImageGroup = null
  let currentTextSection = null

  for (const block of blocks) {
    const rawText = typeof block.text === 'string' ? block.text : ''
    const text = normalizeCatalogText(rawText)
    const imageSrc = extractImageSrc(rawText)

    if (text === '课程详细目录') {
      mode = 'images'
      continue
    }

    if (mode === 'intro') continue

    if (mode === 'images') {
      if ((block.type === 'h2' || block.type === 'h3' || block.type === 'h4') && /^\[A\d+\]/.test(text)) {
        mode = 'text'
      } else {
        if ((block.type === 'h2' || block.type === 'h3' || block.type === 'h4') && text && !text.includes('微信：')) {
          currentImageGroup = { title: text, images: [] }
          catalog.imageGroups.push(currentImageGroup)
          continue
        }

        if (imageSrc) {
          if (!currentImageGroup) {
            currentImageGroup = { title: '课程详细目录', images: [] }
            catalog.imageGroups.push(currentImageGroup)
          }
          currentImageGroup.images.push(imageSrc)
          if (imageSrc.endsWith('entry-03.png')) {
            catalog.wideImage = imageSrc
          }
        }
        continue
      }
    }

    if (mode === 'text') {
      if (!text && block.type !== 'ol' && block.type !== 'ul') continue

      if ((block.type === 'h2' || block.type === 'h3' || block.type === 'h4') && /^\[A\d+\]/.test(text)) {
        currentTextSection = { title: text, items: [] }
        catalog.textSections.push(currentTextSection)
        continue
      }

      if (!currentTextSection) {
        currentTextSection = { title: '课程目录', items: [] }
        catalog.textSections.push(currentTextSection)
      }

      if (block.type === 'ol' || block.type === 'ul') {
        const items = Array.isArray(block.items) ? block.items.map((item) => normalizeCatalogText(item)).filter(Boolean) : []
        currentTextSection.items.push(...items)
        continue
      }

      currentTextSection.items.push(text)
    }
  }

  return catalog
}

function extractBooksCatalog(blocks) {
  const allBooksUrlMatch = String(blocks[3]?.text || '').match(/\[([^\]]+)\]\(([^)]+)\)/)
  const imageBlocks = blocks
    .filter((block) => block.type === 'p' && extractImageSrc(block.text))
    .map((block) => extractImageSrc(block.text))

  const featureImage = imageBlocks[9] || imageBlocks[0] || './assets/books/entry-10.png'
  const leftImages = imageBlocks.slice(0, 9).concat(imageBlocks[10] ? [imageBlocks[10]] : [])
  const introLines = blocks
    .slice(16)
    .filter((block) => block.type === 'p' && normalizeCatalogText(block.text))
    .map((block) => normalizeCatalogText(block.text))

  const sections = []
  if (leftImages.length > 0) {
    const chunkSize = Math.ceil(introLines.length / leftImages.length)
    for (let i = 0; i < leftImages.length; i += 1) {
      const start = i * chunkSize
      const end = i === leftImages.length - 1 ? introLines.length : start + chunkSize
      sections.push({
        image: leftImages[i],
        items: introLines.slice(start, end),
      })
    }
  }

  return {
    allBooksUrl: allBooksUrlMatch?.[2] || '',
    featureImage,
    introLines: introLines.slice(0, 18),
    sections,
  }
}

function renderColaImageGroups(groups) {
  return groups
    .map((group) => {
      const images = group.images
        .map(
          (src, index) => `
            <figure class="cola-stream-card">
              <img src="${safeUrl(src)}" alt="${escapeHtml(group.title)} 图片 ${index + 1}" loading="lazy" />
            </figure>
          `
        )
        .join('')

      return `
        <section class="cola-image-group">
          <h3 class="cola-image-group-title">${escapeHtml(group.title)}</h3>
          <div class="cola-image-group-stack">
            ${images}
          </div>
        </section>
      `
    })
    .join('')
}

function renderFemaleImageGroups(groups) {
  return groups
    .map((group) => {
      const images = group.images
        .map(
          (src, index) => `
            <figure class="female-directory-image">
              <img src="${safeUrl(src)}" alt="${escapeHtml(group.title)} 图片 ${index + 1}" loading="lazy" />
            </figure>
          `
        )
        .join('')

      return `
        <section class="female-image-group">
          <h3>${escapeHtml(group.title)}</h3>
          ${images}
        </section>
      `
    })
    .join('')
}

function renderColaTextSections(sections) {
  return sections
    .map((section) => {
      const items = section.items
        .map((item) => {
          const itemClass = /^\d+[、.]/.test(item) ? 'cola-directory-item numbered' : 'cola-directory-item'
          return `<li class="${itemClass}">${escapeHtml(item)}</li>`
        })
        .join('')

      return `
        <div class="cola-copy-card">
          <h3>${escapeHtml(section.title)}</h3>
          <ul class="cola-directory-list">
            ${items}
          </ul>
        </div>
      `
    })
    .join('')
}

function renderFemaleTextSections(sections) {
  return sections
    .map((section) => {
      const items = section.items
        .map((item) => {
          const itemClass = /^\d+[、.]/.test(item) ? 'female-directory-item numbered' : 'female-directory-item'
          return `<li class="${itemClass}">${escapeHtml(item)}</li>`
        })
        .join('')

      return `
        <section class="female-copy-card">
          <h3>${escapeHtml(section.title)}</h3>
          <ul class="female-directory-list">${items}</ul>
        </section>
      `
    })
    .join('')
}

function renderBooksIntroLines(lines) {
  return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('')
}

function renderBooksSections(catalog) {
  const imageColumn = [
    `
      <figure class="books-intro-image">
        <img src="${safeUrl(catalog.featureImage)}" alt="书籍目录列表截图" loading="lazy" />
      </figure>
    `,
    ...catalog.sections.map(
      (section) => `
        <figure class="books-split-image">
          <img src="${safeUrl(section.image)}" alt="书籍目录截图" loading="lazy" />
        </figure>
      `
    ),
  ].join('')

  const textColumn = [
    `
      <div class="books-intro-copy">
        ${renderBooksIntroLines(catalog.introLines)}
      </div>
    `,
    ...catalog.sections.map((section) => {
      const items = section.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')
      return `
        <div class="books-split-text">
          <ul class="books-list">
            ${items}
          </ul>
        </div>
      `
    }),
  ].join('')

  return `
    <section class="books-flow-grid">
      <div class="books-image-column">
        ${imageColumn}
      </div>
      <div class="books-text-column">
        ${textColumn}
      </div>
    </section>
  `
}

function extractImageSrc(value = '') {
  const match = String(value).match(/!\[[^\]]*\]\(([^)]+)\)/)
  return match ? match[1] : ''
}

function normalizeCatalogText(value = '') {
  return String(value)
    .replace(/\\([\\`*_{}\[\]()#+\-.!|])/g, '$1')
    .replace(/\*\*/g, '')
    .trim()
}

function getHashId() {
  const raw = location.hash.replace(/^#\/?/, '')
  if (!raw) return ''
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

function getListItemIndentData(value = '') {
  const raw = String(value || '')
  const match = raw.match(/^\t+/)
  const indent = match ? match[0].length : 0
  return {
    indent,
    content: raw.replace(/^\t+/, '').trim(),
  }
}

function applyListItemIndent(value = '', indent = 0) {
  const safeIndent = Math.max(0, Number(indent) || 0)
  const normalized = String(value || '').replace(/^\t+/, '').trim()
  return `${'\t'.repeat(safeIndent)}${normalized}`
}

function rememberPendingFocusTarget(target = null) {
  state.pendingFocusTarget = target
}

function restorePendingFocusTarget(doc) {
  const target = state.pendingFocusTarget
  if (!target || !doc || target.docId !== doc.id) return

  queueMicrotask(() => {
    const selector =
      Number.isFinite(target.listIndex) && target.listIndex >= 0
        ? `[data-block-index="${target.blockIndex}"][data-list-index="${target.listIndex}"]`
        : `[data-block-index="${target.blockIndex}"]`
    const node = els.docContent.querySelector(selector)
    if (!node) return
    state.pendingFocusTarget = null
    if (target.mode === 'edit') {
      startInlineEdit(doc, node)
      return
    }
    selectInlineNode(node)
  })
}

function renderContent(blocks) {
  return blocks
    .map((block, index) => {
      if (block.type === 'h2' || block.type === 'h3' || block.type === 'h4') {
        const slug = toSlug(block.text, index)
        const inner = block.html ? sanitizeHtml(block.html) : formatInline(block.text)
        return `<${block.type} id="${slug}" data-block-index="${index}" data-block-type="${block.type}">${inner}</${block.type}>`
      }
      if (block.type === 'p') {
        return `<p data-block-index="${index}" data-block-type="p">${block.html ? sanitizeHtml(block.html) : formatInline(block.text)}</p>`
      }
      if (block.type === 'hr') return '<hr />'
      if (block.type === 'html') return `<div class="html-block">${sanitizeHtml(block.html)}</div>`
      if (block.type === 'image') {
        return `<figure data-block-index="${index}" data-block-type="image"><img class="editable-media" src="${safeUrl(block.src)}" alt="${escapeHtml(block.alt || '')}" /><figcaption>${escapeHtml(block.caption || block.alt || '')}</figcaption></figure>`
      }
      if (block.type === 'file') {
        return `<p data-block-index="${index}" data-block-type="file">${buildSmartLinkHtml(block.href, block.text || '查看文件', 'file-link editable-link')}</p>`
      }
      if (block.type === 'blockquote') {
        return `<blockquote data-block-index="${index}" data-block-type="blockquote">${block.html ? sanitizeHtml(block.html) : formatInline(block.text)}</blockquote>`
      }
      if (block.type === 'ul' || block.type === 'ol') {
        const items = block.items
          .map((item, itemIndex) => {
            const { indent, content } = getListItemIndentData(item)
            return `<li data-block-index="${index}" data-list-index="${itemIndex}" data-list-indent="${indent}" data-block-type="${block.type}" style="--list-indent:${indent}; margin-left:${indent * 28}px;">${formatInline(content)}</li>`
          })
          .join('')
        return `<${block.type}>${items}</${block.type}>`
      }
      if (block.type === 'table') {
        const headers = block.headers.map((header) => `<th>${formatInline(header)}</th>`).join('')
        const rows = block.rows
          .map((row) => `<tr>${row.map((cell) => `<td>${formatInline(cell)}</td>`).join('')}</tr>`)
          .join('')
        return `<table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`
      }
      return ''
    })
    .join('')
}

function renderSourceLink(doc) {
  if (!doc.sourceUrl) return ''
  return `<div class="source-link">${buildSmartLinkHtml(doc.sourceUrl, '查看飞书原文')}</div>`
}

function renderOutline(blocks) {
  const headings = blocks
    .map((block, index) => ({ ...block, slug: toSlug(block.text || '', index) }))
    .filter((block) => block.type === 'h2' || block.type === 'h3' || block.type === 'h4')

  if (headings.length === 0) {
    els.outline.innerHTML = `<div class="outline-title">本页目录</div><div class="outline-empty">当前页面没有可提取的小节标题。</div>`
    return
  }

  els.outline.innerHTML = `
    <div class="outline-title">本页目录</div>
    ${headings.map((heading) => `<a href="#${heading.slug}">${escapeHtml(heading.text)}</a>`).join('')}
  `
}

function renderSearch(query) {
  const normalized = query.toLowerCase()
  const results = state.docs.filter((doc) => {
    const haystack = [
      doc.title,
      doc.category,
      doc.tags.join(' '),
      doc.content.map((block) => [block.text, block.items?.join(' '), block.rows?.flat().join(' ')].join(' ')).join(' '),
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(normalized)
  })

  els.homeView.classList.add('hidden')
  els.docView.classList.add('hidden')
  els.searchResults.classList.remove('hidden')
  els.searchResults.innerHTML =
    results.length === 0
      ? `<div class="search-summary">没有找到与 “${escapeHtml(query)}” 相关的文档。</div>`
      : results
          .map((doc, index) =>
            index === 0
              ? `<div class="search-summary">共找到 ${results.length} 篇相关文档，关键词：“${escapeHtml(query)}”。</div>`
              : ''
          )
          .join('') +
        results
          .map(
            (doc) => `
              <a class="search-result" href="#/${escapeHtml(doc.id)}">
                <strong>${escapeHtml(doc.title)}</strong>
                <span>${escapeHtml(buildSearchMeta(doc))}</span>
                <p>${escapeHtml(getExcerpt(doc))}</p>
              </a>
            `
          )
          .join('')
}

function buildDocMeta(doc) {
  if (doc.title.includes('晨熙研习社简介')) {
    return '今天修改'
  }
  const parts = [doc.category || '文档目录']
  parts.push(`更新于 ${formatDate(new Date().toISOString())}`)
  if (doc.meta?.sourceType === 'remote') {
    parts.push('远程内容')
  }
  if (state.editMode && state.dirty) {
    parts.push('有未发布修改')
  }
  return parts.join(' · ')
}

function buildSearchMeta(doc) {
  const tagText = Array.isArray(doc.tags) && doc.tags.length ? doc.tags.join(' / ') : '无标签'
  return `${doc.category} · ${formatDate(new Date().toISOString())} · ${tagText}`
}

function getExcerpt(doc) {
  const paragraph = doc.content.find((block) => block.type === 'p')
  return paragraph?.text || doc.title
}

function toSlug(text, index) {
  return `section-${index}-${text
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-|-$/g, '')}`
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function formatInline(value = '') {
  const escaped = escapeHtml(value)
  return escaped
    .replace(/\\([\\`*_{}\[\]()#+\-.!|])/g, '$1')
    .replace(/\{\{red:([\s\S]+?)\}\}/g, '<span class="inline-red">$1</span>')
    .replace(/\{\{mark:([\s\S]+?)\}\}/g, '<mark class="inline-highlight">$1</mark>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
      return `<img class="inline-image" src="${safeUrl(src)}" alt="${escapeHtml(alt)}" />`
    })
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, href) => {
      return buildSmartLinkHtml(href, text)
    })
}

function handleInternalDocLinkClick(event) {
  const directDocLink = event.target.closest('[data-doc-link]')
  if (directDocLink) {
    event.preventDefault()
    openDoc(directDocLink.getAttribute('data-doc-link') || '')
    return
  }
  const anchor = event.target.closest('a[href]')
  if (!anchor) return
  const href = anchor.getAttribute('href') || ''
  const legacyLocalDocId = getLegacyLocalDocId(href)
  if (legacyLocalDocId) {
    event.preventDefault()
    openDoc(legacyLocalDocId)
    return
  }
  if (isLegacyFreeMaterialsHref(href)) {
    event.preventDefault()
    openDoc('文档目录-免费领取情感资料')
    return
  }
  if (!isInternalDocHref(href)) return
  event.preventDefault()
  const nextId = decodeInternalDocHref(href)
  if (nextId) {
    openDoc(nextId)
    return
  }
  location.hash = href.slice(1)
}

function getLegacyLocalDocId(href = '') {
  const normalized = String(href).trim()
  const map = new Map([
    ['https://gxiyndwppt6.feishu.cn/docx/VuAPdA2boonK0HxDOU5cHRRInUe', '文档目录-情感恋爱基础知识'],
    ['https://gxiyndwppt6.feishu.cn/docx/VuAPdA2boonK0HxDOU5cHRRInUe?from=from_copylink', '文档目录-情感恋爱基础知识'],
    ['https://my.feishu.cn/wiki/D1M8wASJtiA9jqkB7LGcyt2WnYb', '文档目录-废物测试-核心要点'],
    ['https://my.feishu.cn/wiki/D1M8wASJtiA9jqkB7LGcyt2WnYb?from=from_copylink', '文档目录-废物测试-核心要点'],
    ['https://my.feishu.cn/wiki/NGgJwbbzQiU7BokQxk1cUjPNnWc', '文档目录-极致把妹-r8模型'],
    ['https://my.feishu.cn/wiki/NGgJwbbzQiU7BokQxk1cUjPNnWc?from=from_copylink', '文档目录-极致把妹-r8模型'],
    ['https://gxiyndwppt6.feishu.cn/docx/OmMrdkdsHonQesxnlW2cYibxnDd', '文档目录-基础课程笔记思维导图'],
    ['https://gxiyndwppt6.feishu.cn/docx/OmMrdkdsHonQesxnlW2cYibxnDd?from=from_copylink', '文档目录-基础课程笔记思维导图'],
  ])
  return map.get(normalized) || ''
}

function isLegacyFreeMaterialsHref(href = '') {
  const normalized = String(href).trim()
  return (
    normalized === 'https://my.feishu.cn/wiki/Wl0wwBJkoiDgLOkPJ3Lc4PMrnMh' ||
    normalized === 'https://my.feishu.cn/wiki/Wl0wwBJkoiDgLOkPJ3Lc4PMrnMh?from=from_copylink'
  )
}

function decodeInternalDocHref(href = '') {
  const raw = String(href).trim().replace(/^#\/?/, '')
  if (!raw) return ''
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

function safeUrl(value = '') {
  const url = String(value).trim()
  if (/^(javascript|data:text\/html)/i.test(url)) return '#'
  if (window.__PREVIEW_MODE__ && url.startsWith('./assets/')) {
    return escapeHtml(url.replace('./assets/', './feishu-docs-site/assets/'))
  }
  if (window.__PREVIEW_MODE__ && url.startsWith('./files/')) {
    const rewritten = url.replace('./files/', './feishu-docs-site/files/')
    return escapeHtml(
      rewritten.replace('../../index.html#/文档目录-免费领取情感资料', '../../feishu-docs-preview.html#/文档目录-免费领取情感资料')
    )
  }
  return escapeHtml(url)
}

function sanitizeHtml(value = '') {
  const template = document.createElement('template')
  template.innerHTML = value
  template.content.querySelectorAll('script, iframe, object, embed, form, input, button').forEach((node) => node.remove())
  template.content.querySelectorAll('*').forEach((node) => {
    for (const attr of [...node.attributes]) {
      const name = attr.name.toLowerCase()
      const val = attr.value.trim().toLowerCase()
      if (name.startsWith('on') || val.startsWith('javascript:')) {
        node.removeAttribute(attr.name)
      }
    }
  })
  return template.innerHTML
}

function bindInlineEditors(doc) {
  if (!state.editMode) return
  ensureEditableHtmlOverride(doc)

  els.docTitle.addEventListener('dblclick', () => startTitleInlineEdit(doc))
  els.docContent.querySelector('[data-edit-title]')?.addEventListener('click', () => startTitleInlineEdit(doc))
  els.docContent.querySelector('[data-add-paragraph]')?.addEventListener('click', () => {
    appendInlineBlock(doc, 'p')
  })
  els.docContent.querySelector('[data-add-heading]')?.addEventListener('click', () => {
    appendInlineBlock(doc, 'h2')
  })
  els.docContent.querySelector('[data-quick-add-child]')?.addEventListener('click', () => createChildDoc())
  els.docContent.querySelector('[data-add-child-doc]')?.addEventListener('click', () => createChildDoc())
  els.docContent.querySelector('[data-delete-doc]')?.addEventListener('click', () => deleteActiveDoc())
  els.docContent.querySelector('[data-edit-link]')?.addEventListener('click', () => {
    if (doc.type === 'link') {
      startLinkDocInlineEdit(doc)
      return
    }
    editFirstLinkInDoc(doc)
  })
  if (doc.type === 'link') return
  bindDocBodyQuickInsert(doc)
  bindChildDocManager(doc)
  bindInlineEditableNodes(doc)
}

function bindDocBodyQuickInsert(doc) {
  const body = els.docContent.querySelector('#docBody')
  if (!body) return

  body.addEventListener('dblclick', (event) => {
    if (!state.editMode) return
    if (event.target.closest('[data-block-index], a, img, figcaption, .doc-edit-banner, .inline-node-toolbar, .inline-text-toolbar')) {
      return
    }
    insertBlockAtDocEndAndEdit(doc, 'p')
  })

  attachInlineBlockInserters(doc)
}

function bindChildDocManager(_doc) {
  els.docContent.querySelectorAll('[data-open-child-doc]').forEach((button) => {
    button.addEventListener('click', () => openDoc(button.dataset.openChildDoc || ''))
  })
  els.docContent.querySelectorAll('.child-doc-manager [data-move-doc]').forEach((button) => {
    button.addEventListener('click', () => moveDocById(button.dataset.moveDoc, Number(button.dataset.direction || 0)))
  })
  els.docContent.querySelectorAll('.child-doc-manager [data-tree-delete-doc]').forEach((button) => {
    button.addEventListener('click', () => deleteDocById(button.dataset.treeDeleteDoc))
  })
  bindChildDocManagerDragSorting()
}

function attachInlineBlockInserters(doc) {
  const body = els.docContent.querySelector('#docBody')
  if (!body || doc.type === 'link') return
  const blocks = [...body.querySelectorAll('[data-block-index]')]
  blocks.forEach((node) => {
    if (body.querySelector(`[data-inserter-after="${node.dataset.blockIndex}"]`)) return
    const inserter = document.createElement('button')
    inserter.type = 'button'
    inserter.className = 'inline-block-inserter'
    inserter.dataset.inserterAfter = node.dataset.blockIndex || ''
    inserter.textContent = '+'
    inserter.addEventListener('click', (event) => openInlineBlockInsertMenu(doc, Number(node.dataset.blockIndex), event.currentTarget))
    node.insertAdjacentElement('afterend', inserter)
  })
}

function openInlineBlockInsertMenu(doc, blockIndex, anchorNode) {
  closeInlineBlockInsertMenu()
  if (!doc || !anchorNode) return
  const menu = document.createElement('div')
  menu.className = 'inline-block-menu'
  menu.id = 'inlineBlockMenu'
  menu.innerHTML = `
    <button class="inline-block-menu-item" data-insert-type="p" type="button">插入段落</button>
    <button class="inline-block-menu-item" data-insert-type="h2" type="button">插入标题</button>
    <button class="inline-block-menu-item" data-insert-type="blockquote" type="button">插入引用</button>
    <button class="inline-block-menu-item" data-insert-type="ul" type="button">插入无序列表</button>
    <button class="inline-block-menu-item" data-insert-type="ol" type="button">插入有序列表</button>
    <button class="inline-block-menu-item" data-insert-type="image" type="button">插入图片</button>
    <button class="inline-block-menu-item" data-insert-type="file" type="button">插入附件</button>
  `
  document.body.appendChild(menu)
  const rect = anchorNode.getBoundingClientRect()
  menu.style.top = `${window.scrollY + rect.bottom + 8}px`
  menu.style.left = `${Math.max(window.scrollX + 20, window.scrollX + rect.left - 44)}px`

  menu.querySelectorAll('[data-insert-type]').forEach((button) => {
    button.addEventListener('click', () => {
      const type = button.dataset.insertType || 'p'
      if (type === 'image' || type === 'file') {
        insertInlineMediaBlockAfterIndex(doc, blockIndex, type, { replaceEmpty: isEmptyEditableBlock(doc, blockIndex) })
      } else {
        insertBlockAfterIndex(doc, blockIndex, type, { replaceEmpty: isEmptyEditableBlock(doc, blockIndex) })
      }
      closeInlineBlockInsertMenu()
    })
  })

  const closeOnOutsideClick = (event) => {
    if (menu.contains(event.target) || anchorNode.contains(event.target)) return
    closeInlineBlockInsertMenu()
  }
  queueMicrotask(() => document.addEventListener('mousedown', closeOnOutsideClick, { once: true }))
}

function closeInlineBlockInsertMenu() {
  document.querySelector('#inlineBlockMenu')?.remove()
}

function bindChildDocManagerDragSorting() {
  els.docContent.querySelectorAll('.child-doc-card').forEach((card) => {
    card.setAttribute('draggable', 'true')
    card.addEventListener('dragstart', (event) => {
      const docId = card.dataset.childDocId || ''
      card.classList.add('child-doc-card-dragging')
      event.dataTransfer?.setData('text/plain', docId)
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move'
      }
    })
    card.addEventListener('dragend', () => {
      card.classList.remove('child-doc-card-dragging')
      els.docContent.querySelectorAll('.child-doc-card-drop-target').forEach((node) => node.classList.remove('child-doc-card-drop-target'))
    })
    card.addEventListener('dragover', (event) => {
      event.preventDefault()
      card.classList.add('child-doc-card-drop-target')
      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'move'
      }
    })
    card.addEventListener('dragleave', () => {
      card.classList.remove('child-doc-card-drop-target')
    })
    card.addEventListener('drop', (event) => {
      event.preventDefault()
      card.classList.remove('child-doc-card-drop-target')
      const sourceId = event.dataTransfer?.getData('text/plain') || ''
      const targetId = card.dataset.childDocId || ''
      if (!sourceId || !targetId || sourceId === targetId) return
      reorderDocsWithinSameParent(sourceId, targetId)
    })
  })
}

function ensureEditableHtmlOverride(doc) {
  if (!state.editMode || !doc || doc.type === 'link' || doc.meta?.inlineHtmlOverride || !shouldUseGeneratedHtml(doc)) return
  const body = els.docContent.querySelector('#docBody')
  if (!body) return
  doc.meta = {
    ...(doc.meta || {}),
    inlineHtmlOverride: sanitizeEditorArtifacts(body.innerHTML),
  }
}

function bindInlineEditableNodes(doc) {
  const body = els.docContent.querySelector('#docBody')
  if (!body) return

  const editableNodes = body.querySelectorAll('h2, h3, h4, p, blockquote, li')
  editableNodes.forEach((node, index) => {
    if (!node.dataset.inlineId) {
      node.dataset.inlineId = `inline-${doc.id}-${index}`
    }
    node.addEventListener('click', () => selectInlineNode(node))
    node.addEventListener('dblclick', () => startInlineEdit(doc, node))
    node.addEventListener('contextmenu', (event) => openInlineContextMenu(doc, node, event))
  })

  if (doc.meta?.inlineHtmlOverride) {
    const richTextNodes = body.querySelectorAll('span, strong, mark, figcaption')
    richTextNodes.forEach((node, index) => {
      if (node.closest('.doc-edit-banner, .inline-node-toolbar, .inline-asset-editor')) return
      node.dataset.inlineId = node.dataset.inlineId || `inline-rich-${doc.id}-${index}`
      node.classList.add('inline-text-editable')
      node.addEventListener('click', (event) => {
        if (state.editMode) {
          event.preventDefault()
          event.stopPropagation()
          selectInlineNode(node)
        }
      })
      node.addEventListener('dblclick', (event) => {
        if (state.editMode) {
          event.preventDefault()
          event.stopPropagation()
          startInlineEdit(doc, node)
        }
      })
      node.addEventListener('contextmenu', (event) => openInlineContextMenu(doc, node, event))
    })
  }

  body.querySelectorAll('a').forEach((node, index) => {
    node.dataset.inlineId = node.dataset.inlineId || `inline-link-${doc.id}-${index}`
    node.addEventListener('click', (event) => {
      if (state.editMode) {
        event.preventDefault()
        event.stopPropagation()
        selectInlineNode(node)
      }
    })
    node.addEventListener('dblclick', (event) => {
      if (state.editMode) {
        event.preventDefault()
        event.stopPropagation()
        startLinkInlineEdit(doc, node)
      }
    })
    node.addEventListener('contextmenu', (event) => openInlineContextMenu(doc, node, event))
  })

  body.querySelectorAll('[href]').forEach((node) => {
    if (node.tagName.toLowerCase() !== 'a') {
      node.addEventListener('click', (event) => {
        if (state.editMode) {
          event.preventDefault()
          event.stopPropagation()
        }
      })
    }
  })

  body.querySelectorAll('img').forEach((node, index) => {
    node.dataset.inlineId = node.dataset.inlineId || `inline-image-${doc.id}-${index}`
    node.addEventListener('click', (event) => {
      if (state.editMode) {
        event.preventDefault()
        event.stopPropagation()
        selectInlineNode(node)
      }
    })
    node.addEventListener('dblclick', (event) => {
      if (state.editMode) {
        event.preventDefault()
        event.stopPropagation()
        startImageInlineEdit(doc, node)
      }
    })
    node.addEventListener('contextmenu', (event) => openInlineContextMenu(doc, node, event))
  })

  body.querySelectorAll('.file-link').forEach((node, index) => {
    node.dataset.inlineId = node.dataset.inlineId || `inline-file-${doc.id}-${index}`
    node.addEventListener('click', (event) => {
      if (state.editMode) {
        event.preventDefault()
        event.stopPropagation()
        selectInlineNode(node)
      }
    })
    node.addEventListener('dblclick', (event) => {
      if (state.editMode) {
        event.preventDefault()
        event.stopPropagation()
        startFileInlineEdit(doc, node)
      }
    })
    node.addEventListener('contextmenu', (event) => openInlineContextMenu(doc, node, event))
  })
}

function openInlineContextMenu(doc, node, event) {
  if (!state.editMode || !doc || !node) return
  event.preventDefault()
  event.stopPropagation()
  selectInlineNode(node)
  removeInlineContextMenu()

  const tag = node.tagName.toLowerCase()
  const menu = document.createElement('div')
  menu.className = 'inline-context-menu'
  menu.id = 'inlineContextMenu'
  menu.innerHTML =
    tag === 'a' && node.classList.contains('file-link')
      ? `
        <button class="inline-context-item" data-context-action="edit-file" type="button">编辑文件</button>
        <button class="inline-context-item danger" data-context-action="delete" type="button">删除文件</button>
      `
      : tag === 'a'
        ? `
          <button class="inline-context-item" data-context-action="edit-link" type="button">编辑链接</button>
          <button class="inline-context-item" data-context-action="unlink" type="button">去掉链接</button>
          <button class="inline-context-item danger" data-context-action="delete" type="button">删除链接</button>
        `
        : tag === 'img'
          ? `
            <button class="inline-context-item" data-context-action="edit-image" type="button">编辑图片</button>
            <button class="inline-context-item" data-context-action="replace-image" type="button">替换图片</button>
            <button class="inline-context-item danger" data-context-action="delete" type="button">删除图片</button>
          `
          : `
            <button class="inline-context-item" data-context-action="before-p" type="button">上方插入段落</button>
            <button class="inline-context-item" data-context-action="after-p" type="button">下方插入段落</button>
            <button class="inline-context-item" data-context-action="after-h2" type="button">下方插入标题</button>
            <button class="inline-context-item" data-context-action="after-image" type="button">下方插入图片</button>
            <button class="inline-context-item" data-context-action="after-file" type="button">下方插入附件</button>
            <button class="inline-context-item danger" data-context-action="delete" type="button">删除当前块</button>
          `
  document.body.appendChild(menu)
  menu.style.top = `${window.scrollY + event.clientY + 8}px`
  menu.style.left = `${Math.min(window.scrollX + event.clientX + 8, window.scrollX + window.innerWidth - 220)}px`

  menu.querySelectorAll('[data-context-action]').forEach((button) => {
    button.addEventListener('click', () => {
      runInlineContextAction(doc, node, button.dataset.contextAction || '')
      removeInlineContextMenu()
    })
  })

  queueMicrotask(() => {
    document.addEventListener('mousedown', handleInlineContextOutsideClick, { once: true })
  })
}

function runInlineContextAction(doc, node, action) {
  if (action === 'before-p') {
    insertInlineBlockAroundSelection(doc, 'before', 'p')
  } else if (action === 'after-p') {
    insertInlineBlockAroundSelection(doc, 'after', 'p')
  } else if (action === 'after-h2') {
    insertInlineBlockAroundSelection(doc, 'after', 'h2')
  } else if (action === 'after-image') {
    insertInlineMediaBlockAroundSelection(doc, 'after', 'image')
  } else if (action === 'after-file') {
    insertInlineMediaBlockAroundSelection(doc, 'after', 'file')
  } else if (action === 'delete') {
    deleteSelectedInlineBlock(doc)
  } else if (action === 'edit-link') {
    startLinkInlineEdit(doc, node)
  } else if (action === 'unlink') {
    stripLinkKeepText(doc, node)
  } else if (action === 'edit-image') {
    startImageInlineEdit(doc, node)
  } else if (action === 'replace-image') {
    replaceSelectedImageAsset(doc, node)
  } else if (action === 'edit-file') {
    startFileInlineEdit(doc, node)
  }
}

function handleInlineContextOutsideClick(event) {
  const menu = document.querySelector('#inlineContextMenu')
  if (!menu || menu.contains(event.target)) return
  removeInlineContextMenu()
}

function removeInlineContextMenu() {
  document.querySelector('#inlineContextMenu')?.remove()
}

function handleBlockEdit(doc, node) {
  if (!state.editMode) return
  const blockIndex = Number(node.dataset.blockIndex)
  if (!Number.isFinite(blockIndex)) return
  const block = doc.content[blockIndex]
  if (!block) return

  node.classList.add('editable-active')
  state.activeBlockIndex = blockIndex
  queueMicrotask(() => node.classList.remove('editable-active'))
}

function selectInlineNode(node) {
  els.docContent.querySelectorAll('.inline-selected').forEach((item) => item.classList.remove('inline-selected'))
  removeInlineNodeToolbar()
  removeInlineContextMenu()
  node.classList.add('inline-selected')
  const blockIndex = Number(node.dataset.blockIndex)
  const listIndex = Number(node.dataset.listIndex)
  state.activeBlockIndex = Number.isFinite(blockIndex) ? blockIndex : -1
  state.activeListIndex = Number.isFinite(listIndex) ? listIndex : -1
  state.activeEditNodeId = node.dataset.inlineId || ''
  const helper = els.docContent.querySelector('#docInlineHelperText')
  if (helper) {
    helper.textContent = `已选中：${node.tagName.toLowerCase()}。可直接双击编辑，也可在该段上下新增或删除。`
  }
  attachInlineNodeToolbar(node)
}

function getSelectedInlineNode() {
  if (!state.activeEditNodeId) return null
  return els.docContent.querySelector(`[data-inline-id="${state.activeEditNodeId}"]`)
}

function startTitleInlineEdit(doc) {
  startContentEditableSession({
    node: els.docTitle,
    richFormatting: false,
    multiline: false,
    onSave: (_html, value) => {
      const next = value.trim()
      if (!next) return false
      doc.title = next
      syncStateAfterEdit(doc, '已修改文档标题。')
      return true
    },
  })
}

function startTreeTitleInlineEdit(doc, labelNode) {
  if (!labelNode) return
  startContentEditableSession({
    node: labelNode,
    richFormatting: false,
    multiline: false,
    onSave: (_html, value) => {
      const next = value.trim()
      if (!next) return false
      doc.title = next
      syncStateAfterEdit(doc, '已修改目录标题。')
      return true
    },
  })
}

function startInlineEdit(doc, node) {
  const tag = node.tagName.toLowerCase()
  startContentEditableSession({
    node,
    multiline: tag === 'p' || tag === 'blockquote' || tag === 'li' || tag === 'figcaption',
    richFormatting: true,
    onSave: (htmlValue, textValue) => {
      const next = textValue.trim()
      if (!next) return false

      if (doc.meta?.inlineHtmlOverride) {
        node.innerHTML = htmlValue
        commitInlineHtmlDoc(doc)
        return true
      }

      const blockIndex = Number(node.dataset.blockIndex)
      if (!Number.isFinite(blockIndex)) return false
      const block = doc.content[blockIndex]
      if (!block) return false
      const serialized = serializeInlineRichText(htmlValue)

      if ((block.type === 'ul' || block.type === 'ol') && Number.isFinite(Number(node.dataset.listIndex))) {
        const listIndex = Number(node.dataset.listIndex)
        const currentItem = block.items[listIndex] || ''
        const indent = getListItemIndentData(currentItem).indent
        block.items[listIndex] = applyListItemIndent(serialized, indent)
        rememberPendingFocusTarget({
          docId: doc.id,
          blockIndex,
          listIndex,
          mode: 'edit',
        })
      } else if (typeof block.text === 'string') {
        block.text = serialized
        block.html = sanitizeHtml(htmlValue)
        rememberPendingFocusTarget({
          docId: doc.id,
          blockIndex,
          listIndex: -1,
          mode: 'edit',
        })
      }
      syncStateAfterEdit(doc, `已修改${tag}内容。`)
      return true
    },
  })
}

function startLinkInlineEdit(doc, node) {
  openInlineAssetEditor({
    title: '编辑链接',
    primaryLabel: '链接文字',
    primaryValue: node.textContent.trim(),
    secondaryLabel: '链接地址',
    secondaryValue: node.getAttribute('href') || '',
    onSave: ({ primary, secondary }) => {
      const text = primary.trim()
      const link = secondary.trim()
      if (!text || !link) return false

      if (doc.meta?.inlineHtmlOverride) {
        node.textContent = text
        node.setAttribute('href', link)
        commitInlineHtmlDoc(doc)
        return true
      }

      const blockIndex = Number(node.closest('[data-block-index]')?.dataset.blockIndex)
      if (!Number.isFinite(blockIndex)) return false
      const block = doc.content[blockIndex]
      if (!block || typeof block.text !== 'string') return false
      block.text = block.text.replace(/\[([^\]]+)\]\(([^)]+)\)/, `[${text}](${link})`)
      syncStateAfterEdit(doc, '已修改链接内容。')
      return true
    },
  })
}

function stripLinkKeepText(doc, node) {
  const text = (node.textContent || '').trim()
  if (!text) return

  if (doc.meta?.inlineHtmlOverride) {
    const textNode = document.createTextNode(text)
    node.replaceWith(textNode)
    commitInlineHtmlDoc(doc)
    return
  }

  const blockIndex = Number(node.closest('[data-block-index]')?.dataset.blockIndex)
  if (!Number.isFinite(blockIndex)) return
  const block = doc.content[blockIndex]
  if (!block || typeof block.text !== 'string') return
  block.text = block.text.replace(/\[([^\]]+)\]\(([^)]+)\)/, '$1')
  if (typeof block.html === 'string') {
    block.html = sanitizeHtml(block.html.replace(/<a\b[^>]*>(.*?)<\/a>/i, '$1'))
  }
  syncStateAfterEdit(doc, '已去除链接并保留文字。')
}

function startLinkDocInlineEdit(doc) {
  openInlineAssetEditor({
    title: '编辑链接文档',
    primaryLabel: '链接标题',
    primaryValue: doc.title || '',
    secondaryLabel: '链接地址',
    secondaryValue: doc.href || doc.sourceUrl || '',
    onSave: ({ primary, secondary }) => {
      const text = primary.trim()
      const href = secondary.trim()
      if (!text || !href) return false
      doc.title = text
      doc.href = href
      syncStateAfterEdit(doc, '已修改链接文档。')
      return true
    },
  })
}

function startImageInlineEdit(doc, node) {
  openInlineAssetEditor({
    title: '编辑图片',
    primaryLabel: '图片地址',
    primaryValue: node.getAttribute('src') || '',
    secondaryLabel: '图片说明',
    secondaryValue: node.getAttribute('alt') || '',
    onSave: ({ primary, secondary }) => {
      const src = primary.trim()
      const alt = secondary.trim()
      if (!src) return false

      if (doc.meta?.inlineHtmlOverride) {
        node.setAttribute('src', src)
        node.setAttribute('alt', alt)
        const figcaption = node.parentElement?.querySelector('figcaption')
        if (figcaption) figcaption.textContent = alt
        commitInlineHtmlDoc(doc)
        return true
      }

      const blockIndex = Number(node.closest('[data-block-index]')?.dataset.blockIndex)
      if (!Number.isFinite(blockIndex)) return false
      const block = doc.content[blockIndex]
      if (!block || block.type !== 'image') return false
      block.src = src
      block.alt = alt
      block.caption = alt
      syncStateAfterEdit(doc, '已修改图片内容。')
      return true
    },
  })
}

async function replaceSelectedImageAsset(doc, node) {
  const file = els.editorUploadInput?.files?.[0]
  if (!file) {
    setUploadStatus('请先在右侧上传区选择一张图片，再点“替换当前图片”。', 'error')
    return
  }
  if (!String(file.type || '').startsWith('image/')) {
    setUploadStatus('当前替换图片只支持选择图片文件。', 'error')
    return
  }
  if (!canUseRemoteSave()) {
    setUploadStatus('本地 file:// 预览无法上传。部署到 Cloudflare Pages 后，管理员登录即可替换图片。', 'error')
    return
  }

  setUploadStatus('正在上传并替换图片...', 'saving')
  const formData = new FormData()
  formData.append('file', file)

  try {
    const token = getRemoteAdminToken()
    const res = await fetch('./api/admin/upload', {
      method: 'POST',
      headers: {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || '上传失败')
    }
    if (!data.url) {
      throw new Error('上传成功，但没有返回图片地址')
    }

    if (doc.meta?.inlineHtmlOverride) {
      node.setAttribute('src', data.url)
      node.setAttribute('alt', file.name || '图片')
      const figcaption = node.parentElement?.querySelector('figcaption')
      if (figcaption) {
        figcaption.textContent = file.name || '图片'
      }
      if (els.editorUploadInput) {
        els.editorUploadInput.value = ''
      }
      setUploadStatus('图片已替换，记得点击顶部“保存更新”。', 'saved')
      commitInlineHtmlDoc(doc)
      return
    }

    const blockIndex = Number(node.closest('[data-block-index]')?.dataset.blockIndex)
    if (!Number.isFinite(blockIndex)) {
      throw new Error('未找到当前图片块')
    }
    const block = doc.content[blockIndex]
    if (!block || block.type !== 'image') {
      throw new Error('当前选中的不是图片块')
    }
    block.src = data.url
    block.alt = file.name || block.alt || '图片'
    block.caption = file.name || block.caption || '图片'
    if (els.editorUploadInput) {
      els.editorUploadInput.value = ''
    }
    setUploadStatus('图片已替换，记得点击顶部“保存更新”。', 'saved')
    syncStateAfterEdit(doc, '已替换当前图片。')
  } catch (error) {
    setUploadStatus(`替换失败：${error instanceof Error ? error.message : '未知错误'}`, 'error')
  }
}

function startFileInlineEdit(doc, node) {
  openInlineAssetEditor({
    title: '编辑文件按钮',
    primaryLabel: '按钮文字',
    primaryValue: node.textContent.trim(),
    secondaryLabel: '文件地址',
    secondaryValue: node.getAttribute('href') || '',
    onSave: ({ primary, secondary }) => {
      const text = primary.trim()
      const link = secondary.trim()
      if (!text || !link) return false

      if (doc.meta?.inlineHtmlOverride) {
        node.textContent = text
        node.setAttribute('href', link)
        commitInlineHtmlDoc(doc)
        return true
      }

      const blockIndex = Number(node.closest('[data-block-index]')?.dataset.blockIndex)
      if (!Number.isFinite(blockIndex)) return false
      const block = doc.content[blockIndex]
      if (!block || block.type !== 'file') return false
      block.text = text
      block.href = link
      syncStateAfterEdit(doc, '已修改文件内容。')
      return true
    },
  })
}

function appendInlineBlock(doc, type = 'p') {
  if (doc.meta?.inlineHtmlOverride) {
    const body = els.docContent.querySelector('#docBody')
    if (!body) return
    const node = document.createElement(type === 'h2' ? 'h2' : 'p')
    node.textContent = type === 'h2' ? '新小标题' : '新段落内容'
    body.appendChild(node)
    commitInlineHtmlDoc(doc)
    return
  }

  doc.content.push({
    type,
    text: type === 'h2' ? '新小标题' : '新段落内容',
  })
  state.activeBlockIndex = doc.content.length - 1
  syncStateAfterEdit(doc, '已在末尾新增内容块。')
}

function insertBlockAtDocEndAndEdit(doc, type = 'p') {
  if (!doc) return

  if (doc.meta?.inlineHtmlOverride) {
    const body = els.docContent.querySelector('#docBody')
    if (!body) return
    const node = document.createElement(type === 'h2' ? 'h2' : 'p')
    node.textContent = type === 'h2' ? '新小标题' : '新段落内容'
    body.appendChild(node)
    commitInlineHtmlDoc(doc)
    queueMicrotask(() => {
      const freshBody = els.docContent.querySelector('#docBody')
      const target = freshBody?.lastElementChild
      if (target) {
        startInlineEdit(doc, target)
      }
    })
    return
  }

  const nextBlock = {
    type,
    text: type === 'h2' ? '新小标题' : '新段落内容',
  }
  doc.content.push(nextBlock)
  const blockIndex = doc.content.length - 1
  rememberPendingFocusTarget({
    docId: doc.id,
    blockIndex,
    listIndex: -1,
    mode: 'edit',
  })
  state.activeBlockIndex = blockIndex
  syncStateAfterEdit(doc, type === 'h2' ? '已在页面底部新增标题。' : '已在页面底部新增段落。')
}

function createTextBlockByType(type = 'p') {
  if (type === 'h2') return { type: 'h2', text: '新小标题' }
  if (type === 'blockquote') return { type: 'blockquote', text: '新引用内容' }
  if (type === 'ul') return { type: 'ul', items: ['新列表项'] }
  if (type === 'ol') return { type: 'ol', items: ['新列表项'] }
  return { type: 'p', text: '新段落内容' }
}

function getBlockDefaultEditMessage(type = 'p', location = '当前块下方') {
  const typeName =
    type === 'h2'
      ? '标题'
      : type === 'blockquote'
        ? '引用'
        : type === 'ul'
          ? '无序列表'
          : type === 'ol'
            ? '有序列表'
            : '段落'
  return `已在${location}新增${typeName}。`
}

function getBlockTypeName(type = 'p') {
  if (type === 'h2') return '标题'
  if (type === 'blockquote') return '引用'
  if (type === 'ul') return '无序列表'
  if (type === 'ol') return '有序列表'
  return '段落'
}

function getEditableHtmlTagForBlockType(type = 'p') {
  if (type === 'h2') return 'h2'
  if (type === 'blockquote') return 'blockquote'
  if (type === 'ul' || type === 'ol') return type
  return 'p'
}

function isEmptyEditableBlock(doc, blockIndex) {
  const block = doc?.content?.[blockIndex]
  return !!block && (block.type === 'p' || block.type === 'blockquote') && !String(block.text || block.html || '').trim()
}

function insertBlockAfterIndex(doc, blockIndex, type = 'p', options = {}) {
  if (!doc || !Number.isFinite(blockIndex)) return

  if (doc.meta?.inlineHtmlOverride) {
    const body = els.docContent.querySelector('#docBody')
    const referenceNode = body?.querySelector(`[data-block-index="${blockIndex}"]`)
    if (!body || !referenceNode) return
    const node = document.createElement(getEditableHtmlTagForBlockType(type))
    if (type === 'ul' || type === 'ol') {
      node.innerHTML = '<li>新列表项</li>'
    } else {
      node.textContent = createTextBlockByType(type).text
    }
    if (options.replaceEmpty && !referenceNode.textContent.trim()) {
      referenceNode.replaceWith(node)
    } else {
      referenceNode.insertAdjacentElement('afterend', node)
    }
    commitInlineHtmlDoc(doc)
    queueMicrotask(() => {
      const freshBody = els.docContent.querySelector('#docBody')
      const target = freshBody?.querySelector(`[data-block-index="${blockIndex + 1}"]`) || freshBody?.lastElementChild
      if (target) {
        startInlineEdit(doc, target)
      }
    })
    return
  }

  const nextBlock = createTextBlockByType(type)
  const targetIndex = options.replaceEmpty ? blockIndex : blockIndex + 1
  if (options.replaceEmpty) {
    doc.content[blockIndex] = nextBlock
  } else {
    doc.content.splice(blockIndex + 1, 0, nextBlock)
  }
  rememberPendingFocusTarget({
    docId: doc.id,
    blockIndex: targetIndex,
    listIndex: type === 'ul' || type === 'ol' ? 0 : -1,
    mode: 'edit',
  })
  state.activeBlockIndex = targetIndex
  syncStateAfterEdit(doc, options.replaceEmpty ? `已将空段落替换为${getBlockTypeName(type)}。` : getBlockDefaultEditMessage(type))
}

function insertInlineMediaBlockAfterIndex(doc, blockIndex, type = 'image', options = {}) {
  if (!doc || !Number.isFinite(blockIndex)) return

  if (doc.meta?.inlineHtmlOverride) {
    const body = els.docContent.querySelector('#docBody')
    const referenceNode = body?.querySelector(`[data-block-index="${blockIndex}"]`)
    if (!body || !referenceNode) return
    const node = document.createElement(type === 'image' ? 'figure' : 'p')
    if (type === 'image') {
      node.innerHTML = '<img class="editable-media" src="" alt="图片说明" /><figcaption>图片说明</figcaption>'
    } else {
      node.innerHTML = '<a class="file-link editable-link" href="#">查看文件</a>'
    }
    if (options.replaceEmpty && !referenceNode.textContent.trim()) {
      referenceNode.replaceWith(node)
    } else {
      referenceNode.insertAdjacentElement('afterend', node)
    }
    commitInlineHtmlDoc(doc)
    queueMicrotask(() => {
      const freshBody = els.docContent.querySelector('#docBody')
      const target =
        type === 'image'
          ? freshBody?.querySelector('figure:last-of-type img')
          : freshBody?.querySelector('.file-link:last-of-type')
      if (!target) return
      if (type === 'image') {
        startImageInlineEdit(doc, target)
      } else {
        startFileInlineEdit(doc, target)
      }
    })
    return
  }

  const nextBlock =
    type === 'image'
      ? { type: 'image', src: '', alt: '图片说明', caption: '图片说明' }
      : { type: 'file', href: '#', text: '查看文件' }
  const targetIndex = options.replaceEmpty ? blockIndex : blockIndex + 1
  if (options.replaceEmpty) {
    doc.content[blockIndex] = nextBlock
  } else {
    doc.content.splice(blockIndex + 1, 0, nextBlock)
  }
  rememberPendingFocusTarget({
    docId: doc.id,
    blockIndex: targetIndex,
    listIndex: -1,
    mode: 'select',
  })
  state.activeBlockIndex = targetIndex
  syncStateAfterEdit(doc, options.replaceEmpty ? (type === 'image' ? '已将空段落替换为图片。' : '已将空段落替换为附件。') : type === 'image' ? '已在当前块下方新增图片。' : '已在当前块下方新增附件。')

  setTimeout(() => {
    const freshDoc = getActiveDoc()
    const targetNode =
      type === 'image'
        ? els.docContent.querySelector(`[data-block-index="${targetIndex}"] img`)
        : els.docContent.querySelector(`[data-block-index="${targetIndex}"] .file-link`)
    if (!freshDoc || !targetNode) return
    if (type === 'image') {
      startImageInlineEdit(freshDoc, targetNode)
    } else {
      startFileInlineEdit(freshDoc, targetNode)
    }
  }, 0)
}

function insertInlineBlockAroundSelection(doc, position, type = 'p') {
  const selected = getSelectedInlineNode()
  if (!selected) {
    els.editStatus.textContent = '请先单击选中一个段落或标题。'
    return
  }

  if (doc.meta?.inlineHtmlOverride) {
    const node = document.createElement(type === 'h2' ? 'h2' : 'p')
    node.textContent = type === 'h2' ? '新小标题' : '新段落内容'
    if (position === 'before') {
      selected.before(node)
    } else {
      selected.after(node)
    }
    commitInlineHtmlDoc(doc)
    return
  }

  const blockIndex = Number(selected.dataset.blockIndex)
  if (!Number.isFinite(blockIndex)) return
  const nextBlock = {
    type,
    text: type === 'h2' ? '新小标题' : '新段落内容',
  }
  const insertIndex = position === 'before' ? blockIndex : blockIndex + 1
  doc.content.splice(insertIndex, 0, nextBlock)
  state.activeBlockIndex = insertIndex
  syncStateAfterEdit(doc, `已在当前${position === 'before' ? '上方' : '下方'}新增内容块。`)
}

function deleteSelectedInlineBlock(doc) {
  const selected = getSelectedInlineNode()
  if (!selected) {
    els.editStatus.textContent = '请先单击选中一个段落或标题。'
    return
  }
  const allowDelete = window.confirm('确定删除当前选中的内容块吗？')
  if (!allowDelete) return

  if (selected.tagName.toLowerCase() === 'a') {
    if (selected.classList.contains('file-link')) {
      deleteSelectedFile(doc, selected)
      return
    }
    deleteSelectedLink(doc, selected)
    return
  }

  if (selected.tagName.toLowerCase() === 'img') {
    deleteSelectedImage(doc, selected)
    return
  }

  if (doc.meta?.inlineHtmlOverride) {
    selected.remove()
    commitInlineHtmlDoc(doc)
    return
  }

  const blockIndex = Number(selected.dataset.blockIndex)
  if (!Number.isFinite(blockIndex)) return
  doc.content.splice(blockIndex, 1)
  state.activeBlockIndex = Math.max(0, blockIndex - 1)
  state.activeEditNodeId = ''
  removeInlineNodeToolbar()
  syncStateAfterEdit(doc, '已删除当前段落。')
}

function deleteSelectedLink(doc, node) {
  if (doc.meta?.inlineHtmlOverride) {
    node.remove()
    commitInlineHtmlDoc(doc)
    return
  }

  const blockIndex = Number(node.closest('[data-block-index]')?.dataset.blockIndex)
  if (!Number.isFinite(blockIndex)) return
  const block = doc.content[blockIndex]
  if (!block || typeof block.text !== 'string') return
  block.text = block.text.replace(/\[([^\]]+)\]\(([^)]+)\)/, '')
  state.activeEditNodeId = ''
  removeInlineNodeToolbar()
  syncStateAfterEdit(doc, '已删除链接。')
}

function deleteSelectedImage(doc, node) {
  if (doc.meta?.inlineHtmlOverride) {
    node.parentElement?.remove()
    commitInlineHtmlDoc(doc)
    return
  }

  const blockIndex = Number(node.closest('[data-block-index]')?.dataset.blockIndex)
  if (!Number.isFinite(blockIndex)) return
  doc.content.splice(blockIndex, 1)
  state.activeEditNodeId = ''
  removeInlineNodeToolbar()
  syncStateAfterEdit(doc, '已删除图片。')
}

function deleteSelectedFile(doc, node) {
  if (doc.meta?.inlineHtmlOverride) {
    node.closest('[data-block-index]')?.remove()
    commitInlineHtmlDoc(doc)
    return
  }

  const blockIndex = Number(node.closest('[data-block-index]')?.dataset.blockIndex)
  if (!Number.isFinite(blockIndex)) return
  doc.content.splice(blockIndex, 1)
  state.activeEditNodeId = ''
  removeInlineNodeToolbar()
  syncStateAfterEdit(doc, '已删除文件按钮。')
}

function commitInlineHtmlDoc(doc) {
  const body = els.docContent.querySelector('#docBody')
  if (!body) return
  removeInlineNodeToolbar()
  removeInlineContextMenu()
  doc.meta = {
    ...(doc.meta || {}),
    inlineHtmlOverride: sanitizeEditorArtifacts(body.innerHTML),
  }
  state.activeEditNodeId = ''
  syncStateAfterEdit(doc, '已保存当前页面修改。')
}

function attachInlineNodeToolbar(node) {
  const body = els.docContent.querySelector('#docBody')
  if (!body || !node || !state.editMode) return
  const tag = node.tagName.toLowerCase()
  const quickAdd = document.createElement('button')
  quickAdd.className = 'inline-quick-add'
  quickAdd.id = 'inlineQuickAdd'
  quickAdd.type = 'button'
  quickAdd.textContent = '+'
  quickAdd.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    insertInlineBlockAroundSelection(doc, 'after', 'p')
  })
  document.body.appendChild(quickAdd)

  const toolbar = document.createElement('div')
  toolbar.className = 'inline-node-toolbar'
  toolbar.id = 'inlineNodeToolbar'
  toolbar.innerHTML =
    tag === 'a' && node.classList.contains('file-link')
      ? `
        <button class="inline-node-tool" data-inline-tool="edit-file" type="button">编辑文件</button>
        <button class="inline-node-tool danger" data-inline-tool="delete" type="button">删除文件</button>
      `
      : tag === 'a'
      ? `
        <button class="inline-node-tool" data-inline-tool="edit-link" type="button">编辑链接</button>
        <button class="inline-node-tool" data-inline-tool="unlink" type="button">去掉链接</button>
        <button class="inline-node-tool danger" data-inline-tool="delete" type="button">删除链接</button>
      `
      : tag === 'img'
        ? `
          <button class="inline-node-tool" data-inline-tool="edit-image" type="button">编辑图片</button>
          <button class="inline-node-tool" data-inline-tool="replace-image" type="button">替换当前图片</button>
          <button class="inline-node-tool danger" data-inline-tool="delete" type="button">删除图片</button>
        `
      : `
          <button class="inline-node-tool" data-inline-tool="before-p" type="button">上加段落</button>
          <button class="inline-node-tool" data-inline-tool="after-p" type="button">下加段落</button>
          <button class="inline-node-tool" data-inline-tool="after-h2" type="button">下加标题</button>
          <button class="inline-node-tool" data-inline-tool="after-image" type="button">下加图片</button>
          <button class="inline-node-tool" data-inline-tool="after-file" type="button">下加附件</button>
          <button class="inline-node-tool danger" data-inline-tool="delete" type="button">删除</button>
        `
  document.body.appendChild(toolbar)

  const nodeRect = node.getBoundingClientRect()
  const bodyRect = document.body.getBoundingClientRect()
  const topBase = Math.max(window.scrollY + nodeRect.bottom + 8, window.scrollY + 96)
  const leftBase = Math.min(
    window.scrollX + nodeRect.left,
    window.scrollX + window.innerWidth - 360
  )
  toolbar.style.top = `${topBase}px`
  toolbar.style.left = `${Math.max(window.scrollX + 24, leftBase)}px`
  quickAdd.style.top = `${topBase + 56}px`
  quickAdd.style.left = `${Math.max(window.scrollX + 24, window.scrollX + nodeRect.left)}px`

  toolbar.querySelector('[data-inline-tool="before-p"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    insertInlineBlockAroundSelection(doc, 'before', 'p')
  })
  toolbar.querySelector('[data-inline-tool="after-p"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    insertInlineBlockAroundSelection(doc, 'after', 'p')
  })
  toolbar.querySelector('[data-inline-tool="after-h2"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    insertInlineBlockAroundSelection(doc, 'after', 'h2')
  })
  toolbar.querySelector('[data-inline-tool="after-image"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    insertInlineMediaBlockAroundSelection(doc, 'after', 'image')
  })
  toolbar.querySelector('[data-inline-tool="after-file"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    insertInlineMediaBlockAroundSelection(doc, 'after', 'file')
  })
  toolbar.querySelector('[data-inline-tool="delete"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    deleteSelectedInlineBlock(doc)
  })
  toolbar.querySelector('[data-inline-tool="edit-link"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    startLinkInlineEdit(doc, node)
  })
  toolbar.querySelector('[data-inline-tool="unlink"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    stripLinkKeepText(doc, node)
  })
  toolbar.querySelector('[data-inline-tool="edit-image"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    startImageInlineEdit(doc, node)
  })
  toolbar.querySelector('[data-inline-tool="replace-image"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    replaceSelectedImageAsset(doc, node)
  })
  toolbar.querySelector('[data-inline-tool="edit-file"]')?.addEventListener('click', () => {
    const doc = getActiveDoc()
    if (!doc) return
    startFileInlineEdit(doc, node)
  })
}

function sanitizeEditorArtifacts(html = '') {
  const template = document.createElement('template')
  template.innerHTML = html
  template.content.querySelectorAll('#inlineNodeToolbar, #inlineQuickAdd, #inlineContextMenu, .inline-node-toolbar, .inline-quick-add, .inline-context-menu').forEach((node) => node.remove())
  template.content.querySelectorAll('.inline-selected, .editable-active, .inline-editing').forEach((node) => {
    node.classList.remove('inline-selected', 'editable-active', 'inline-editing')
    if (!node.className) {
      node.removeAttribute('class')
    }
  })
  return template.innerHTML
}

function removeInlineNodeToolbar() {
  document.querySelector('#inlineNodeToolbar')?.remove()
  document.querySelector('#inlineQuickAdd')?.remove()
}

function insertInlineMediaBlockAroundSelection(doc, position, type = 'image') {
  const selected = getSelectedInlineNode()
  if (!selected) {
    els.editStatus.textContent = '请先单击选中一个段落，再插入图片或附件。'
    return
  }
  if (doc.meta?.inlineHtmlOverride) {
    const node = document.createElement(type === 'image' ? 'figure' : 'p')
    if (type === 'image') {
      node.innerHTML = '<img class="editable-media" src="" alt="图片说明" /><figcaption>图片说明</figcaption>'
    } else {
      node.innerHTML = '<a class="file-link editable-link" href="#">查看文件</a>'
    }
    if (position === 'before') {
      selected.before(node)
    } else {
      selected.after(node)
    }
    commitInlineHtmlDoc(doc)
    if (type === 'image') {
      const target = node.querySelector('img')
      if (target) startImageInlineEdit(doc, target)
    } else {
      const target = node.querySelector('a')
      if (target) startFileInlineEdit(doc, target)
    }
    return
  }

  const blockIndex = Number(selected.dataset.blockIndex)
  if (!Number.isFinite(blockIndex)) return
  const nextBlock =
    type === 'image'
      ? { type: 'image', src: '', alt: '图片说明', caption: '图片说明' }
      : { type: 'file', href: '#', text: '查看文件' }
  const insertIndex = position === 'before' ? blockIndex : blockIndex + 1
  doc.content.splice(insertIndex, 0, nextBlock)
  state.activeBlockIndex = insertIndex
  syncStateAfterEdit(doc, type === 'image' ? '已在当前块下方新增图片块。' : '已在当前块下方新增附件块。')

  setTimeout(() => {
    const freshDoc = getActiveDoc()
    const targetNode =
      type === 'image'
        ? els.docContent.querySelector(`[data-block-index="${insertIndex}"] img`)
        : els.docContent.querySelector(`[data-block-index="${insertIndex}"] .file-link`)
    if (!freshDoc || !targetNode) return
    if (type === 'image') {
      startImageInlineEdit(freshDoc, targetNode)
    } else {
      startFileInlineEdit(freshDoc, targetNode)
    }
  }, 0)
}

function openInlineAssetEditor({
  title = '编辑内容',
  primaryLabel = '主内容',
  primaryValue = '',
  secondaryLabel = '附加内容',
  secondaryValue = '',
  secondaryVisible = true,
  onSave,
}) {
  if (!els.inlineAssetEditor || !els.inlineAssetPrimary || !els.inlineAssetSave) return
  closeInlineAssetEditor()

  els.inlineAssetEditorTitle.textContent = title
  els.inlineAssetPrimaryLabel.textContent = primaryLabel
  els.inlineAssetPrimary.value = primaryValue
  els.inlineAssetSecondaryLabel.textContent = secondaryLabel
  els.inlineAssetSecondary.value = secondaryValue
  els.inlineAssetSecondaryField.classList.toggle('hidden', !secondaryVisible)
  els.inlineAssetEditor.classList.remove('hidden')

  const finish = () => {
    els.inlineAssetEditor.classList.add('hidden')
    els.inlineAssetSave.removeEventListener('click', handleSave)
    els.inlineAssetPrimary.removeEventListener('keydown', onKeyDown)
    els.inlineAssetSecondary.removeEventListener('keydown', onKeyDown)
    state.inlineAssetCleanup = null
  }

  const handleSave = () => {
    const saved = onSave?.({
      primary: els.inlineAssetPrimary.value,
      secondary: els.inlineAssetSecondary.value,
    })
    if (saved === false) return
    finish()
  }

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      finish()
      return
    }
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey || event.target === els.inlineAssetPrimary)) {
      event.preventDefault()
      handleSave()
    }
  }

  els.inlineAssetSave.addEventListener('click', handleSave)
  els.inlineAssetPrimary.addEventListener('keydown', onKeyDown)
  els.inlineAssetSecondary.addEventListener('keydown', onKeyDown)
  state.inlineAssetCleanup = finish
  queueMicrotask(() => els.inlineAssetPrimary.focus())
}

function closeInlineAssetEditor() {
  if (typeof state.inlineAssetCleanup === 'function') {
    const cleanup = state.inlineAssetCleanup
    cleanup()
    return
  }
  els.inlineAssetEditor?.classList.add('hidden')
}

function escapeInlinePlainText(value = '') {
  return String(value).replace(/([\\`*_[\](){#+\-.!|}])/g, '\\$1')
}

function serializeInlineRichText(value = '') {
  const template = document.createElement('template')
  template.innerHTML = value

  const walk = (current) => {
    if (current.nodeType === Node.TEXT_NODE) {
      return escapeInlinePlainText(current.textContent || '')
    }
    if (current.nodeType !== Node.ELEMENT_NODE) {
      return ''
    }

    const el = current
    const inner = [...el.childNodes].map(walk).join('')
    const tag = el.tagName.toLowerCase()

    if (tag === 'br') return '\n'
    if (tag === 'strong' || tag === 'b') return `**${inner}**`
    if (tag === 'a') return `[${inner}](${el.getAttribute('href') || '#'})`
    if (tag === 'img') return `![${el.getAttribute('alt') || ''}](${el.getAttribute('src') || ''})`
    if (el.classList.contains('inline-red')) return `{{red:${inner}}}`
    if (tag === 'mark' || el.classList.contains('inline-highlight')) return `{{mark:${inner}}}`

    return inner
  }

  return [...template.content.childNodes].map(walk).join('').trim()
}

function removeInlineTextToolbar() {
  document.querySelector('#inlineTextToolbar')?.remove()
  if (typeof state.inlineTextToolbarCleanup === 'function') {
    const cleanup = state.inlineTextToolbarCleanup
    state.inlineTextToolbarCleanup = null
    cleanup()
  }
}

function selectionInsideNode(node) {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return false
  const range = selection.getRangeAt(0)
  return node.contains(range.commonAncestorContainer)
}

function restoreSelectionRange(range) {
  const selection = window.getSelection()
  if (!selection || !range) return
  selection.removeAllRanges()
  selection.addRange(range)
}

function wrapSelectionWithNode(nodeName, className = '', attrs = {}) {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return false
  const range = selection.getRangeAt(0)
  const wrapper = document.createElement(nodeName)
  if (className) wrapper.className = className
  Object.entries(attrs).forEach(([key, value]) => {
    if (value != null && value !== '') wrapper.setAttribute(key, value)
  })
  wrapper.appendChild(range.extractContents())
  range.insertNode(wrapper)
  const nextRange = document.createRange()
  nextRange.selectNodeContents(wrapper)
  restoreSelectionRange(nextRange)
  return true
}

function openInlineTextLinkEditor() {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return
  const savedRange = selection.getRangeAt(0).cloneRange()
  const selectedText = selection.toString().trim()
  const anchorNode = selection.anchorNode?.nodeType === Node.ELEMENT_NODE
    ? selection.anchorNode.closest?.('a')
    : selection.anchorNode?.parentElement?.closest?.('a')
  const focusNode = selection.focusNode?.nodeType === Node.ELEMENT_NODE
    ? selection.focusNode.closest?.('a')
    : selection.focusNode?.parentElement?.closest?.('a')
  const activeLink = anchorNode && anchorNode === focusNode ? anchorNode : null
  openInlineAssetEditor({
    title: activeLink ? '编辑文字链接' : '插入文字链接',
    primaryLabel: '链接文字',
    primaryValue: activeLink?.textContent?.trim() || selectedText,
    secondaryLabel: '链接地址',
    secondaryValue: activeLink?.getAttribute('href') || '',
    onSave: ({ primary, secondary }) => {
      const text = primary.trim()
      const href = secondary.trim()
      if (!text || !href) return false
      restoreSelectionRange(savedRange)
      if (activeLink) {
        activeLink.textContent = text
        activeLink.setAttribute('href', href)
        queueMicrotask(updateInlineTextToolbar)
        return true
      }
      if (selection.toString().trim() !== text) {
        document.execCommand('insertText', false, text)
        const freshSelection = window.getSelection()
        if (!freshSelection || freshSelection.rangeCount === 0) return true
        const range = freshSelection.getRangeAt(0)
        range.setStart(range.startContainer, Math.max(0, range.startOffset - text.length))
        restoreSelectionRange(range)
      }
      if (typeof document.execCommand === 'function') {
        document.execCommand('createLink', false, href)
      } else {
        wrapSelectionWithNode('a', '', { href })
      }
      queueMicrotask(updateInlineTextToolbar)
      return true
    },
  })
}

function transformActiveEditingBlock(targetType = 'p') {
  const node = state.activeEditingNode
  const doc = getActiveDoc()
  if (!node || !doc) return
  const currentTag = node.tagName.toLowerCase()
  const allowed = new Set(['p', 'h2', 'blockquote', 'ul', 'ol'])
  if (!allowed.has(targetType)) return
  const currentBlockIndex = Number(node.dataset.blockIndex)
  if (!Number.isFinite(currentBlockIndex)) return
  const block = doc.content[currentBlockIndex]
  if (!block) return

  if (currentTag === 'li' && (targetType === 'ul' || targetType === 'ol') && (block.type === 'ul' || block.type === 'ol')) {
    block.type = targetType
    syncStateAfterEdit(doc, targetType === 'ul' ? '已切换为无序列表。' : '已切换为有序列表。')
    return
  }
  if (!new Set(['p', 'h2', 'blockquote']).has(currentTag) && !(currentTag === 'li' && (block.type === 'ul' || block.type === 'ol'))) return
  if (currentTag === targetType) return

  if (doc.meta?.inlineHtmlOverride) {
    const replacement = document.createElement(targetType === 'ul' || targetType === 'ol' ? targetType : targetType)
    if (targetType === 'ul' || targetType === 'ol') {
      const li = document.createElement('li')
      li.innerHTML = node.innerHTML
      replacement.appendChild(li)
    } else {
      replacement.innerHTML = node.innerHTML
    }
    for (const attr of [...node.attributes]) {
      replacement.setAttribute(attr.name, attr.value)
    }
    replacement.dataset.blockType = targetType
    node.replaceWith(replacement)
    state.activeEditingNode = replacement
    commitInlineHtmlDoc(doc)
    queueMicrotask(() => startInlineEdit(doc, replacement))
    return
  }

  if (targetType === 'ul' || targetType === 'ol') {
    const sourceText = typeof block.text === 'string' ? block.text : node.textContent.trim()
    block.type = targetType
    block.items = [sourceText]
    delete block.text
    delete block.html
    syncStateAfterEdit(doc, targetType === 'ul' ? '已切换为无序列表。' : '已切换为有序列表。')
    return
  }

  if (!['p', 'h2', 'blockquote', 'ul', 'ol'].includes(block.type)) return
  if ((block.type === 'ul' || block.type === 'ol') && currentTag === 'li') {
    const listIndex = Number(node.dataset.listIndex)
    const sourceText = Number.isFinite(listIndex) ? block.items?.[listIndex] || node.textContent.trim() : node.textContent.trim()
    block.type = targetType
    block.text = sourceText
    block.html = ''
    delete block.items
    syncStateAfterEdit(
      doc,
      targetType === 'h2' ? '已切换为标题块。' : targetType === 'blockquote' ? '已切换为引用块。' : '已切换为正文块。'
    )
    return
  }

  block.type = targetType
  syncStateAfterEdit(
    doc,
    targetType === 'h2' ? '已切换为标题块。' : targetType === 'blockquote' ? '已切换为引用块。' : '已切换为正文块。'
  )
}

function updateInlineTextToolbar() {
  removeInlineTextToolbar()
  const node = state.activeEditingNode
  if (!node || !selectionInsideNode(node)) return
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) return
  const range = selection.getRangeAt(0)
  const rect = range.getBoundingClientRect()
  if (!rect || (!rect.width && !rect.height)) return

  const toolbar = document.createElement('div')
  toolbar.className = 'inline-text-toolbar'
  toolbar.id = 'inlineTextToolbar'
  toolbar.innerHTML = `
    <button class="inline-text-tool" data-inline-text-tool="bold" type="button">加粗</button>
    <button class="inline-text-tool" data-inline-text-tool="red" type="button">红色</button>
    <button class="inline-text-tool" data-inline-text-tool="mark" type="button">高亮</button>
    <button class="inline-text-tool" data-inline-text-tool="link" type="button">链接</button>
    <button class="inline-text-tool" data-inline-text-tool="heading" type="button">标题</button>
    <button class="inline-text-tool" data-inline-text-tool="paragraph" type="button">正文</button>
    <button class="inline-text-tool" data-inline-text-tool="quote" type="button">引用</button>
    <button class="inline-text-tool" data-inline-text-tool="ul" type="button">无序列表</button>
    <button class="inline-text-tool" data-inline-text-tool="ol" type="button">有序列表</button>
  `
  document.body.appendChild(toolbar)
  toolbar.style.top = `${Math.max(window.scrollY + 70, window.scrollY + rect.top - 54)}px`
  toolbar.style.left = `${Math.max(window.scrollX + 20, window.scrollX + rect.left)}px`

  toolbar.querySelectorAll('button').forEach((button) => {
    button.addEventListener('mousedown', (event) => event.preventDefault())
  })
  toolbar.querySelector('[data-inline-text-tool="bold"]')?.addEventListener('click', () => {
    if (typeof document.execCommand === 'function') {
      document.execCommand('bold')
    } else {
      wrapSelectionWithNode('strong')
    }
    queueMicrotask(updateInlineTextToolbar)
  })
  toolbar.querySelector('[data-inline-text-tool="red"]')?.addEventListener('click', () => {
    wrapSelectionWithNode('span', 'inline-red')
    queueMicrotask(updateInlineTextToolbar)
  })
  toolbar.querySelector('[data-inline-text-tool="mark"]')?.addEventListener('click', () => {
    wrapSelectionWithNode('mark', 'inline-highlight')
    queueMicrotask(updateInlineTextToolbar)
  })
  toolbar.querySelector('[data-inline-text-tool="link"]')?.addEventListener('click', () => {
    openInlineTextLinkEditor()
  })
  toolbar.querySelector('[data-inline-text-tool="heading"]')?.addEventListener('click', () => {
    transformActiveEditingBlock('h2')
  })
  toolbar.querySelector('[data-inline-text-tool="paragraph"]')?.addEventListener('click', () => {
    transformActiveEditingBlock('p')
  })
  toolbar.querySelector('[data-inline-text-tool="quote"]')?.addEventListener('click', () => {
    transformActiveEditingBlock('blockquote')
  })
  toolbar.querySelector('[data-inline-text-tool="ul"]')?.addEventListener('click', () => {
    transformActiveEditingBlock('ul')
  })
  toolbar.querySelector('[data-inline-text-tool="ol"]')?.addEventListener('click', () => {
    transformActiveEditingBlock('ol')
  })

  state.inlineTextToolbarCleanup = () => {
    document.removeEventListener('selectionchange', updateInlineTextToolbar)
  }
}

function startContentEditableSession({ node, onSave, multiline = true, richFormatting = true }) {
  if (!node || node.dataset.inlineEditing === 'true') return
  removeInlineTextToolbar()
  const original = node.textContent
  const originalHtml = node.innerHTML
  node.dataset.inlineEditing = 'true'
  node.contentEditable = 'true'
  node.spellcheck = false
  node.classList.add('editable-active', 'inline-editing')
  state.activeEditingNode = node
  focusEditableNode(node)
  if (richFormatting) {
    document.addEventListener('selectionchange', updateInlineTextToolbar)
  }

  let finished = false

  const finish = (mode, afterSave) => {
    if (finished) return
    finished = true
    node.removeEventListener('keydown', onKeyDown)
    node.removeEventListener('blur', onBlur)
    node.contentEditable = 'false'
    node.classList.remove('inline-editing')
    delete node.dataset.inlineEditing
    removeInlineTextToolbar()
    state.activeEditingNode = null

    if (mode === 'cancel') {
      node.innerHTML = originalHtml
      node.classList.remove('editable-active')
      return
    }

    const saved = onSave(node.innerHTML, node.textContent)
    if (!saved) {
      node.innerHTML = originalHtml
    } else if (typeof afterSave === 'function') {
      afterSave()
    }
    node.classList.remove('editable-active')
  }

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      finish('cancel')
      return
    }
    if (
      event.key === '/' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.shiftKey &&
      (node.tagName.toLowerCase() === 'p' || node.tagName.toLowerCase() === 'blockquote')
    ) {
      const textContent = (node.textContent || '').trim()
      const blockIndex = Number(node.dataset.blockIndex)
      if (!textContent && Number.isFinite(blockIndex)) {
        event.preventDefault()
        finish('cancel')
        queueMicrotask(() => openInlineBlockInsertMenu(getActiveDoc(), blockIndex, node))
        return
      }
    }
    if (node.tagName.toLowerCase() === 'li' && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      const selection = window.getSelection()
      const range = selection && selection.rangeCount ? selection.getRangeAt(0) : null
      const textContent = node.textContent || ''
      const normalizedText = textContent.trim()
      const splitOffset = range && node.contains(range.startContainer) ? range.startOffset : textContent.length
      const beforeText = textContent.slice(0, splitOffset).trim()
      const afterText = textContent.slice(splitOffset).trim()
      const blockIndex = Number(node.dataset.blockIndex)
      const listIndex = Number(node.dataset.listIndex)
      if (!normalizedText) {
        finish('cancel')
        queueMicrotask(() => exitListItemToParagraph(blockIndex, listIndex))
        return
      }
      node.textContent = beforeText || textContent.trim()
      finish('save', () => {
        queueMicrotask(() => insertListItemAfterActiveBlock(afterText, blockIndex, listIndex, { startEdit: true }))
      })
      return
    }
    if (node.tagName.toLowerCase() === 'li' && event.key === 'Tab') {
      event.preventDefault()
      const blockIndex = Number(node.dataset.blockIndex)
      const listIndex = Number(node.dataset.listIndex)
      const delta = event.shiftKey ? -1 : 1
      finish('save', () => {
        queueMicrotask(() => updateListItemIndent(blockIndex, listIndex, delta))
      })
      return
    }
    if (!multiline && event.key === 'Enter') {
      event.preventDefault()
      finish('save')
      return
    }
    if (multiline && (event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      finish('save')
    }
  }

  const onBlur = () => {
    finish('save')
  }

  node.addEventListener('keydown', onKeyDown)
  node.addEventListener('blur', onBlur, { once: true })
}

function focusEditableNode(node) {
  node.focus()
  const selection = window.getSelection()
  if (!selection) return
  const range = document.createRange()
  range.selectNodeContents(node)
  range.collapse(false)
  selection.removeAllRanges()
  selection.addRange(range)
  queueMicrotask(updateInlineTextToolbar)
}

function insertListItemAfterActiveBlock(initialText = '', blockIndex = state.activeBlockIndex, listIndex = state.activeListIndex, options = {}) {
  const doc = getActiveDoc()
  if (!doc) return
  const index = Number(blockIndex)
  if (index < 0 || index >= doc.content.length) return
  const block = doc.content[index]
  if (!block || (block.type !== 'ul' && block.type !== 'ol')) return
  if (!Array.isArray(block.items)) {
    block.items = []
  }
  const safeListIndex = Number.isFinite(Number(listIndex)) ? Number(listIndex) : block.items.length - 1
  const currentItem = block.items[safeListIndex] || ''
  const indent = getListItemIndentData(currentItem).indent
  const nextText = applyListItemIndent(initialText || '新列表项', indent)
  block.items.splice(safeListIndex + 1, 0, nextText)
  rememberPendingFocusTarget({
    docId: doc.id,
    blockIndex: index,
    listIndex: safeListIndex + 1,
    mode: options.startEdit === false ? 'select' : 'edit',
  })
  syncStateAfterEdit(doc, '已新增下一条列表项。')
}

function updateListItemIndent(blockIndex, listIndex, delta = 1) {
  const doc = getActiveDoc()
  if (!doc) return
  const index = Number(blockIndex)
  const itemIndex = Number(listIndex)
  if (!Number.isFinite(index) || !Number.isFinite(itemIndex)) return
  const block = doc.content[index]
  if (!block || (block.type !== 'ul' && block.type !== 'ol') || !Array.isArray(block.items)) return
  const current = block.items[itemIndex] || ''
  const { indent, content } = getListItemIndentData(current)
  const nextIndent = Math.max(0, indent + Number(delta || 0))
  block.items[itemIndex] = applyListItemIndent(content || '新列表项', nextIndent)
  rememberPendingFocusTarget({
    docId: doc.id,
    blockIndex: index,
    listIndex: itemIndex,
    mode: 'edit',
  })
  syncStateAfterEdit(doc, delta > 0 ? '已增加列表层级。' : '已减少列表层级。')
}

function exitListItemToParagraph(blockIndex, listIndex) {
  const doc = getActiveDoc()
  if (!doc) return
  const index = Number(blockIndex)
  const itemIndex = Number(listIndex)
  if (!Number.isFinite(index) || !Number.isFinite(itemIndex)) return
  const block = doc.content[index]
  if (!block || (block.type !== 'ul' && block.type !== 'ol') || !Array.isArray(block.items)) return

  block.items.splice(itemIndex, 1)
  const nextBlock = { type: 'p', text: '新段落内容' }

  if (block.items.length === 0) {
    doc.content[index] = nextBlock
    rememberPendingFocusTarget({
      docId: doc.id,
      blockIndex: index,
      listIndex: -1,
      mode: 'edit',
    })
  } else {
    doc.content.splice(index + 1, 0, nextBlock)
    rememberPendingFocusTarget({
      docId: doc.id,
      blockIndex: index + 1,
      listIndex: -1,
      mode: 'edit',
    })
  }

  syncStateAfterEdit(doc, '已退出当前列表并新增正文段落。')
}

function editFirstLinkInDoc(doc) {
  const linkedBlock = doc.content.find((block) => typeof block.text === 'string' && /\[[^\]]+\]\(([^)]+)\)/.test(block.text))
  if (!linkedBlock) {
    openEditorDrawer(doc)
    els.editorLinkText.value = ''
    els.editorLinkHref.value = ''
    return
  }

  const match = linkedBlock.text.match(/\[([^\]]+)\]\(([^)]+)\)/)
  if (!match) return
  openEditorDrawer(doc)
  els.editorLinkText.value = match[1]
  els.editorLinkHref.value = match[2]
}

function getActiveDoc() {
  return state.docs.find((doc) => doc.id === state.activeId) || null
}

function openEditorDrawer(doc = getActiveDoc()) {
  if (!state.editMode) return
  if (!doc && !state.creationMode) return
  els.editorDrawer.classList.remove('hidden')
  if (state.creationMode) {
    populateCreationDrawer()
    return
  }
  populateEditorDrawer(doc)
}

function closeEditorDrawer() {
  state.creationMode = null
  els.editorDrawer.classList.add('hidden')
}

function populateCreationDrawer() {
  const baseCategory = getActiveDoc()?.category || state.categories[0]?.title || '文档目录'
  const isLink = state.creationMode === 'link'
  const isChild = state.creationMode === 'child'
  const parent = getActiveDoc()

  els.editorDrawerTitle.textContent = isLink
    ? '后台编辑面板 · 新增链接文档'
    : isChild
      ? '后台编辑面板 · 新增子文档'
      : '后台编辑面板 · 新增文档'
  els.editorDocTitle.value = ''
  els.editorDocType.value = isLink ? 'link' : 'page'
  els.editorDocCategory.value = baseCategory
  els.editorDocOrder.value = getNextOrder()
  els.editorDocVisible.value = 'true'
  els.editorDocSourceUrl.value = ''
  els.editorDocHref.value = ''
  els.editorDocTags.value = baseCategory
  els.editorDocHrefField?.classList.toggle('hidden', !isLink)
  els.editorBlockType.value = 'p'
  els.editorBlockTextLabel.textContent = '内容块正文'
  els.editorBlockText.value = isLink ? '' : (isChild && parent ? `这是《${parent.title}》的子文档。` : '请在这里输入正文内容。')
  els.editorLinkText.value = ''
  els.editorLinkHref.value = ''
}

function populateEditorDrawer(doc) {
  if (!state.editMode || !doc || !els.editorDrawer) return
  els.editorDrawer.classList.remove('hidden')
  els.editorDrawerTitle.textContent = `后台编辑面板 · ${doc.title}`
  els.editorDocTitle.value = doc.title || ''
  els.editorDocType.value = doc.type || 'page'
  els.editorDocCategory.value = doc.category || ''
  els.editorDocOrder.value = doc.order || 0
  els.editorDocVisible.value = String(doc.visible !== false)
  els.editorDocSourceUrl.value = doc.sourceUrl || ''
  els.editorDocHref.value = doc.href || ''
  els.editorDocTags.value = Array.isArray(doc.tags) ? doc.tags.join(', ') : ''
  els.editorDocHrefField?.classList.toggle('hidden', (doc.type || 'page') !== 'link')

  const activeBlock = doc.content?.[state.activeBlockIndex] || doc.content?.[0] || null
  const normalizedType = activeBlock?.type && ['p', 'h2', 'h3', 'blockquote', 'image', 'file'].includes(activeBlock.type) ? activeBlock.type : 'p'
  els.editorBlockType.value = normalizedType
  updateBlockEditorFields(activeBlock)

  populateLinkFields(doc)
}

function updateBlockEditorFields(block) {
  const type = els.editorBlockType.value
  if (type === 'image') {
    els.editorBlockTextLabel.textContent = '图片地址 | 说明文字（用 | 分隔）'
    els.editorBlockText.value = block?.type === 'image'
      ? `${block.src || ''} | ${block.caption || block.alt || ''}`.trim()
      : ''
    return
  }

  if (type === 'file') {
    els.editorBlockTextLabel.textContent = '文件地址 | 按钮文字（用 | 分隔）'
    els.editorBlockText.value = block?.type === 'file'
      ? `${block.href || ''} | ${block.text || '查看文件'}`.trim()
      : ''
    return
  }

  els.editorBlockTextLabel.textContent = '内容块正文'
  els.editorBlockText.value = block
    ? block.type === 'ul' || block.type === 'ol'
      ? (block.items || []).join('\n')
      : block.text || ''
    : ''
}

function populateLinkFields(doc) {
  const match = extractFirstMarkdownLink(doc)
  els.editorLinkText.value = match?.text || ''
  els.editorLinkHref.value = match?.href || ''
}

function extractFirstMarkdownLink(doc) {
  const linkedBlock = doc.content.find((block) => typeof block.text === 'string' && /\[([^\]]+)\]\(([^)]+)\)/.test(block.text))
  if (!linkedBlock) return null
  const match = linkedBlock.text.match(/\[([^\]]+)\]\(([^)]+)\)/)
  if (!match) return null
  return {
    block: linkedBlock,
    text: match[1],
    href: match[2],
    raw: match[0],
  }
}

function saveDocMetaFromDrawer() {
  if (state.creationMode) {
    createDocFromDrawer()
    return
  }

  const doc = getActiveDoc()
  if (!doc) return
  doc.title = els.editorDocTitle.value.trim() || doc.title
  doc.type = els.editorDocType.value
  doc.category = els.editorDocCategory.value.trim() || doc.category || '文档目录'
  doc.order = Number(els.editorDocOrder.value || doc.order || 0)
  doc.visible = els.editorDocVisible.value === 'true'
  doc.sourceUrl = els.editorDocSourceUrl.value.trim()
  doc.href = doc.type === 'link' ? els.editorDocHref.value.trim() : ''
  doc.tags = els.editorDocTags.value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
  if (doc.type === 'link') {
    doc.content = []
  } else if (!Array.isArray(doc.content)) {
    doc.content = []
  }
  normalizeDocOrders()
  syncStateAfterEdit(doc, '已保存文档信息。')
}

function createDocFromDrawer() {
  const title = els.editorDocTitle.value.trim()
  if (!title) {
    els.editStatus.textContent = '请先填写文档标题。'
    return
  }

  const type = els.editorDocType.value
  const timestamp = Date.now()
  const parent = state.creationMode === 'child' ? getActiveDoc() : null
  const category = els.editorDocCategory.value.trim() || parent?.category || state.categories[0]?.title || '文档目录'
  const content =
    type === 'link'
      ? []
      : [
          { type: 'h2', text: title },
          { type: 'p', text: els.editorBlockText.value.trim() || '请在这里输入正文内容。' },
        ]

  const doc = {
    id: `文档目录-${type === 'link' ? 'link' : toSlug(title, timestamp)}-${String(timestamp).slice(-6)}`,
    title,
    type,
    href: type === 'link' ? els.editorDocHref.value.trim() : '',
    visible: els.editorDocVisible.value === 'true',
    order: Number(els.editorDocOrder.value || getNextOrder()),
    slug: toSlug(title, timestamp),
    updatedAt: formatDate(new Date().toISOString()),
    tags: els.editorDocTags.value
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    sourceUrl: els.editorDocSourceUrl.value.trim(),
    content,
    category,
    meta: parent ? { parentId: parent.id } : {},
  }

  state.docs.push(doc)
  normalizeDocOrders()
  rebuildCategoriesFromDocs()
  renderTree()
  els.docCount.textContent = state.docs.length
  state.creationMode = null
  openDoc(doc.id)
  saveDraftData(false)
  els.editStatus.textContent = `已新增《${doc.title}》。`
}

function applyBlockFromDrawer() {
  const doc = getActiveDoc()
  if (!doc) return
  const text = els.editorBlockText.value.trim()
  const type = els.editorBlockType.value
  if (!text) return

  const block = doc.content[state.activeBlockIndex]
  const nextBlock = buildBlockFromDrawer(type, text)
  if (!nextBlock) return
  if (block) {
    doc.content[state.activeBlockIndex] = nextBlock
  } else {
    doc.content.push(nextBlock)
    state.activeBlockIndex = doc.content.length - 1
  }
  syncStateAfterEdit(doc, '已保存当前内容块。')
}

function addBlockFromDrawer() {
  const doc = getActiveDoc()
  if (!doc) return
  const text = els.editorBlockText.value.trim() || '新内容块'
  const type = els.editorBlockType.value
  const nextBlock = buildBlockFromDrawer(type, text)
  if (!nextBlock) return
  doc.content.push(nextBlock)
  state.activeBlockIndex = doc.content.length - 1
  syncStateAfterEdit(doc, '已新增内容块。')
}

function buildBlockFromDrawer(type, text) {
  if (type === 'image') {
    const [srcPart, captionPart = ''] = text.split('|')
    const src = srcPart?.trim()
    if (!src) return null
    const caption = captionPart.trim()
    return {
      type: 'image',
      src,
      alt: caption || '图片',
      caption,
    }
  }

  if (type === 'file') {
    const [hrefPart, textPart = '查看文件'] = text.split('|')
    const href = hrefPart?.trim()
    if (!href) return null
    return {
      type: 'file',
      href,
      text: textPart.trim() || '查看文件',
    }
  }

  return { type, text }
}

function applyLinkFromDrawer() {
  const doc = getActiveDoc()
  if (!doc) return
  const text = els.editorLinkText.value.trim()
  const href = els.editorLinkHref.value.trim()
  if (!text || !href) return

  const linkInfo = extractFirstMarkdownLink(doc)
  if (!linkInfo) {
    doc.content.push({ type: 'p', text: `[${text}](${href})` })
    state.activeBlockIndex = doc.content.length - 1
  } else {
    linkInfo.block.text = linkInfo.block.text.replace(linkInfo.raw, `[${text}](${href})`)
  }
  syncStateAfterEdit(doc, '已保存文档链接。')
}

function insertLinkIntoDoc() {
  const doc = getActiveDoc()
  if (!doc) return
  const text = els.editorLinkText.value.trim()
  const href = els.editorLinkHref.value.trim()
  if (!text || !href) return
  doc.content.push({ type: 'p', text: `[${text}](${href})` })
  state.activeBlockIndex = doc.content.length - 1
  syncStateAfterEdit(doc, '已插入新的链接内容。')
}

function deleteActiveDoc() {
  const doc = getActiveDoc()
  if (!doc) return
  const allowDelete = window.confirm(`确定删除《${doc.title}》吗？如果有子文档，也会一起删除。`)
  if (!allowDelete) return
  deleteDocById(doc.id)
}

function deleteDocById(docId) {
  const doc = state.docs.find((item) => item.id === docId)
  if (!doc) return
  const idsToDelete = new Set(getDescendantDocIds(doc.id))
  idsToDelete.add(doc.id)
  const nextDocs = state.docs.filter((item) => !idsToDelete.has(item.id))
  if (nextDocs.length === state.docs.length) return
  state.docs = nextDocs
  normalizeDocOrders()
  rebuildCategoriesFromDocs()
  renderTree()
  els.docCount.textContent = state.docs.length
  closeEditorDrawer()
  const fallbackId = state.docs[0]?.id || ''
  state.activeId = fallbackId
  if (fallbackId) {
    openDoc(fallbackId)
  } else {
    els.docView.classList.add('hidden')
    els.homeView.classList.remove('hidden')
  }
  saveDraftData(false)
  els.editStatus.textContent = idsToDelete.size > 1 ? `已删除《${doc.title}》及其子文档。` : `已删除《${doc.title}》。`
}

function getDescendantDocIds(parentId) {
  const directChildren = state.docs.filter((item) => String(item.meta?.parentId || '') === String(parentId || ''))
  const descendants = []
  directChildren.forEach((child) => {
    descendants.push(child.id)
    descendants.push(...getDescendantDocIds(child.id))
  })
  return descendants
}

function createNewDoc() {
  state.creationMode = 'page'
  openEditorDrawer(null)
}

function createNewLinkDoc() {
  state.creationMode = 'link'
  openEditorDrawer(null)
}

function createChildDoc() {
  if (!getActiveDoc()) {
    els.editStatus.textContent = '请先打开一个父文档，再新增子文档。'
    return
  }
  state.creationMode = 'child'
  openEditorDrawer(null)
}

function createChildDocFromTree(docId) {
  const targetDoc = state.docs.find((item) => item.id === docId)
  if (!targetDoc) return
  state.activeId = targetDoc.id
  state.creationMode = 'child'
  openEditorDrawer(null)
}

function moveActiveBlock(direction) {
  const doc = getActiveDoc()
  if (!doc) return
  const index = state.activeBlockIndex
  const targetIndex = index + direction
  if (index < 0 || targetIndex < 0 || targetIndex >= doc.content.length) return
  ;[doc.content[index], doc.content[targetIndex]] = [doc.content[targetIndex], doc.content[index]]
  state.activeBlockIndex = targetIndex
  syncStateAfterEdit(doc, '已调整当前块位置。')
}

function deleteActiveBlock() {
  const doc = getActiveDoc()
  if (!doc) return
  if (state.activeBlockIndex < 0 || state.activeBlockIndex >= doc.content.length) return
  const allowDelete = window.confirm('确定删除当前内容块吗？')
  if (!allowDelete) return
  doc.content.splice(state.activeBlockIndex, 1)
  state.activeBlockIndex = Math.max(0, state.activeBlockIndex - 1)
  syncStateAfterEdit(doc, '已删除当前块。')
}

function setUploadStatus(message, stateName = '') {
  if (!els.editorUploadStatus) return
  els.editorUploadStatus.textContent = message
  els.editorUploadStatus.dataset.state = stateName
}

function buildUploadedAssetBlock(upload) {
  const name = upload.name || '附件'
  const url = upload.url || ''
  if (!url) return null
  if (upload.kind === 'image' || String(upload.mime || '').startsWith('image/')) {
    return {
      type: 'image',
      src: url,
      alt: name,
      caption: name,
    }
  }
  return {
    type: 'file',
    href: url,
    text: name,
  }
}

function replaceSelectedPlaceholderWithUpload(doc, block) {
  const selected = getSelectedInlineNode()
  if (!selected || !doc || !block) return false

  const blockIndex = Number(selected.closest('[data-block-index]')?.dataset.blockIndex)
  if (!Number.isFinite(blockIndex)) return false
  const currentBlock = doc.content?.[blockIndex]
  if (!currentBlock) return false

  if (block.type === 'image' && currentBlock.type === 'image') {
    doc.content[blockIndex] = block
    state.activeBlockIndex = blockIndex
    return true
  }

  if (block.type === 'file' && currentBlock.type === 'file') {
    doc.content[blockIndex] = block
    state.activeBlockIndex = blockIndex
    return true
  }

  if (selected.tagName.toLowerCase() === 'img' && block.type === 'image') {
    doc.content[blockIndex] = block
    state.activeBlockIndex = blockIndex
    return true
  }

  if (selected.classList.contains('file-link') && block.type === 'file') {
    doc.content[blockIndex] = block
    state.activeBlockIndex = blockIndex
    return true
  }

  return false
}

async function uploadEditorAsset() {
  const doc = getActiveDoc()
  const file = els.editorUploadInput?.files?.[0]
  if (!doc) {
    setUploadStatus('请先打开一个文档，再上传文件。', 'error')
    return
  }
  if (!file) {
    setUploadStatus('请先选择要上传的文件。', 'error')
    return
  }
  if (!canUseRemoteSave()) {
    setUploadStatus('本地 file:// 预览无法上传。部署到 Cloudflare Pages 后，管理员登录即可上传并插入。', 'error')
    return
  }

  setUploadStatus('正在上传...', 'saving')
  const formData = new FormData()
  formData.append('file', file)

  try {
    const token = getRemoteAdminToken()
    const res = await fetch('./api/admin/upload', {
      method: 'POST',
      headers: {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || '上传失败')
    }
    const block = buildUploadedAssetBlock(data)
    if (!block) {
      throw new Error('上传成功，但未返回文件地址')
    }
    const replaced = replaceSelectedPlaceholderWithUpload(doc, block)
    if (!replaced) {
      doc.content.push(block)
      state.activeBlockIndex = doc.content.length - 1
    }
    if (els.editorUploadInput) {
      els.editorUploadInput.value = ''
    }
    setUploadStatus(replaced ? '上传成功，已替换当前占位内容。记得点击顶部“保存更新”。' : '上传成功，已插入当前文档。记得点击顶部“保存更新”。', 'saved')
    syncStateAfterEdit(
      doc,
      replaced
        ? data.kind === 'image'
          ? '已上传并替换当前图片。'
          : '已上传并替换当前附件。'
        : data.kind === 'image'
          ? '已上传并插入图片。'
          : '已上传并插入附件。'
    )
  } catch (error) {
    setUploadStatus(`上传失败：${error instanceof Error ? error.message : '未知错误'}`, 'error')
  }
}

function moveActiveDoc(direction) {
  if (!state.activeId) return
  moveDocById(state.activeId, direction)
}

function moveDocById(docId, direction) {
  const visibleDocs = [...state.docs].sort((a, b) => a.order - b.order)
  const index = visibleDocs.findIndex((doc) => doc.id === docId)
  const targetIndex = index + direction
  if (index < 0 || targetIndex < 0 || targetIndex >= visibleDocs.length) return

  const current = visibleDocs[index]
  const target = visibleDocs[targetIndex]
  const tempOrder = current.order
  current.order = target.order
  target.order = tempOrder
  normalizeDocOrders()
  rebuildCategoriesFromDocs()
  renderTree()
  els.docCount.textContent = state.docs.length
  openDoc(docId)
  saveDraftData(false)
}

function reorderDocsWithinSameParent(sourceId, targetId) {
  const sourceDoc = state.docs.find((doc) => doc.id === sourceId)
  const targetDoc = state.docs.find((doc) => doc.id === targetId)
  if (!sourceDoc || !targetDoc) return

  const parentId = String(sourceDoc.meta?.parentId || '')
  if (parentId !== String(targetDoc.meta?.parentId || '')) {
    els.editStatus.textContent = '当前仅支持同级文档之间拖动排序。'
    return
  }

  const siblingDocs = state.docs
    .filter((doc) => String(doc.meta?.parentId || '') === parentId)
    .sort((a, b) => a.order - b.order)

  const sourceIndex = siblingDocs.findIndex((doc) => doc.id === sourceId)
  const targetIndex = siblingDocs.findIndex((doc) => doc.id === targetId)
  if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return

  const [moved] = siblingDocs.splice(sourceIndex, 1)
  siblingDocs.splice(targetIndex, 0, moved)
  siblingDocs.forEach((doc, index) => {
    doc.order = (index + 1) * 10
  })

  normalizeDocOrders()
  rebuildCategoriesFromDocs()
  renderTree()
  els.docCount.textContent = state.docs.length
  openDoc(sourceId)
  saveDraftData(false)
  els.editStatus.textContent = '已通过拖拽调整目录顺序。记得点击“保存更新”同步到客户页面。'
}

function normalizeDocOrders() {
  const rootDocs = state.docs
    .filter((doc) => !String(doc.meta?.parentId || ''))
    .sort((a, b) => a.order - b.order)

  const assignOrders = (docs, parentId = '') => {
    docs
      .filter((doc) => String(doc.meta?.parentId || '') === String(parentId || ''))
      .sort((a, b) => a.order - b.order)
      .forEach((doc, index) => {
        doc.order = (index + 1) * 10
        assignOrders(docs, doc.id)
      })
  }

  rootDocs.forEach((doc, index) => {
    doc.order = (index + 1) * 10
    assignOrders(state.docs, doc.id)
  })
}

function getNextOrder() {
  return (state.docs.length + 1) * 10
}

function rebuildCategoriesFromDocs() {
  const grouped = new Map()
  state.docs
    .sort((a, b) => a.order - b.order)
    .forEach((doc) => {
      const category = doc.category || '文档目录'
      if (!grouped.has(category)) grouped.set(category, [])
      grouped.get(category).push({ ...doc })
    })

  state.categories = [...grouped.entries()].map(([title, items]) => ({
    title,
    items,
  }))
}

function buildEditableOutputData() {
  rebuildCategoriesFromDocs()
  return {
    site: state.site || { title: '客户文档中心' },
    navLinks: state.navLinks || buildDefaultNavLinks(),
    categories: state.categories.map((category) => ({
      title: category.title,
      items: category.items.map((doc) => ({
        id: doc.id,
        title: doc.title,
        type: doc.type || 'page',
        updatedAt: doc.updatedAt || formatDate(new Date().toISOString()),
        tags: Array.isArray(doc.tags) ? doc.tags : [],
        sourceUrl: doc.sourceUrl || '',
        visible: doc.visible !== false,
        order: doc.order || 0,
        slug: doc.slug || '',
        meta: doc.meta || {},
        ...(doc.type === 'link' ? { href: doc.href || '', content: [] } : { content: doc.content || [] }),
      })),
    })),
  }
}

function saveDraftData(showAlert = true) {
  setSaveIndicator('saving', '保存中...')
  const output = buildEditableOutputData()
  state.sourceData = JSON.parse(JSON.stringify(output))
  state.draftSnapshot = JSON.parse(JSON.stringify(output))
  try {
    localStorage.setItem('feishu-inline-docs-draft', JSON.stringify(output))
  } catch {
    // In restrictive local preview environments, persist in memory for this session.
  }
  setSaveIndicator('saved', '草稿已保存')
  updateHistoryButtons()
  if (showAlert) {
    window.alert('已保存本地草稿。刷新页面后仍可继续编辑。')
  }
}

async function saveDocumentChanges() {
  if (!state.editMode) return
  if (!canUseRemoteSave()) {
    saveDraftData(true)
    return
  }

  setSaveIndicator('saving', '正在同步线上文档...')
  const output = buildEditableOutputData()
  try {
    const token = getRemoteAdminToken()
    const res = await fetch('./api/admin/save', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(output),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || '线上保存失败')
    }
    state.sourceData = JSON.parse(JSON.stringify(output))
    state.draftSnapshot = JSON.parse(JSON.stringify(output))
    try {
      localStorage.removeItem('feishu-inline-docs-draft')
    } catch {
      // ignore
    }
    state.dirty = false
    setSaveIndicator('saved', '已成功更新线上文档')
    const versionText = data?.versionId ? ` 版本：${data.versionId.slice(0, 8)}${data?.versionCreatedAt ? ` · ${String(data.versionCreatedAt).slice(0, 19).replace('T', ' ')}` : ''}` : ''
    els.editStatus.textContent = `保存成功，客户刷新页面后即可看到最新内容。${versionText}`
  } catch (error) {
    saveDraftData(false)
    setSaveIndicator('error', '线上保存失败，已转存本地草稿')
    els.editStatus.textContent = `线上保存失败：${error instanceof Error ? error.message : '未知错误'}`
  }
}

async function openVersionHistory() {
  if (!els.versionModal || !els.versionList) return
  els.versionModal.classList.remove('hidden')
  els.versionModal.setAttribute('aria-hidden', 'false')
  els.versionList.innerHTML = '<div class="version-empty">正在读取版本记录...</div>'

  if (!canUseRemoteSave()) {
    els.versionList.innerHTML = '<div class="version-empty">本地 file:// 预览无法读取线上版本。部署到 Cloudflare Pages 后可使用。</div>'
    return
  }

  try {
    const token = getRemoteAdminToken()
    const res = await fetch('./api/admin/version', {
      headers: {
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || '版本读取失败')
    }
    renderVersionList(data.items || [])
  } catch (error) {
    els.versionList.innerHTML = `<div class="version-empty">版本读取失败：${escapeHtml(error instanceof Error ? error.message : '未知错误')}</div>`
  }
}

function closeVersionHistory() {
  els.versionModal?.classList.add('hidden')
  els.versionModal?.setAttribute('aria-hidden', 'true')
}

function renderVersionList(items) {
  if (!els.versionList) return
  if (!items.length) {
    els.versionList.innerHTML = '<div class="version-empty">暂无线上保存版本。</div>'
    return
  }

  els.versionList.innerHTML = items
    .map((item, index) => {
      const createdAt = String(item.created_at || '').slice(0, 19).replace('T', ' ')
      const shortId = String(item.id || '').slice(0, 8)
      return `
        <div class="version-item">
          <div>
            <strong>${index === 0 ? '最新版本' : `历史版本 ${index + 1}`}</strong>
            <span>${escapeHtml(createdAt || '未知时间')} · ${escapeHtml(shortId)}</span>
          </div>
          <button class="version-rollback-button" data-version-id="${escapeHtml(item.id || '')}" type="button">回滚到此版本</button>
        </div>
      `
    })
    .join('')

  els.versionList.querySelectorAll('[data-version-id]').forEach((button) => {
    button.addEventListener('click', () => rollbackToVersion(button.dataset.versionId || ''))
  })
}

async function rollbackToVersion(versionId) {
  if (!versionId) return
  const ok = window.confirm('确定要回滚到这个版本吗？当前线上内容会被该历史版本覆盖。')
  if (!ok) return

  setSaveIndicator('saving', '正在回滚版本...')
  try {
    const token = getRemoteAdminToken()
    const res = await fetch('./api/admin/rollback', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ versionId }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      throw new Error(data?.error || '回滚失败')
    }
    setSaveIndicator('saved', '已回滚线上版本')
    els.editStatus.textContent = `已回滚到版本 ${String(data.versionId || versionId).slice(0, 8)}。请刷新页面查看最新内容。`
    closeVersionHistory()
  } catch (error) {
    setSaveIndicator('error', '回滚失败')
    els.editStatus.textContent = `回滚失败：${error instanceof Error ? error.message : '未知错误'}`
  }
}

function restoreDraftData() {
  const draft = loadDraftData()
  if (!draft) {
    els.editStatus.textContent = '当前没有可恢复的本地草稿。'
    return
  }
  const mergedDraft = mergeDocsData(window.__DOCS_DATA__ || state.sourceData || { categories: [] }, draft)
  state.sourceData = JSON.parse(JSON.stringify(mergedDraft))
  state.site = mergedDraft.site || state.site
  state.navLinks = mergedDraft.navLinks || state.navLinks || buildDefaultNavLinks()
  state.categories = normalizeCategories(mergedDraft.categories || [])
  state.docs = state.categories.flatMap((category) =>
    category.items.map((doc) => ({ ...doc, category: category.title }))
  )
  renderTree()
  els.docCount.textContent = state.docs.length
  const nextId = state.activeId && state.docs.find((doc) => doc.id === state.activeId) ? state.activeId : getDefaultDocId()
  if (nextId) {
    openDoc(nextId)
  }
  state.dirty = true
  els.editStatus.textContent = '已恢复本地草稿。'
}

function clearDraftData() {
  state.draftSnapshot = null
  state.dirty = false
  try {
    localStorage.removeItem('feishu-inline-docs-draft')
  } catch {
    // ignore localStorage failures in preview mode
  }
  if (window.__DOCS_DATA__) {
    state.sourceData = JSON.parse(JSON.stringify(window.__DOCS_DATA__))
    state.site = state.sourceData.site || state.site
    state.navLinks = state.sourceData.navLinks || state.navLinks || buildDefaultNavLinks()
    state.categories = normalizeCategories(state.sourceData.categories || [])
    state.docs = state.categories.flatMap((category) =>
      category.items.map((doc) => ({ ...doc, category: category.title }))
    )
    renderTree()
    els.docCount.textContent = state.docs.length
    const nextId = state.activeId && state.docs.find((doc) => doc.id === state.activeId) ? state.activeId : getDefaultDocId()
    if (nextId) {
      openDoc(nextId)
    }
  }
  setSaveIndicator('saved', '已清空草稿')
  els.editStatus.textContent = '已清空本地草稿。'
}

function exportDocsJson() {
  const output = buildEditableOutputData()
  const blob = new Blob([JSON.stringify(output, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'docs.json'
  anchor.click()
  URL.revokeObjectURL(url)
}

function syncStateAfterEdit(doc, message = '') {
  if (!state.isApplyingHistory) {
    pushUndoSnapshot(state.sourceData)
  }
  doc.updatedAt = formatDate(new Date().toISOString())
  state.dirty = true
  rebuildCategoriesFromDocs()
  renderTree()
  els.docCount.textContent = state.docs.length
  state.sourceData = JSON.parse(JSON.stringify(buildEditableOutputData()))
  openDoc(doc.id)
  saveDraftData(false)
  if (message) {
    els.editStatus.textContent = `${message} 当前还有未发布修改，记得点击“保存更新”同步到客户页面。`
  } else {
    els.editStatus.textContent = '已保存当前修改，记得点击“保存更新”同步到客户页面。'
  }
}

function setSaveIndicator(status, text) {
  if (!els.saveIndicator) return
  els.saveIndicator.textContent = text
  els.saveIndicator.dataset.state = status
  els.saveIndicator.classList.remove('hidden')
  if (state.saveIndicatorTimer) {
    clearTimeout(state.saveIndicatorTimer)
  }
  if (status === 'saved') {
    state.saveIndicatorTimer = setTimeout(() => {
      els.saveIndicator.classList.add('hidden')
    }, 1800)
  }
}

function toggleEditMode() {
  if (state.editMode) {
    exitInlineEditMode()
  } else {
    enterInlineEditMode()
  }
}

function enterInlineEditMode() {
  state.editMode = true
  resetHistoryStacks()
  const draftData = loadDraftData()
  if (draftData?.categories?.length) {
    state.sourceData = JSON.parse(JSON.stringify(draftData))
    state.site = draftData.site || state.site
    state.dirty = true
  }
  rebuildDocsForCurrentMode()
  applyEditModeUi(true)
  updateEditModeUrl()
  const nextId = state.activeId && state.docs.find((doc) => doc.id === state.activeId) ? state.activeId : getHashId() || getDefaultDocId()
  if (nextId) {
    openDoc(nextId)
  }
  els.editStatus.textContent = '已进入后台编辑模式。双击标题、正文或左侧目录可直接编辑；可新增子文档、调整顺序，并保存本地草稿。'
}

function exitInlineEditMode() {
  state.editMode = false
  state.activeBlockIndex = -1
  state.activeListIndex = -1
  state.pendingFocusTarget = null
  removeInlineTextToolbar()
  resetHistoryStacks()
  closeEditorDrawer()
  rebuildDocsForCurrentMode()
  applyEditModeUi(true)
  updateEditModeUrl()
  const nextId = state.activeId && state.docs.find((doc) => doc.id === state.activeId) ? state.activeId : getHashId() || getDefaultDocId()
  if (nextId) {
    openDoc(nextId)
  }
}

init()
