<template>
  <div class="admin-shell" :class="{ 'admin-shell--collapsed': collapsed }">
    <!-- 深色侧栏：全高贴底 + 可收缩 + 多级树 -->
    <aside class="admin-shell__side">
      <div class="admin-shell__brand">
        <span v-if="!collapsed" class="admin-shell__brand-title">{{ $t('admin.console') }}</span>
        <span v-if="!collapsed && tenantName" class="admin-shell__brand-tenant">{{ tenantName }}</span>
        <span v-if="collapsed" class="admin-shell__brand-mini">格</span>
      </div>
      <nav class="admin-shell__nav" role="tree">
        <template v-for="group in groupedEntries" :key="group.label">
          <div v-if="!collapsed" class="admin-shell__group">{{ group.label }}</div>
          <div v-else class="admin-shell__group-sm" aria-hidden="true" />
          <template v-for="entry in group.entries" :key="entry.code">
            <!-- 叶子节点 -->
            <router-link
              v-if="!entry.children || !entry.children.length || collapsed"
              :to="entry.route"
              class="admin-shell__item"
              active-class="admin-shell__item--active"
              :exact-active-class="entry.code === 'overview' ? 'admin-shell__item--active' : ''"
              :title="collapsed ? $t(entry.nameKey) : undefined"
            >
              <svg aria-hidden="true" class="admin-shell__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path :d="ICON_PATHS[entry.code] || ICON_PATHS.overview" />
              </svg>
              <span v-if="!collapsed" class="admin-shell__item-label">{{ $t(entry.nameKey) }}</span>
            </router-link>
            <!-- 父节点（可展开树） -->
            <template v-else>
              <button
                type="button"
                class="admin-shell__item admin-shell__item--parent"
                :class="{ 'admin-shell__item--active': isParentActive(entry) }"
                :aria-expanded="isExpanded(entry.code)"
                @click="toggleExpand(entry.code)"
              >
                <svg aria-hidden="true" class="admin-shell__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path :d="ICON_PATHS[entry.code] || ICON_PATHS.overview" />
                </svg>
                <span class="admin-shell__item-label">{{ $t(entry.nameKey) }}</span>
                <svg class="admin-shell__chevron" :class="{ 'admin-shell__chevron--open': isExpanded(entry.code) }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              <div v-show="isExpanded(entry.code)" class="admin-shell__children" role="group">
                <router-link
                  v-for="child in visibleChildren(entry)"
                  :key="child.code + child.route"
                  :to="child.route"
                  class="admin-shell__item admin-shell__item--child"
                  active-class="admin-shell__item--active"
                >
                  <span class="admin-shell__item-label">{{ $t(child.nameKey) }}</span>
                </router-link>
              </div>
            </template>
          </template>
        </template>
      </nav>
      <div class="admin-shell__foot">
        <button type="button" class="admin-shell__collapse-btn" :title="collapsed ? $t('admin.expand') : $t('admin.collapse')" @click="toggleCollapse">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline :points="collapsed ? '9 18 15 12 9 6' : '15 18 9 12 15 6'" />
          </svg>
          <span v-if="!collapsed">{{ $t('admin.collapse') }}</span>
        </button>
        <div v-if="canEnterTenantView" class="admin-shell__foot-tenant">
          <router-link :to="`/tenant-console/${authStore.user.tenantId}`" class="admin-shell__foot-enter">
            {{ $t('admin.enterTenantView') }}
          </router-link>
        </div>
        <div v-if="!collapsed" class="admin-shell__foot-id">
          <span class="admin-shell__foot-user">{{ userName }}</span>
          <span class="admin-shell__foot-role">{{ roleLabel }}</span>
        </div>
      </div>
    </aside>

    <!-- 内容区：独立滚动 -->
    <div class="admin-shell__main">
      <div v-if="tenantOverride" class="admin-shell__override">
        <span class="admin-shell__override-text">{{ $t('admin.tenantViewHint') }}（X-Tenant-Id: {{ tenantOverride }}）</span>
        <button type="button" class="admin-shell__override-exit" @click="exitTenantOverride">{{ $t('admin.exitTenantView') }}</button>
      </div>
      <nav v-if="crumbs.length > 1" class="admin-shell__crumbs" aria-label="Breadcrumb">
        <template v-for="(c, i) in crumbs" :key="i">
          <router-link v-if="c.to && i < crumbs.length - 1" :to="c.to" class="admin-shell__crumb">{{ c.label }}</router-link>
          <span v-else class="admin-shell__crumb admin-shell__crumb--current">{{ c.label }}</span>
          <span v-if="i < crumbs.length - 1" class="admin-shell__sep" aria-hidden="true">/</span>
        </template>
      </nav>
      <router-view />
    </div>
  </div>
</template>

<script setup>
/**
 * AdminLayout — 管理控制台骨架（Phase 3 企业级重构）：
 * - 全高双列 grid：侧栏独立滚动、内容区独立滚动（修复内容截断/无滚动）
 * - 侧栏贴底不悬空 + 可收缩（60px 图标模式，localStorage 记忆）
 * - 多级树：children 子模块可展开（当前路由所在分组自动展开）
 */
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ADMIN_MODULES, isEntryVisible, breadcrumbsFor } from '@/design/modules'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const route = useRoute()
const { t } = useI18n()

