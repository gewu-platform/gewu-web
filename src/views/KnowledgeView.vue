<template>
  <div class="knowledge-view">
    <!-- 走查修复②：库一级卡片视图——主次分明，先进库再管理文档/检索/上传 -->
    <section v-if="libraryView === 'grid'" class="kb-grid-page">
      <div class="section-heading">
        <div class="section-icon tone-accent">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
          </svg>
        </div>
        <div>
          <h2 class="section-title">{{ $t('knowledge.library.gridTitle') }}</h2>
          <p class="section-desc">{{ $t('knowledge.library.gridSub') }}</p>
        </div>
        <GButton variant="primary" size="sm" class="grid-create-btn" @click="openCreateLibrary">+ {{ $t('knowledge.library.create') }}</GButton>
      </div>
      <div class="kb-card-grid">
        <button
          v-for="lib in libraries"
          :key="lib.id"
          class="kb-card"
          @click="enterLibrary(lib.id)"
        >
          <div class="kb-card-icon">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="22" height="22">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div class="kb-card-name" :title="lib.name">{{ lib.name }}</div>
          <div class="kb-card-desc">{{ lib.description || $t('knowledge.library.noDesc') }}</div>
          <div class="kb-card-meta">
            <span class="kb-card-count">{{ libCounts[lib.id] ?? '—' }} {{ $t('knowledge.library.docUnit') }}</span>
            <span v-if="lib.isDefault === 1" class="kb-card-tag">{{ $t('knowledge.library.defaultTag') }}</span>
          </div>
        </button>
      </div>
    </section>

    <div class="knowledge-shell" v-else>
      <!-- 左侧导航 -->
      <aside class="knowledge-nav">
        <button class="kb-back" @click="libraryView = 'grid'">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><polyline points="15 18 9 12 15 6"/></svg>
          {{ $t('knowledge.library.backToGrid') }}
        </button>
        <div class="nav-header">
          <div class="nav-icon-wrap">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <div class="nav-title-group">
            <span class="nav-title">{{ $t('knowledge.nav.title') }}</span>
            <span class="nav-subtitle">{{ $t('knowledge.nav.sub') }}</span>
          </div>
        </div>

        <nav class="nav-list">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            class="nav-item"
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            <div class="nav-item-icon" :style="`background: ${tab.color}15; color: ${tab.color}`">
              <DocIcon v-if="tab.id === 'tab-docs'" />
              <svg aria-hidden="true" v-if="tab.id === 'tab-search'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <svg aria-hidden="true" v-if="tab.id === 'tab-upload'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <span class="nav-item-label">{{ tab.label }}</span>
          </button>
        </nav>

        <!-- V2.14.0 R3：库一级导航（多库隔离） -->
        <div class="library-nav">
          <div class="library-nav-header">
            <span class="library-nav-title">{{ $t('knowledge.library.navTitle') }}</span>
            <button class="library-add-btn" :title="$t('knowledge.library.create')" @click="openCreateLibrary">+</button>
          </div>
          <button
            v-for="lib in libraries"
            :key="lib.id"
            class="library-item"
            :class="{ active: activeKbId === lib.id }"
            @click="selectLibrary(lib.id)"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
            </svg>
            <span class="library-item-name" :title="lib.name">{{ lib.name }}</span>
            <button
              v-if="lib.isDefault !== 1 && lib.id !== 'evals'"
              class="library-delete-btn"
              :title="$t('knowledge.library.delete')"
              @click.stop="confirmDeleteLibrary(lib)"
            >×</button>
          </button>
        </div>
      </aside>

      <!-- 右侧内容区 -->
      <div class="knowledge-content">

        <!-- ===== 文档列表 ===== -->
        <section v-if="activeTab === 'tab-docs'" class="knowledge-section">
          <div class="section-heading">
            <div class="section-icon tone-accent">
              <DocIcon />
            </div>
            <div>
              <h2 class="section-title">{{ $t('knowledge.docs.title') }}</h2>
              <p class="section-desc">{{ $t('knowledge.docs.desc', { n: documents.length }) }}</p>
            </div>
          </div>

        <!-- V3.0.1 B1.1：批量删除 -->
        <GTableBatchBar
          v-if="activeTab === 'tab-docs'"
          :selected-count="docSelectedKeys.length"
          :actions="docBatchActions"
          @action-click="onDocsBatchAction"
          @clear="docSelectedKeys = []"
        />

        <div class="section-body">
            <a-spin :spinning="loading" :tip="$t('common.loading')">
              <!-- 文档表格 -->
              <div class="doc-table">
                <div class="doc-table-header">
                  <span class="col col-check">
                    <a-checkbox :checked="docsAllChecked" :indeterminate="docsIndeterminate"
                                @change="toggleAllDocs" aria-label="全选" />
                  </span>
                  <span class="col col-name">{{ $t('knowledge.docs.colName') }}</span>
                  <span class="col col-type">{{ $t('knowledge.docs.colType') }}</span>
                  <span class="col col-size">{{ $t('knowledge.docs.colSize') }}</span>
                  <span class="col col-chunks">{{ $t('knowledge.docs.colChunks') }}</span>
                  <span class="col col-status">{{ $t('knowledge.docs.colStatus') }}</span>
                  <span class="col col-time">{{ $t('knowledge.docs.colTime') }}</span>
                  <span class="col col-action">{{ $t('knowledge.docs.colAction') }}</span>
                </div>

                <div
                  v-for="doc in documents"
                  :key="doc.id"
                  class="doc-table-row"
                  :class="{ 'doc-row--selected': docSelectedKeys.includes(doc.id) }"
                >
                  <span class="col col-check">
                    <a-checkbox :checked="docSelectedKeys.includes(doc.id)"
                                @change="e => toggleDocRow(doc.id, e)" aria-label="选择行" />
                  </span>
                  <span class="col col-name">
                    <DocIcon class="doc-file-icon" />
                    <span class="doc-filename" :title="doc.fileName">{{ doc.fileName }}</span>
                  </span>
                  <span class="col col-type">
                    <span class="type-badge" :class="'type-' + doc.fileType">{{ doc.fileType }}</span>
                  </span>
                  <span class="col col-size">{{ formatSize(doc.fileSize) }}</span>
                  <span class="col col-chunks">{{ doc.chunkCount || '-' }}</span>
                  <span class="col col-status">
                    <span class="status-badge" :class="'status-' + doc.status">
                      {{ statusText(doc.status) }}
                    </span>
                  </span>
                  <span class="col col-time">{{ formatTime(doc.createTime) }}</span>
                  <span class="col col-action">
                    <button class="action-btn view-btn" @click="viewDocument(doc)" :title="$t('knowledge.docs.viewDetail')" :aria-label="$t('knowledge.docs.viewDetail')">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                    </button>
                    <button class="action-btn delete-btn" @click="confirmDelete(doc)" :title="$t('knowledge.docs.delete')" :aria-label="$t('knowledge.docs.delete')">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </button>
                  </span>
                </div>

                <!-- 空状态（T4：统一 EmptyState，视觉/令牌单源） -->
                <EmptyState
                  v-if="!loading && documents.length === 0"
                  :title="$t('knowledge.docs.empty')"
                  :desc="$t('knowledge.docs.emptyDesc')"
                >
                  <template #icon>
                    <DocIcon :stroke-width="1.5" variant="single-line" />
                  </template>
                  <template #action>
                    <GButton variant="primary" size="sm" @click="activeTab = 'tab-upload'">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                        <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                      </svg>
                      {{ $t('knowledge.docs.uploadBtn') }}
                    </GButton>
                  </template>
                </EmptyState>
              </div>
            </a-spin>
          </div>
        </section>

        <!-- ===== 上传文档 ===== -->
        <section v-if="activeTab === 'tab-upload'" class="knowledge-section">
          <div class="section-heading">
            <div class="section-icon tone-success">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <div>
              <h2 class="section-title">{{ $t('knowledge.upload.title') }}</h2>
              <p class="section-desc">{{ $t('knowledge.upload.desc') }}</p>
            </div>
          </div>

          <div class="section-body">
            <div
              class="upload-dropzone"
              :class="{ dragging: isDragging }"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="handleDrop"
              @click="triggerFileInput"
            >
              <svg aria-hidden="true" class="upload-big-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
              <p class="upload-title">{{ $t('knowledge.upload.drop') }}</p>
              <p class="upload-desc">{{ $t('knowledge.upload.dropDesc') }}</p>
              <input
                ref="fileInput"
                type="file"
                accept=".pdf,.docx,.txt,.md"
                class="hidden-file-input"
                @change="handleFileSelect"
                :disabled="uploading"
              />
            </div>

            <!-- 上传中状态 -->
            <div v-if="uploading" class="upload-progress">
              <a-spin size="large" />
              <p class="upload-progress-text">{{ $t('knowledge.upload.progress') }}</p>
            </div>

            <!-- 最近上传 -->
            <div v-if="recentUploads.length > 0" class="recent-uploads">
              <h3 class="recent-title">{{ $t('knowledge.recent.title') }}</h3>
              <div class="recent-list">
                <div v-for="doc in recentUploads" :key="doc.id" class="recent-item" :class="{'recent-success': doc.status === 2, 'recent-failed': doc.status === 3}">
                  <div class="recent-icon" :class="'status-' + doc.status">
                    <svg aria-hidden="true" v-if="doc.status === 2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                    <svg aria-hidden="true" v-else-if="doc.status === 3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    <svg aria-hidden="true" v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                    </svg>
                  </div>
                  <div class="recent-info">
                    <span class="recent-name">{{ doc.fileName }}</span>
                    <span class="recent-meta">{{ formatSize(doc.fileSize) }} · {{ statusText(doc.status) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ===== 知识检索 ===== -->
        <section v-if="activeTab === 'tab-search'" class="knowledge-section">
          <div class="section-heading">
            <div class="section-icon tone-warning">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </div>
            <div>
              <h2 class="section-title">{{ $t('knowledge.search.title') }}</h2>
              <p class="section-desc">{{ $t('knowledge.search.desc') }}</p>
            </div>
          </div>

          <div class="section-body">
            <div class="search-box">
              <div class="search-input-wrap">
                <svg aria-hidden="true" class="search-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <a-input
                  v-model:value="searchQuery"
                  :placeholder="$t('knowledge.search.placeholder')"
                  size="large"
                  class="search-input"
                  :bordered="false"
                  @pressEnter="doSearch"
                  :disabled="searching"
                />
                <GButton
                  variant="primary"
                  size="lg"
                  :loading="searching"
                  @click="doSearch"
                  :disabled="!searchQuery.trim()"
                >
                  {{ $t('knowledge.search.btn') }}
                </GButton>
              </div>

              <div class="search-options">
                <span class="search-option-label">{{ $t('knowledge.search.topK') }}</span>
                <a-select v-model:value="topK" style="width: 80px" size="small">
                  <a-select-option :value="3">3</a-select-option>
                  <a-select-option :value="5">5</a-select-option>
                  <a-select-option :value="10">10</a-select-option>
                </a-select>
              </div>
            </div>

            <!-- 搜索结果 -->
            <a-spin :spinning="searching" :tip="$t('knowledge.search.spinning')">
              <div v-if="searchResults.length > 0" class="search-results">
                <p class="results-summary">{{ $t('knowledge.search.found', { n: searchResults.length }) }}</p>
                <div
                  v-for="(result, index) in searchResults"
                  :key="result.chunkId || index"
                  class="result-card"
                >
                  <div class="result-header">
                    <span class="result-rank">#{{ index + 1 }}</span>
                    <span class="result-doc-name">
                      <DocIcon :size="14" />
                      {{ result.documentName }}
                    </span>
                    <span class="result-similarity">
                      {{ $t('knowledge.search.similarity', { p: (result.similarity * 100).toFixed(1) }) }}
                    </span>
                  </div>
                  <div class="result-content">
                    {{ result.content }}
                  </div>
                </div>
              </div>

              <!-- 搜索空状态 -->
              <div v-if="!searching && searched && searchResults.length === 0" class="search-empty">
                <svg aria-hidden="true" class="search-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  <line x1="8" y1="11" x2="14" y2="11"/>
                </svg>
                <p class="search-empty-title">{{ $t('knowledge.search.emptyTitle') }}</p>
                <p class="search-empty-desc">{{ $t('knowledge.search.emptyDesc') }}</p>
              </div>
            </a-spin>
          </div>
        </section>

      </div>
    </div>

    <!-- 文档详情弹窗 -->
    <a-modal
      v-model:visible="docDetailVisible"
      :title="$t('knowledge.detail.title')"
      width="520px"
      :footer="null"
    >
      <div v-if="docDetail" class="doc-detail">
        <div class="detail-grid">
          <div class="detail-row">
            <span class="detail-label">{{ $t('knowledge.detail.name') }}</span>
            <span class="detail-value" :title="docDetail.fileName">{{ docDetail.fileName }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">{{ $t('knowledge.detail.type') }}</span>
            <span class="detail-value">
              <span class="type-badge" :class="'type-' + docDetail.fileType">{{ docDetail.fileType }}</span>
            </span>
          </div>
          <div class="detail-row">
            <span class="detail-label">{{ $t('knowledge.detail.size') }}</span>
            <span class="detail-value">{{ formatSize(docDetail.fileSize) }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">{{ $t('knowledge.detail.chunks') }}</span>
            <span class="detail-value">{{ docDetail.chunkCount ?? '-' }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">{{ $t('knowledge.detail.status') }}</span>
            <span class="detail-value">
              <span class="status-badge" :class="'status-' + docDetail.status">
                {{ statusText(docDetail.status) }}
              </span>
            </span>
          </div>
          <div class="detail-row">
            <span class="detail-label">{{ $t('knowledge.detail.uploader') }}</span>
            <span class="detail-value">{{ docDetail.createdBy }}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">{{ $t('knowledge.detail.time') }}</span>
            <span class="detail-value">{{ formatTime(docDetail.createTime) }}</span>
          </div>
        </div>
        <div v-if="docDetail.errorMsg" class="detail-error">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span>{{ docDetail.errorMsg }}</span>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>

const { t } = useI18n()
import { ref, computed, h, onMounted, watch, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { MODULE_COLORS } from '@/design/palette'
import DocIcon from '@/components/icons/DocIcon.vue'
import EmptyState from '@/components/EmptyState.vue'
import GButton from '@/components/ui/GButton.vue'
import GTableBatchBar from '@/components/ui/GTableBatchBar.vue'
import { Modal, message } from 'ant-design-vue'
import { useAuthStore } from '@/stores/auth'
import {
  uploadDocument, getDocuments, getDocument, deleteDocument, searchKnowledge,
  listLibraries, createLibrary, deleteLibrary, listEmbeddingProviders, getLibraryDetail
} from '@/api/knowledge'

// 统一解包 R<T>
function unwrap(res) {
  if (res?.data !== undefined) {
    return res.data
  }
  return res
}

// T2 方案A：操作类按钮的登录前置拦截依赖 auth store
const authStore = useAuthStore()

// ===== 知识库实体（V2.14.0 R3 多库隔离） =====
const libraries = ref([])
const activeKbId = ref('default')
// 走查修复②：库一级视图状态（grid=卡片列表 / detail=库内管理）+ 各库文档数
const libraryView = ref('grid')
const libCounts = ref({})

async function loadLibraries() {
  try {
    const res = await listLibraries()
    const data = unwrap(res)
    libraries.value = Array.isArray(data) ? data : []
    // 当前选中库被删时回落默认库
    if (!libraries.value.some(l => l.id === activeKbId.value)) {
      activeKbId.value = 'default'
    }
    loadLibCounts()
  } catch (err) {
    if (err.isAuthError) return
    console.error('[Knowledge] load libraries failed:', err)
  }
}

function selectLibrary(kbId) {
  if (activeKbId.value === kbId) return
  activeKbId.value = kbId
  docSelectedKeys.value = []
  loadDocuments()
}

function enterLibrary(kbId) {
  if (activeKbId.value !== kbId) selectLibrary(kbId)
  libraryView.value = 'detail'
}

async function loadLibCounts() {
  const out = {}
  for (const lib of libraries.value) {
    try {
      const res = await getLibraryDetail(lib.id)
      const d = res?.data ?? res
      out[lib.id] = d?.documentCount ?? '—'
    } catch { out[lib.id] = '—' }
  }
  libCounts.value = { ...out }
}

// ===== V2.15.0 R2：可选向量模型候选（建库下拉） =====
const embeddingProviders = ref([])

async function loadEmbeddingProviders() {
  try {
    const res = await listEmbeddingProviders()
    const data = unwrap(res)
    embeddingProviders.value = Array.isArray(data) ? data : []
  } catch (err) {
    // 候选加载失败不阻断建库（下拉空 = 仅全局默认）
    console.warn('[Knowledge] load embedding providers failed:', err)
  }
}

function openCreateLibrary() {
  // T2 方案A：操作前登录拦截——未登录点击建库 → 弹登录框
  if (!authStore.requireLogin()) return
  loadEmbeddingProviders()
  Modal.confirm({
    title: t('knowledge.library.createTitle'),
    // 走查修复④真因：ant-design-vue Modal.confirm 的 content 回调不传 h（React 写法误用），
    // 参数名 h 遮蔽了导入的渲染函数 → h is not a function；改无参回调 + 顶部导入的 h
    content: () => h('div', null, [
      h('input', {
        id: 'gewu-lib-name-input',
        placeholder: t('knowledge.library.namePlaceholder'),
        style: { width: '100%', padding: '6px 10px', marginTop: '8px', border: '1px solid var(--border-base)', borderRadius: '6px' }
      }),
      h('input', {
        id: 'gewu-lib-desc-input',
        placeholder: t('knowledge.library.descPlaceholder'),
        style: { width: '100%', padding: '6px 10px', marginTop: '8px', border: '1px solid var(--border-base)', borderRadius: '6px' }
      }),
      // V2.15.0 R2：库级向量模型绑定（可空 = 全局默认）
      h('select', {
        id: 'gewu-lib-embedding-select',
        style: { width: '100%', padding: '6px 10px', marginTop: '8px', border: '1px solid var(--border-base)', borderRadius: '6px' }
      }, [
        h('option', { value: '' }, t('knowledge.library.embeddingDefault')),
        ...embeddingProviders.value.map(p => h('option', { value: String(p.id) },
          `${p.name}（${p.modelName}${p.dimension ? '，' + p.dimension + '维' : ''}）`))
      ])
    ]),
    okText: t('knowledge.msgs.ok'),
    cancelText: t('knowledge.msgs.cancel'),
    async onOk() {
      const name = document.getElementById('gewu-lib-name-input')?.value?.trim()
      const desc = document.getElementById('gewu-lib-desc-input')?.value?.trim()
      const providerRaw = document.getElementById('gewu-lib-embedding-select')?.value
      const embeddingProviderId = providerRaw ? Number(providerRaw) : null
      if (!name) {
        message.warning(t('knowledge.library.nameRequired'))
        return Promise.reject()
      }
      try {
        await createLibrary(name, desc || null, embeddingProviderId)
        message.success(t('knowledge.library.created', { name }))
        await loadLibraries()
      } catch (err) {
        if (err.isAuthError) return Promise.reject()
        message.error(t('knowledge.library.createFailed') + (err.message || ''))
        return Promise.reject()
      }
    }
  })
}

function confirmDeleteLibrary(lib) {
  // T2 方案A：操作前登录拦截
  if (!authStore.requireLogin()) return
  Modal.confirm({
    title: t('knowledge.library.deleteTitle'),
    content: t('knowledge.library.deleteContent', { name: lib.name }),
    okText: t('knowledge.msgs.okDelete'),
    okType: 'danger',
    cancelText: t('knowledge.msgs.cancel'),
    async onOk() {
      try {
        const res = await deleteLibrary(lib.id)
        const data = unwrap(res)
        message.success(t('knowledge.library.deleted', { n: data?.removedDocuments ?? 0 }))
        await loadLibraries()
        await loadDocuments()
      } catch (err) {
        if (err.isAuthError) return
        message.error(t('knowledge.library.deleteFailed') + (err.message || t('common.failed')))
      }
    }
  })
}

const tabs = computed(() => [
    { id: 'tab-docs', label: t('knowledge.tabs.docs'), color: MODULE_COLORS.knowledgeDocs },
    { id: 'tab-search', label: t('knowledge.tabs.search'), color: MODULE_COLORS.knowledgeSearch },
    { id: 'tab-upload', label: t('knowledge.tabs.upload'), color: MODULE_COLORS.knowledgeUpload }
  ])

const activeTab = ref('tab-docs')
const documents = ref([])
const recentUploads = ref([])
const loading = ref(false)

const fileInput = ref(null)
const isDragging = ref(false)
const uploading = ref(false)

const searchQuery = ref('')
const topK = ref(5)
const searching = ref(false)
const searchResults = ref([])
const searched = ref(false)

// ===== 状态轮询（处理中文档异步索引） =====
let pollTimer = null

function startPolling() {
  stopPolling()
  pollTimer = setInterval(async () => {
    const processing = documents.value.some(d => d.status === 1)
    if (!processing) {
      stopPolling()
      return
    }
    // 静默刷新列表（不闪 loading）
    try {
      const res = await getDocuments()
      const data = unwrap(res)
      documents.value = Array.isArray(data) ? data : (data?.documents || [])
    } catch (err) {
      stopPolling()
    }
  }, 3000)
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

// ===== 文档列表（V2.14.0：按当前选中库过滤） =====
async function loadDocuments() {
  loading.value = true
  try {
    const res = await getDocuments(activeKbId.value)
    const data = unwrap(res)
    documents.value = Array.isArray(data) ? data : (data?.documents || [])
    if (documents.value.some(d => d.status === 1)) {
      startPolling()
    }
  } catch (err) {
    if (err.isAuthError) {
      documents.value = []
      return
    }
    console.error('[Knowledge] load documents failed:', err)
    message.error(t('knowledge.msgs.loadFailed') + (err.message || t('common.failed')))
    documents.value = []
  } finally {
    loading.value = false
  }
}

// 格式化文件大小
function formatSize(bytes) {
  if (!bytes) return '-'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

// 状态文本
function statusText(status) {
  switch (status) {
    case 0: return t('knowledge.status.pending')
    case 1: return t('knowledge.status.processing')
    case 2: return t('knowledge.status.done')
    case 3: return t('knowledge.status.failed')
    default: return t('knowledge.status.unknown')
  }
}

// 格式化时间
function formatTime(time) {
  if (!time) return '-'
  const d = new Date(time)
  return d.toLocaleString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit'
  })
}

// ===== 文档详情 =====
const docDetail = ref(null)
const docDetailVisible = ref(false)

async function viewDocument(doc) {
  try {
    const res = await getDocument(doc.id)
    const data = unwrap(res)
    docDetail.value = data
    docDetailVisible.value = true
  } catch (err) {
    if (err.isAuthError) return
    message.error(t('knowledge.msgs.detailFailed') + (err.message || t('common.failed')))
  }
}

// ===== 删除文档 =====
function confirmDelete(doc) {
  // T2 方案A：操作前登录拦截
  if (!authStore.requireLogin()) return
  Modal.confirm({
    title: t('knowledge.msgs.deleteTitle'),
    content: t('knowledge.msgs.deleteContent', { name: doc.fileName }),
    okText: t('knowledge.msgs.okDelete'),
    okType: 'danger',
    cancelText: t('knowledge.msgs.cancel'),
    async onOk() {
      try {
        await deleteDocument(doc.id)
        message.success(t('knowledge.msgs.deleted'))
        await loadDocuments()
      } catch (err) {
        if (err.isAuthError) return
        message.error(t('knowledge.msgs.deleteFailed') + (err.message || t('common.failed')))
      }
    }
  })
}

// ===== V3.0.1 B1.1：批量删除（级联语义复用单删 deleteDocument，部分失败不中断） =====
const docSelectedKeys = ref([])
const docBatchActions = computed(() => [
  { key: 'delete', label: t('knowledge.docs.delete'), danger: true }
])
const docsAllChecked = computed(() =>
  documents.value.length > 0 && documents.value.every(d => docSelectedKeys.value.includes(d.id)))
const docsIndeterminate = computed(() =>
  docSelectedKeys.value.length > 0 && !docsAllChecked.value)

function toggleAllDocs(e) {
  docSelectedKeys.value = e.target.checked ? documents.value.map(d => d.id) : []
}

function toggleDocRow(id, e) {
  const next = new Set(docSelectedKeys.value)
  if (e.target.checked) next.add(id)
  else next.delete(id)
  docSelectedKeys.value = [...next]
}

async function onDocsBatchAction(key) {
  if (key !== 'delete') return
  const ids = [...docSelectedKeys.value]
  if (!ids.length) return
  let ok = 0
  let fail = 0
  for (const id of ids) {
    try {
      await deleteDocument(id)
      ok++
    } catch (err) {
      if (err.isAuthError) return
      fail++
    }
  }
  if (fail === 0) message.success(t('knowledge.msgs.deleted'))
  else message.warning(t('common.batchResult', { ok, fail }))
  docSelectedKeys.value = []
  await loadDocuments()
}

// ===== 上传 =====
function triggerFileInput() {
  // T2 方案A：上传前登录拦截——未登录点击上传 → 弹登录框
  if (!authStore.requireLogin()) return
  fileInput.value?.click()
}

function handleFileSelect(e) {
  const files = e.target.files
  if (!files || files.length === 0) return
  uploadFile(files[0])
  e.target.value = ''
}

function handleDrop(e) {
  isDragging.value = false
  const files = e.dataTransfer.files
  if (!files || files.length === 0) return
  uploadFile(files[0])
}

async function uploadFile(file) {
  const allowed = ['pdf', 'docx', 'txt', 'md']
  const ext = file.name.split('.').pop().toLowerCase()
  if (!allowed.includes(ext)) {
    message.error(t('knowledge.msgs.badType', { ext, allowed: allowed.join(', ') }))
    return
  }

  uploading.value = true
  try {
    // V2.14.0：上传至当前选中库
    const res = await uploadDocument(file, activeKbId.value)
    const data = unwrap(res)
    message.success(t('knowledge.msgs.uploaded', { name: file.name }))

    // 添加到最近上传列表（处理中状态，靠轮询刷新）
    recentUploads.value.unshift({
      id: data?.id || Date.now(),
      fileName: file.name,
      fileType: ext,
      fileSize: file.size,
      status: data?.status ?? 1,
      chunkCount: data?.chunkCount,
      createTime: new Date().toISOString()
    })

    // 刷新文档列表并启动状态轮询
    await loadDocuments()
    activeTab.value = 'tab-docs'
  } catch (err) {
    if (err.isAuthError) return
    message.error(t('knowledge.msgs.uploadFailed') + (err.message || t('common.failed')))
    recentUploads.value.unshift({
      id: Date.now(),
      fileName: file.name,
      fileType: ext,
      fileSize: file.size,
      status: 3,
      createTime: new Date().toISOString()
    })
  } finally {
    uploading.value = false
  }
}

// ===== 知识检索 =====
async function doSearch() {
  const query = searchQuery.value.trim()
  if (!query) {
    message.warning(t('knowledge.msgs.emptyKeyword'))
    return
  }

  searching.value = true
  searched.value = true
  try {
    const res = await searchKnowledge(query, topK.value, activeKbId.value)
    const data = unwrap(res)
    searchResults.value = Array.isArray(data) ? data : (data?.results || [])
    if (searchResults.value.length > 0) {
      message.success(t('knowledge.msgs.found', { n: searchResults.value.length }))
    } else {
      message.info(t('knowledge.msgs.notFound'))
    }
  } catch (err) {
    console.error('[Knowledge] search failed:', err)
    if (!err.isAuthError) {
      message.error(t('knowledge.msgs.searchFailed') + (err.message || t('common.failed')))
    }
    searchResults.value = []
  } finally {
    searching.value = false
  }
}

// ===== 生命周期 =====
onMounted(async () => {
  await loadLibraries()
  await loadDocuments()
})

onUnmounted(() => {
  stopPolling()
})

// 切换到文档列表 Tab 时自动刷新
watch(activeTab, async (newTab) => {
  if (newTab === 'tab-docs') {
    docSelectedKeys.value = []
    await loadDocuments()
  }
})
</script>

<style scoped>
/* ===== 整体 ===== */
.knowledge-view {
  height: 100%;
  width: 100%;
  background: var(--bg-primary);
}

.knowledge-shell {
  display: flex;
  height: 100%;
}

/* ===== 走查修复②：库一级卡片视图 ===== */
.kb-grid-page {
  flex: 1;
  padding: 28px 32px;
  overflow-y: auto;
}

.grid-create-btn { margin-left: auto; }

.kb-card-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
}

.kb-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 22px 24px;
  border: 1px solid var(--border-base);
  border-radius: var(--radius-lg);
  background: var(--bg-secondary);
  color: var(--text-800);
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  transition: color var(--dur-1) var(--ease-standard), background-color var(--dur-1) var(--ease-standard), border-color var(--dur-1) var(--ease-standard), box-shadow var(--dur-1) var(--ease-standard), transform var(--dur-1) var(--ease-standard);
}

.kb-card:hover {
  border-color: var(--accent-500);
  box-shadow: var(--shadow-3);
  transform: translateY(-2px);
}

.kb-card:focus-visible {
  outline: 2px solid var(--accent-500);
  outline-offset: 2px;
}

.kb-card-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
  background: var(--accent-soft);
  color: var(--accent-text);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
}

.kb-card-name {
  font-size: var(--text-md);
  font-weight: 600;
  color: var(--text-800);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.kb-card-desc {
  font-size: var(--text-sm);
  color: var(--text-500);
  line-height: 1.6;
  white-space: normal;
  overflow-wrap: anywhere;
}

.kb-card-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
}

.kb-card-count {
  font-size: var(--text-xs);
  color: var(--text-500);
}

.kb-card-tag {
  font-size: var(--text-2xs);
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-text);
}

/* 库详情页返回钮 */
.kb-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0 12px 12px;
  padding: 6px 10px;
  border: none;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--text-500);
  font-size: var(--text-sm);
  cursor: pointer;
  transition: color var(--dur-1) var(--ease-standard), background-color var(--dur-1) var(--ease-standard);
}

