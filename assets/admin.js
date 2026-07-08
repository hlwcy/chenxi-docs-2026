const state = {
  rawData: null,
  docs: [],
  filteredDocs: [],
  activeId: '',
  snapshots: [],
}

const els = {
  statusBox: document.querySelector('#simpleStatusBox'),
  docCount: document.querySelector('#simpleDocCount'),
  searchInput: document.querySelector('#simpleSearchInput'),
  typeFilter: document.querySelector('#simpleTypeFilter'),
  docList: document.querySelector('#simpleDocList'),
  emptyState: document.querySelector('#simpleEmptyState'),
  editor: document.querySelector('#simpleEditor'),
  currentType: document.querySelector('#simpleCurrentType'),
  titleInput: document.querySelector('#simpleTitleInput'),
  typeInput: document.querySelector('#simpleTypeInput'),
  categoryInput: document.querySelector('#simpleCategoryInput'),
  orderInput: document.querySelector('#simpleOrderInput'),
  slugInput: document.querySelector('#simpleSlugInput'),
  visibleInput: document.querySelector('#simpleVisibleInput'),
  hrefField: document.querySelector('#simpleHrefField'),
  hrefInput: document.querySelector('#simpleHrefInput'),
  sourceUrlInput: document.querySelector('#simpleSourceUrlInput'),
  tagsInput: document.querySelector('#simpleTagsInput'),
  contentField: document.querySelector('#simpleContentField'),
  contentInput: document.querySelector('#simpleContentInput'),
  previewTitle: document.querySelector('#simplePreviewTitle'),
  previewMeta: document.querySelector('#simplePreviewMeta'),
  previewBody: document.querySelector('#simplePreviewBody'),
  jsonPreview: document.querySelector('#simpleJsonPreview'),
  addPageButton: document.querySelector('#simpleAddPageButton'),
  addLinkButton: document.querySelector('#simpleAddLinkButton'),
  duplicateButton: document.querySelector('#simpleDuplicateButton'),
  deleteButton: document.querySelector('#simpleDeleteButton'),
  moveUpButton: document.querySelector('#simpleMoveUpButton'),
  moveDownButton: document.querySelector('#simpleMoveDownButton'),
  exportButton: document.querySelector('#simpleExportButton'),
  saveSnapshotButton: document.querySelector('#simpleSaveSnapshotButton'),
}

async function init() {
  state.rawData = await loadDocsData()
  state.docs = flattenDocs(state.rawData)
  normalizeOrders()
  state.filteredDocs = [...state.docs]

  bindEvents()
  renderDocList()
  renderJsonPreview()
  setStatus('当前为极简文档管理模式，可直接新增文档、添加链接、编辑内容和排序。')
}

async function loadDocsData() {
  const res = await fetch('./data/docs.json')
  return res.json()
}

function flattenDocs(data) {
  const docs = []
  let order = 10

  data.categories.forEach((category) => {
    category.items.forEach((item) => {
      docs.push({
        id: item.id,
        type: item.href ? 'link' : 'page',
        title: item.title || '未命名文档',
        category: category.title || '文档目录',
        slug: item.slug || toSlugValue(item.id),
        order: item.order || order,
        visible: item.visible !== false,
        href: item.href || '',
        sourceUrl: item.sourceUrl || '',
        updatedAt: item.updatedAt || '',
        tags: Array.isArray(item.tags) ? [...item.tags] : [],
        content: Array.isArray(item.content) ? structuredClone(item.content) : [],
      })
      order += 10
    })
  })

  return docs.sort((a, b) => a.order - b.order)
}

function bindEvents() {
  els.searchInput.addEventListener('input', applyFilters)
  els.typeFilter.addEventListener('change', applyFilters)

  ;[
    els.titleInput,
    els.typeInput,
    els.categoryInput,
    els.orderInput,
    els.slugInput,
    els.visibleInput,
    els.hrefInput,
    els.sourceUrlInput,
    els.tagsInput,
    els.contentInput,
  ].forEach((input) => {
    input.addEventListener('input', syncCurrentDocFromForm)
    input.addEventListener('change', syncCurrentDocFromForm)
  })

  els.addPageButton.addEventListener('click', () => createDoc('page'))
  els.addLinkButton.addEventListener('click', () => createDoc('link'))
  els.duplicateButton.addEventListener('click', duplicateCurrentDoc)
  els.deleteButton.addEventListener('click', deleteCurrentDoc)
  els.moveUpButton.addEventListener('click', () => moveCurrentDoc(-1))
  els.moveDownButton.addEventListener('click', () => moveCurrentDoc(1))
  els.exportButton.addEventListener('click', exportDocsJson)
  els.saveSnapshotButton.addEventListener('click', saveSnapshot)
}