const visibleEntries = computed(() => {
  return ADMIN_MODULES.filter(e => {
    if (e.children && e.children.length) {
      // 父节点至少有一个可见子项才显示（或自身有权限）
      const anyChild = e.children.some(c => isEntryVisible(c, authStore))
      return anyChild || isEntryVisible(e, authStore)
    }
    return isEntryVisible(e, authStore)
  })
})

function visibleChildren(entry) {
  return (entry.children || []).filter(c => isEntryVisible(c, authStore))
}

const GROUPS = [
  { label: 'admin.group.overview', codes: ['overview'] },
  { label: 'admin.group.assets', codes: ['agent', 'bot', 'models'] },
  { label: 'admin.group.ops', codes: ['schedules'] },
  { label: 'admin.group.governance', codes: ['enterprise'] }
]

const ICON_PATHS = {
  overview: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  agent: 'M12 8V4M8 4h8M5 8h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM9 13h6',
  bot: 'M12 8V4M8 4h8M5 8h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 13h6',
  models: 'M21 16V8l-9-5-9 5v8l9 5 9-5zM3.3 7.3 12 12l8.7-4.7M12 22V12',
  schedules: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  enterprise: 'M20 7h-4V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2H4v13h16zM2 13h20M8 7V3h8v4',
  members: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  roles: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  grants: 'M3 11h18v10H3zM7 11V7a5 5 0 0 1 10 0v4',
  audit: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6'
}

const groupedEntries = computed(() => {
  const byCode = Object.fromEntries(visibleEntries.value.map(e => [e.code, e]))
  const groups = []
  for (const g of GROUPS) {
    const entries = g.codes.map(c => byCode[c]).filter(Boolean)
    if (entries.length) groups.push({ label: t(g.label), entries })
  }
  const grouped = new Set(GROUPS.flatMap(g => g.codes))
  const rest = visibleEntries.value.filter(e => !grouped.has(e.code))
  if (rest.length) groups.push({ label: t('admin.group.other'), entries: rest })
  return groups
})

// ---- 收缩（localStorage 记忆） ----
const collapsed = ref(localStorage.getItem('admin-sidebar-collapsed') === '1')
function toggleCollapse() {
  collapsed.value = !collapsed.value
  localStorage.setItem('admin-sidebar-collapsed', collapsed.value ? '1' : '0')
}

// ---- 树展开状态（当前路由所在父节点自动展开） ----
const expanded = ref(new Set())
function isExpanded(code) { return expanded.value.has(code) }
function toggleExpand(code) {
  const next = new Set(expanded.value)
  if (next.has(code)) next.delete(code)
  else next.add(code)
  expanded.value = next
}
function isParentActive(entry) {
  return entry.route === route.path || (entry.children || []).some(c => c.route === route.path)
}
watch(() => route.path, path => {
  const parent = ADMIN_MODULES.find(m => (m.children || []).some(c => c.route === path))
  if (parent && !expanded.value.has(parent.code)) {
    const next = new Set(expanded.value)
    next.add(parent.code)
    expanded.value = next
  }
}, { immediate: true })

const userName = computed(() => (authStore.user || {}).username || '-')
const tenantName = computed(() => {
  const id = (authStore.user || {}).tenantId
  // V3.0.1 B3.4：「租户 #n」词典化
  return id ? t('admin.tenantN', { n: id }) : ''
})
const roleLabel = computed(() => {
  const u = authStore.user || {}
  if (u.admin) return t('admin.platformAdmin')
  const codes = u.accessCodes || []
  return `${codes.length} ${t('admin.permissionCount')}`
})

const crumbs = computed(() => breadcrumbsFor(route.path, t))

// 租户视角代访横幅（超管进入租户后误入 /admin 时的可见性提示）
const tenantOverride = ref(sessionStorage.getItem('admin-tenant-override') || '')
watch(() => route.path, () => {
  tenantOverride.value = sessionStorage.getItem('admin-tenant-override') || ''
})
function exitTenantOverride() {
  sessionStorage.removeItem('admin-tenant-override')
  tenantOverride.value = ''
}

// 非超管（租户管理员等）进入自身租户只读视角的入口
const canEnterTenantView = computed(() => {
  const u = authStore.user || {}
  return !u.admin && !!u.tenantId
})
</script>

<style scoped>
/* 全高双列 grid：侧栏 + 内容区各自独立滚动（修复内容被 overflow:hidden 截断） */
.admin-shell {
  flex: 1;
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr);
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
.admin-shell--collapsed { grid-template-columns: 60px minmax(0, 1fr); }