.kb-back:hover {
  color: var(--accent-text);
  background: var(--surface-hover);
}

/* ===== 左侧导航 ===== */
.knowledge-nav {
  width: 260px;
  flex-shrink: 0;
  background: var(--bg-secondary);
  border-right: 1px solid var(--shadow-color-soft, rgba(0, 0, 0, 0.06));
  padding: 28px 0;
}

.nav-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px 20px;
  border-bottom: 1px solid var(--border-base);
  margin-bottom: 16px;
}

.nav-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.15), rgba(56, 189, 248, 0.1));
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-text);
}

.nav-icon-wrap svg { width: 20px; height: 20px; }

.nav-title-group {
  display: flex;
  flex-direction: column;
}

.nav-title {
  font-size: var(--text-md);
  font-weight: 700;
  color: var(--text-900);
}

.nav-subtitle {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: none;
  border-radius: var(--radius-semilg);
  background: transparent;
  cursor: pointer;
  text-align: left;
  transition: color 0.15s, background-color 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.15s;
}

.nav-item:hover { background: var(--surface-hover); }

.nav-item.active {
  background: rgba(var(--accent-rgb), 0.08);
}

.nav-item.active .nav-item-label {
  color: var(--accent-text);
  font-weight: 600;
}

.nav-item-icon {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.nav-item-icon svg { width: 17px; height: 17px; }

.nav-item-label {
  font-size: var(--text-base);
  color: var(--text-700);
}

/* ===== 库一级导航（V2.14.0 R3） ===== */
.library-nav {
  margin-top: 12px;
  padding: 16px 12px 0;
  border-top: 1px solid var(--border-base);
}

.library-nav-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px 8px;
}