function applyFilters() {
  const query = els.searchInput.value.trim().toLowerCase()
  const type = els.typeFilter.value

  state.filteredDocs = state.docs.filter((doc) => {
    const matchesType = type === 'all' || doc.type === type
    const matchesQuery =
      !query ||
      [doc.title, doc.category, doc.href, doc.sourceUrl, doc.tags.join(' '), doc.content.map((item) => item.text || '').join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(query)
    return matchesType && matchesQuery
  })

  renderDocList()
}

function renderDocList() {
  els.docCount.textContent = `${state.filteredDocs.length} 项`

  if (state.filteredDocs.length === 0) {
    els.docList.innerHTML = `<div class="admin-list-empty">当前没有匹配项。</div>`
    return
  }

  els.docList.innerHTML = state.filteredDocs
    .map((doc) => {
      const activeClass = doc.id === state.activeId ? ' active' : ''
      return `
        <button class="admin-doc-item${activeClass}" data-doc-id="${escapeHtml(doc.id)}" type="button">
          <div class="admin-doc-item-head">
            <strong>${escapeHtml(doc.title)}</strong>
            <span>${escapeHtml(doc.type)}</span>
          </div>
          <div class="admin-doc-item-meta">${escapeHtml(doc.category)} · 排序 ${escapeHtml(doc.order)}</div>
          <div class="admin-doc-item-tags">
            <em>${doc.visible ? '显示中' : '已隐藏'}</em>
            ${doc.href ? `<em>外链</em>` : `<em>站内页</em>`}
          </div>
        </button>
      `
    })
    .join('')

  els.docList.querySelectorAll('[data-doc-id]').forEach((button) => {
    button.addEventListener('click', () => openDoc(button.dataset.docId))
  })
}

function openDoc(docId) {
  state.activeId = docId
  renderDocList()

  const doc = getCurrentDoc()
  if (!doc) return

  els.emptyState.classList.add('hidden')
  els.editor.classList.remove('hidden')

  els.titleInput.value = doc.title
  els.typeInput.value = doc.type
  els.categoryInput.value = doc.category
  els.orderInput.value = doc.order
  els.slugInput.value = doc.slug
  els.visibleInput.value = String(doc.visible)
  els.hrefInput.value = doc.href || ''
  els.sourceUrlInput.value = doc.sourceUrl || ''
  els.tagsInput.value = doc.tags.join(', ')
  els.contentInput.value = serializeContent(doc.content)

  updateEditorVisibility(doc)
  renderPreview(doc)
  renderJsonPreview()
}

function getCurrentDoc() {
  return state.docs.find((doc) => doc.id === state.activeId) || null
}

function syncCurrentDocFromForm() {
  const doc = getCurrentDoc()
  if (!doc) return

  doc.title = els.titleInput.value.trim() || '未命名文档'
  doc.type = els.typeInput.value
  doc.category = els.categoryInput.value.trim() || '文档目录'
  doc.order = Number(els.orderInput.value || doc.order || 0)
  doc.slug = els.slugInput.value.trim() || toSlugValue(doc.id)
  doc.visible = els.visibleInput.value === 'true'
  doc.href = doc.type === 'link' ? els.hrefInput.value.trim() : ''
  doc.sourceUrl = els.sourceUrlInput.value.trim()
  doc.tags = els.tagsInput.value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
  doc.content = doc.type === 'page' ? parseContentText(els.contentInput.value) : []

  if (doc.type === 'link') {
    doc.content = []
  }

  sortDocs()
  applyFilters()
  updateEditorVisibility(doc)
  renderPreview(doc)
  renderJsonPreview()
  setStatus(`已更新《${doc.title}》的内容草稿。`)
}

function updateEditorVisibility(doc) {
  els.currentType.textContent = doc.type === 'page' ? 'page 文档' : 'link 链接'
  els.hrefField.classList.toggle('hidden', doc.type !== 'link')
  els.contentField.classList.toggle('hidden', doc.type !== 'page')
}

function createDoc(type) {
  const timestamp = Date.now()
  const doc = {
    id: `文档目录-${type}-${timestamp}`,
    type,
    title: type === 'page' ? '新文档' : '新链接',
    category: '文档目录',
    slug: `${type}-${timestamp}`,
    order: (state.docs.length + 1) * 10,
    visible: true,
    href: '',
    sourceUrl: '',
    updatedAt: new Date().toISOString().slice(0, 10),
    tags: [],
    content: type === 'page' ? [{ type: 'h2', text: '新文档标题' }, { type: 'p', text: '请在这里输入正文内容。' }] : [],
  }

  state.docs.push(doc)
  sortDocs()
  applyFilters()
  openDoc(doc.id)
  setStatus(type === 'page' ? '已新增文档，可直接开始编辑正文。' : '已新增链接，可直接填写标题和链接地址。')
}

function duplicateCurrentDoc() {
  const doc = getCurrentDoc()
  if (!doc) {
    setStatus('请先选择一个文档。', true)
    return
  }

  const timestamp = Date.now()
  const clone = structuredClone(doc)
  clone.id = `${doc.id}-copy-${timestamp}`
  clone.slug = `${doc.slug || toSlugValue(doc.id)}-copy-${String(timestamp).slice(-4)}`
  clone.title = `${doc.title}-副本`
  clone.order = doc.order + 5
  state.docs.push(clone)
  sortDocs()
  normalizeOrders()
  applyFilters()
  openDoc(clone.id)
  setStatus(`已复制《${doc.title}》。`)
}

function deleteCurrentDoc() {
  const doc = getCurrentDoc()
  if (!doc) {
    setStatus('请先选择一个文档。', true)
    return
  }

  state.docs = state.docs.filter((item) => item.id !== doc.id)
  state.filteredDocs = [...state.docs]
  state.activeId = ''
  normalizeOrders()
  applyFilters()
  els.editor.classList.add('hidden')
  els.emptyState.classList.remove('hidden')
  renderPreview(null)
  renderJsonPreview()
  setStatus(`已删除《${doc.title}》。`)
}

function moveCurrentDoc(direction) {
  const doc = getCurrentDoc()
  if (!doc) {
    setStatus('请先选择一个文档。', true)
    return
  }

  const index = state.docs.findIndex((item) => item.id === doc.id)
  const targetIndex = index + direction
  if (index === -1 || targetIndex < 0 || targetIndex >= state.docs.length) return

  ;[state.docs[index], state.docs[targetIndex]] = [state.docs[targetIndex], state.docs[index]]
  normalizeOrders()
  applyFilters()
  openDoc(doc.id)
  setStatus(`已调整《${doc.title}》的位置。`)
}

function renderPreview(doc) {
  if (!doc) {
    els.previewTitle.textContent = '预览标题'
    els.previewMeta.textContent = '预览信息'
    els.previewBody.innerHTML = '<p class="admin-preview-paragraph">选择文档后，这里显示预览内容。</p>'
    return
  }

  els.previewTitle.textContent = doc.title
  els.previewMeta.textContent = `${doc.type} · ${doc.category} · 排序 ${doc.order}`

  if (doc.type === 'link') {
    els.previewBody.innerHTML = `
      <p class="admin-preview-paragraph">这是一个外部链接项。</p>
      <p class="admin-preview-file"><a href="${escapeHtml(doc.href || '#')}" target="_blank" rel="noreferrer">${escapeHtml(doc.href || '未填写链接地址')}</a></p>
    `
    return
  }

  els.previewBody.innerHTML = doc.content.map(renderPreviewBlock).join('')
}

function renderPreviewBlock(block) {
  if (block.type === 'h2' || block.type === 'h3' || block.type === 'h4') {
    return `<${block.type} class="admin-preview-heading">${escapeHtml(block.text || '')}</${block.type}>`
  }
  if (block.type === 'p') {
    return `<p class="admin-preview-paragraph">${escapeHtml(block.text || '')}</p>`
  }
  if (block.type === 'blockquote') {
    return `<blockquote class="admin-preview-quote">${escapeHtml(block.text || '')}</blockquote>`
  }
  if (block.type === 'ul' || block.type === 'ol') {
    const items = (block.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('')
    return `<${block.type} class="admin-preview-list">${items}</${block.type}>`
  }
  if (block.type === 'image') {
    return `
      <figure class="admin-preview-figure">
        <img src="${escapeHtml(block.src || '')}" alt="${escapeHtml(block.alt || '')}" />
        ${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ''}
      </figure>
    `
  }
  if (block.type === 'file') {
    return `<p class="admin-preview-file"><a href="${escapeHtml(block.href || '#')}" target="_blank" rel="noreferrer">${escapeHtml(block.text || '查看文件')}</a></p>`
  }
  return ''
}

function renderJsonPreview() {
  els.jsonPreview.value = JSON.stringify(buildOutputData(), null, 2)
}

function buildOutputData() {
  const grouped = new Map()
  const sorted = [...state.docs].sort((a, b) => a.order - b.order)

  sorted.forEach((doc) => {
    const category = doc.category || '文档目录'
    if (!grouped.has(category)) grouped.set(category, [])
    grouped.get(category).push({
      id: doc.id,
      title: doc.title,
      updatedAt: doc.updatedAt || new Date().toISOString().slice(0, 10),
      tags: doc.tags,
      sourceUrl: doc.sourceUrl,
      visible: doc.visible,
      order: doc.order,
      slug: doc.slug,
      ...(doc.type === 'link' ? { href: doc.href, content: [] } : { content: doc.content }),
    })
  })

  return {
    site: state.rawData?.site || { title: '客户文档中心' },
    categories: [...grouped.entries()].map(([title, items]) => ({
      title,
      items,
    })),
  }
}

function syncRawDataSnapshot() {
  state.rawData = buildOutputData()
}

function exportDocsJson() {
  syncRawDataSnapshot()
  const blob = new Blob([JSON.stringify(buildOutputData(), null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'docs.json'
  anchor.click()
  URL.revokeObjectURL(url)
  setStatus('已导出最新 docs.json 数据。')
}

function saveSnapshot() {
  syncRawDataSnapshot()
  const snapshot = {
    id: `snapshot-${Date.now()}`,
    createdAt: new Date().toISOString(),
    data: buildOutputData(),
  }
  state.snapshots.unshift(snapshot)
  localStorage.setItem('simple-doc-manager-snapshots', JSON.stringify(state.snapshots.slice(0, 20)))
  setStatus('已保存当前本地快照。')
}

function parseContentText(text) {
  const lines = text.split('\n').map((line) => line.trimEnd())
  const blocks = []

  lines.forEach((line) => {
    const value = line.trim()
    if (!value) return
    if (value.startsWith('#### ')) {
      blocks.push({ type: 'h4', text: value.slice(5).trim() })
      return
    }
    if (value.startsWith('### ')) {
      blocks.push({ type: 'h3', text: value.slice(4).trim() })
      return
    }
    if (value.startsWith('## ')) {
      blocks.push({ type: 'h2', text: value.slice(3).trim() })
      return
    }
    if (value.startsWith('> ')) {
      blocks.push({ type: 'blockquote', text: value.slice(2).trim() })
      return
    }
    if (value.startsWith('- ')) {
      const last = blocks[blocks.length - 1]
      if (last?.type === 'ul') {
        last.items.push(value.slice(2).trim())
      } else {
        blocks.push({ type: 'ul', items: [value.slice(2).trim()] })
      }
      return
    }
    blocks.push({ type: 'p', text: value })
  })

  return blocks
}

function serializeContent(content) {
  return content
    .map((block) => {
      if (block.type === 'h2') return `## ${block.text || ''}`
      if (block.type === 'h3') return `### ${block.text || ''}`
      if (block.type === 'h4') return `#### ${block.text || ''}`
      if (block.type === 'blockquote') return `> ${block.text || ''}`
      if (block.type === 'ul') return (block.items || []).map((item) => `- ${item}`).join('\n')
      return block.text || ''
    })
    .join('\n\n')
}

function normalizeOrders() {
  state.docs
    .sort((a, b) => a.order - b.order)
    .forEach((doc, index) => {
      doc.order = (index + 1) * 10
    })
}

function sortDocs() {
  state.docs.sort((a, b) => a.order - b.order)
}

function setStatus(message, isError = false) {
  els.statusBox.textContent = message
  els.statusBox.classList.toggle('error', isError)
  els.statusBox.classList.toggle('success', !isError)
}

function toSlugValue(value = '') {
  return String(value)
    .replace(/^文档目录-/, '')
    .toLowerCase()
    .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
    .replace(/^-|-$/g, '')
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

init()