/* ---- 深色侧栏：全高贴底，不在底部留悬空 ---- */
.admin-shell__side {
  background: var(--admin-sidebar);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
}
.admin-shell__brand {
  padding: var(--space-3) var(--space-4) var(--space-2);
  border-bottom: 1px solid var(--admin-sidebar-border);
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex-shrink: 0;
}
.admin-shell__brand-title { font-size: 13px; font-weight: 600; color: var(--admin-sidebar-text); letter-spacing: 0.02em; }
.admin-shell__brand-tenant { font-size: 11px; color: var(--admin-sidebar-text); opacity: 0.65; }
.admin-shell__brand-mini { font-size: 16px; font-weight: 700; color: var(--admin-sidebar-text); text-align: center; }

.admin-shell__nav { display: flex; flex-direction: column; gap: 2px; flex: 1; padding: 4px 8px 8px; }
.admin-shell__group {
  font-size: 11px;
  line-height: 16px;
  color: var(--admin-sidebar-text); opacity: 0.55;
  padding: var(--space-3) 8px var(--space-1);
}
.admin-shell__group-sm { height: 8px; }

.admin-shell__item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 10px;
  border: 0;
  background: transparent;
  border-radius: var(--radius-sm, 6px);
  font-size: var(--text-sm, 13px);
  line-height: 20px;
  color: var(--admin-sidebar-text);
  text-decoration: none;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.15s ease, color 0.15s ease;
  box-sizing: border-box;
}
.admin-shell__item:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-text); }
.admin-shell__item:focus-visible { outline: 2px solid var(--accent-300); outline-offset: 1px; }
.admin-shell__item--active {
  background: var(--admin-sidebar-active);
  color: var(--admin-sidebar-text);
  font-weight: 500;
}
.admin-shell__item-icon { width: 15px; height: 15px; flex-shrink: 0; opacity: 0.85; }
.admin-shell__item-label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.admin-shell__item--parent .admin-shell__item-label { flex: 1; }
.admin-shell__chevron { width: 13px; height: 13px; opacity: 0.6; transition: transform 0.15s ease; flex-shrink: 0; }
.admin-shell__chevron--open { transform: rotate(180deg); }

.admin-shell__children {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin-left: 18px;
  padding-left: 8px;
  border-left: 1px solid var(--admin-sidebar-border);
}
.admin-shell__item--child { padding: 6px 10px; font-size: 13px; }

.admin-shell--collapsed .admin-shell__item { justify-content: center; padding: 8px 0; }
.admin-shell--collapsed .admin-shell__brand { padding: var(--space-3) var(--space-2); }

.admin-shell__foot {
  flex-shrink: 0;
  border-top: 1px solid var(--admin-sidebar-border);
  padding: var(--space-2) 8px var(--space-2);
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.admin-shell__collapse-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border: 0;
  background: transparent;
  border-radius: var(--radius-sm, 6px);
  color: var(--admin-sidebar-text); opacity: 0.75;
  font-size: 12px;
  cursor: pointer;
}
.admin-shell__collapse-btn:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-text); }
.admin-shell__collapse-btn svg { width: 14px; height: 14px; }
.admin-shell--collapsed .admin-shell__collapse-btn { justify-content: center; }
.admin-shell__foot-id { display: flex; flex-direction: column; gap: 1px; padding: 0 8px; }
.admin-shell__foot-user { font-size: 12px; color: var(--admin-sidebar-text); opacity: 0.92; }
.admin-shell__foot-role { font-size: 11px; color: var(--admin-sidebar-text); opacity: 0.6; }

/* ---- 内容区：独立滚动 ---- */
.admin-shell__main {
  min-width: 0;
  height: 100%;
  overflow-y: auto;
  padding: var(--space-3) var(--space-4) var(--space-5, 20px);
}
.admin-shell__main > * { max-width: 1200px; margin-left: auto; margin-right: auto; }
/* 子页面自带滚动容器的统一收编：滚动权交给 admin-shell__main，避免双滚动条 */
.admin-shell__main :deep(.agent-view) { height: auto; overflow-y: visible; }
.admin-shell__main :deep(.settings-section) { margin-bottom: 24px; }

.admin-shell__crumbs {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: 12px;
  color: var(--text-500);
  margin-bottom: var(--space-2);
}
.admin-shell__crumb { color: var(--text-500); text-decoration: none; }
.admin-shell__crumb:hover { color: var(--accent-600); }
.admin-shell__crumb--current { color: var(--text-700); }
.admin-shell__sep { color: var(--text-400, var(--text-500)); }

.admin-shell__override {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: 6px 12px;
  border-radius: var(--radius-sm, 6px);
  background: rgba(217, 119, 6, 0.1);
  border: 1px solid rgba(217, 119, 6, 0.35);
  color: var(--warning-strong);
  font-size: 12px;
  margin-bottom: var(--space-2);
}
.admin-shell__override-exit {
  border: 0;
  background: transparent;
  color: var(--warning-strong);
  font-size: 12px;
  cursor: pointer;
  text-decoration: underline;
}
.admin-shell__foot-enter {
  display: block;
  padding: 6px 8px;
  border-radius: var(--radius-sm, 6px);
  font-size: 12px;
  color: var(--admin-sidebar-text); opacity: 0.85;
  text-decoration: none;
  border: 1px solid var(--admin-sidebar-border);
  text-align: center;
  margin-bottom: var(--space-1);
}
.admin-shell__foot-enter:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-text); }
</style>