.library-nav-title {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-500);
  letter-spacing: 0.5px;
}

.library-add-btn {
  width: 22px;
  height: 22px;
  border: 1px dashed var(--border-strong, #bbb);
  border-radius: 6px;
  background: transparent;
  color: var(--text-500);
  font-size: var(--text-base);
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.library-add-btn:hover {
  color: var(--accent, #3370ff);
  border-color: var(--accent, #3370ff);
}

.library-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border: none;
  border-radius: var(--radius-md);
  background: transparent;
  cursor: pointer;
  text-align: left;
  color: var(--text-700);
  transition: background 0.15s ease;
}

.library-item:hover { background: var(--bg-hover, rgba(0, 0, 0, 0.04)); }

.library-item.active {
  background: var(--accent-soft, rgba(51, 112, 255, 0.08));
  color: var(--accent, #3370ff);
}

.library-item-name {
  flex: 1;
  font-size: var(--text-sm);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.library-delete-btn {
  width: 18px;
  height: 18px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--text-400, #999);
  font-size: var(--text-base);
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.library-item:hover .library-delete-btn { opacity: 1; }

.library-delete-btn:hover {
  color: var(--danger-text);
  background: rgba(229, 72, 77, 0.1);
}

/* ===== 内容区 ===== */
.knowledge-content {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 32px 40px;
}

.knowledge-section { width: 100%; }

.section-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
}

.section-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  /* V2.13.2 UI 统一：色块白图标 → 软色底 + 语义色描边（与全站 Lucide 线性风格一致） */
  flex-shrink: 0;

  &.tone-accent { background: var(--accent-soft); color: var(--accent-text); }
  &.tone-success { background: var(--success-soft); color: var(--success-text); }
  &.tone-warning { background: var(--warning-soft); color: var(--warning-text); }
}

.section-icon svg { width: 21px; height: 21px; }

.section-title {
  font-size: 19px;
  font-weight: 700;
  color: var(--text-900);
  margin: 0;
  overflow-wrap: break-word;
  min-width: 0;
}

.section-desc {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 2px 0 0;
}

.section-body {
  background: var(--bg-secondary);
  border: 1px solid var(--border-base);
  border-radius: var(--radius-mdlg);
  padding: 20px;
}

/* ===== 文档表格 ===== */
.doc-table { display: flex; flex-direction: column; }

.doc-table-header,
.doc-table-row {
  display: grid;
  grid-template-columns: 32px 2.2fr 0.7fr 0.9fr 0.8fr 1fr 1.4fr 0.9fr;
  gap: 8px;
  align-items: center;
  padding: 10px 8px;
}

.doc-table-header {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-base);
}

.doc-table-row {
  border-bottom: 1px solid var(--border-low);
  transition: background 0.12s;
}

.doc-table-row:hover { background: var(--bg-primary); }
.doc-row--selected { background: var(--accent-a1); }
.doc-table-row:last-of-type { border-bottom: none; }
.col-check { display: flex; align-items: center; }

.col { min-width: 0; }
.col-name { display: flex; align-items: center; gap: 8px; }

.doc-file-icon {
  width: 16px; height: 16px;
  color: var(--accent-text);
  flex-shrink: 0;
}

.doc-filename {
  font-size: var(--text-sm);
  color: var(--text-900);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.col-size, .col-chunks, .col-time {
  font-size: var(--text-xs);
  color: var(--text-600);
}

.type-badge {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: var(--text-2xs);
  font-weight: 600;
  text-transform: uppercase;
  background: var(--bg-tertiary);
  color: var(--text-600);
}

.type-pdf { background: rgba(var(--danger-rgb), 0.1); color: var(--danger-text); }
.type-docx { background: rgba(59, 130, 246, 0.1); color: var(--accent-text); }
.type-md { background: rgba(var(--accent-rgb), 0.1); color: var(--accent-text); }
.type-txt { background: rgba(100, 116, 139, 0.12); color: var(--text-secondary); }

.status-badge {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: var(--text-xs);
  font-weight: 500;
}

.status-0 { background: var(--bg-tertiary); color: var(--text-secondary); }
.status-1 { background: rgba(var(--warning-rgb), 0.12); color: var(--warning-text); }
.status-2 { background: rgba(var(--success-rgb), 0.12); color: var(--success-text); }
.status-3 { background: rgba(var(--danger-rgb), 0.1); color: var(--danger-text); }

.col-action {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}

.action-btn {
  /* P1 a11y：命中区扩展 */
  position: relative;
}
.action-btn::after { content: ''; position: absolute; inset: -6px; }
.action-btn {
  width: 30px;
  height: 32px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-base);
  background: var(--bg-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: color 0.12s, background-color 0.12s, border-color 0.12s, box-shadow 0.12s, transform 0.12s;
}

.action-btn:hover { border-color: var(--accent-text); color: var(--accent-text); }
.action-btn.delete-btn:hover { border-color: var(--danger); color: var(--danger-text); }

/* ===== 空状态 ===== */
/* .empty-state/.empty-icon/.empty-title/.empty-desc 已归一 → EmptyState（UI 重构 T4） */

/* ===== 上传区 ===== */
.upload-dropzone {
  border: 2px dashed var(--border-strong, #CBD5E1);
  border-radius: var(--radius-mdlg);
  padding: 48px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: color 0.15s, background-color 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.15s;
}

.upload-dropzone:hover,
.upload-dropzone.dragging {
  border-color: var(--accent-text);
  background: rgba(var(--accent-rgb), 0.04);
}

.upload-big-icon {
  width: 44px; height: 44px;
  color: var(--text-tertiary);
}

.upload-dropzone.dragging .upload-big-icon { color: var(--accent-text); }

.upload-title { font-size: var(--text-base); font-weight: 600; color: var(--text-700); margin: 0; }
.upload-desc { font-size: var(--text-sm); color: var(--text-tertiary); margin: 0; }

.hidden-file-input { display: none; }

.upload-progress {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 28px;
}

.upload-progress-text {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin: 0;
}

/* ===== 最近上传 ===== */
.recent-uploads { margin-top: 24px; }

.recent-title {
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--text-700);
  margin: 0 0 12px;
}

.recent-list { display: flex; flex-direction: column; gap: 8px; }

.recent-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid var(--border-base);
  border-radius: var(--radius-semilg);
}

.recent-success { border-left: 3px solid var(--success); }
.recent-failed { border-left: 3px solid var(--danger); }

.recent-icon { display: flex; color: var(--warning-text); }
.recent-icon.status-2 { color: var(--success-text); }
.recent-icon.status-3 { color: var(--danger-text); }

.recent-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.recent-name {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--text-900);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent-meta { font-size: var(--text-xs); color: var(--text-tertiary); }

/* ===== 检索 ===== */
.search-box { margin-bottom: 20px; }

.search-input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--border-base);
  border-radius: var(--radius-lg);
  padding: 4px 8px 4px 14px;
  background: var(--bg-primary);
  transition: border-color 0.15s;
}

.search-input-wrap:focus-within { border-color: var(--accent-text); }

.search-input-icon {
  width: 18px; height: 18px;
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  background: transparent;
}


.search-options {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding-left: 6px;
}

.search-option-label { font-size: var(--text-xs); color: var(--text-secondary); }

.results-summary {
  font-size: var(--text-sm);
  color: var(--text-600);
  margin: 0 0 12px;
}

.search-results { display: flex; flex-direction: column; gap: 12px; }

.result-card {
  border: 1px solid var(--border-base);
  border-radius: var(--radius-lg);
  padding: 14px 16px;
  transition: border-color 0.15s;
}

.result-card:hover { border-color: var(--accent-text); }

.result-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.result-rank {
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--warning-text);
}

.result-doc-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-900);
}

.result-similarity {
  margin-left: auto;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--accent-text);
}

.result-content {
  font-size: var(--text-sm);
  line-height: 1.65;
  color: var(--text-600);
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 200px;
  overflow-y: auto;
}

.search-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px 20px;
  color: var(--text-tertiary);
}

.search-empty-icon { width: 36px; height: 36px; }
.search-empty-title { font-size: var(--text-base); font-weight: 600; color: var(--text-600); margin: 0; }
.search-empty-desc { font-size: var(--text-sm); margin: 0; }

/* ===== 详情弹窗 ===== */
.detail-grid { display: flex; flex-direction: column; gap: 4px; }

.detail-row {
  display: flex;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-low);
}

.detail-row:last-child { border-bottom: none; }

.detail-label {
  width: 90px;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  flex-shrink: 0;
}

.detail-value {
  font-size: var(--text-sm);
  color: var(--text-900);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-error {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  background: rgba(var(--danger-rgb), 0.06);
  color: var(--danger-text);
  font-size: var(--text-sm);
}

.detail-error svg { width: 16px; height: 16px; flex-shrink: 0; }

/* ===== 响应式 ===== */
@media (max-width: 800px) {
  .knowledge-nav { display: none; }
  .doc-table-header, .doc-table-row {
    grid-template-columns: 32px 2fr 0.7fr 1fr 0.9fr 1fr;
  }
  .col-size, .col-time, .col-action { display: none; }
}
</style>
