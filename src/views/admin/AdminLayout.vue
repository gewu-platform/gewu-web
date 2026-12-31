<template>
  <div class="admin-shell">
    <!-- 深色侧栏（企业级惯例：藏青，对齐顶栏 --nav） -->
    <aside class="admin-shell__side">
      <div class="admin-shell__brand">
        <span class="admin-shell__brand-title">{{ $t('admin.console') }}</span>
        <span v-if="tenantName" class="admin-shell__brand-tenant">{{ tenantName }}</span>
      </div>
      <nav class="admin-shell__nav">
        <template v-for="group in groupedEntries" :key="group.label">
          <div class="admin-shell__group">{{ group.label }}</div>
          <router-link
            v-for="entry in group.entries"
            :key="entry.code"
            :to="entry.route"
            class="admin-shell__item"
            active-class="admin-shell__item--active"
            :exact-active-class="entry.code === 'overview' ? 'admin-shell__item--active' : ''"
          >
            <svg aria-hidden="true" class="admin-shell__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path :d="ICON_PATHS[entry.code] || ICON_PATHS.overview" />
            </svg>
            <span class="admin-shell__item-label">{{ $t(entry.nameKey) }}</span>
          </router-link>
        </template>
      </nav>
      <div class="admin-shell__foot">
        <span class="admin-shell__foot-user">{{ userName }}</span>
        <span class="admin-shell__foot-role">{{ roleLabel }}</span>
      </div>
    </aside>

    <div class="admin-shell__main">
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
 * grid 布局（224px 侧栏 + 自适应内容，修复 flex 收缩窄列）+ 深色分组侧栏（含图标）。
 * 导航分组由模块注册表推导；可见性 = 权限点 × 租户模块开通（平台管理员旁路）。
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ADMIN_MODULES, isEntryVisible } from '@/design/modules'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const route = useRoute()
const { t } = useI18n()

const visibleEntries = computed(() => ADMIN_MODULES.filter(e => isEntryVisible(e, authStore)))

/** 分组：概览 / 资产与编排 / 运营 / 治理 */
const GROUPS = [
  { label: 'admin.group.overview', codes: ['overview'] },
  { label: 'admin.group.assets', codes: ['agent', 'bot', 'models'] },
  { label: 'admin.group.ops', codes: ['schedules', 'enterprise'] },
  { label: 'admin.group.governance', codes: ['members', 'roles', 'grants', 'audit'] }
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

const userName = computed(() => (authStore.user || {}).username || '-')
const tenantName = computed(() => {
  const id = (authStore.user || {}).tenantId
  return id ? `租户 #${id}` : ''
})
const roleLabel = computed(() => {
  const u = authStore.user || {}
  if (u.admin) return t('admin.platformAdmin')
  const codes = u.accessCodes || []
  return `${codes.length} ${t('admin.permissionCount')}`
})

const crumbs = computed(() => {
  const admin = ADMIN_MODULES.find(m => m.route === route.path)
  const crumbs = [{ label: t('admin.console'), to: '/admin' }]
  if (admin && admin.code !== 'overview') crumbs.push({ label: t(admin.nameKey) })
  return crumbs
})
</script>

<style scoped>
/* grid 而非 flex：两列宽度确定，不随内容收缩（修复窄列根因） */
.admin-shell {
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr);
  gap: var(--space-4);
  width: 100%;
  min-height: calc(100vh - 64px);
}

/* ---- 深色侧栏 ---- */
.admin-shell__side {
  background: var(--nav, #1E3A5F);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-2) var(--space-2);
  display: flex;
  flex-direction: column;
  min-height: 0;
  position: sticky;
  top: var(--space-3);
  max-height: calc(100vh - 88px);
  overflow-y: auto;
}
.admin-shell__brand {
  padding: var(--space-2) var(--space-3) var(--space-3);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  margin-bottom: var(--space-2);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.admin-shell__brand-title {
  font-size: 13px;
  font-weight: 600;
  color: #FFFFFF;
  letter-spacing: 0.02em;
}
.admin-shell__brand-tenant { font-size: 11px; color: rgba(255, 255, 255, 0.55); }
.admin-shell__nav { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.admin-shell__group {
  font-size: 11px;
  line-height: 16px;
  color: rgba(255, 255, 255, 0.45);
  padding: var(--space-3) var(--space-3) var(--space-1);
}
.admin-shell__item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 12px;
  padding: 7px 12px;
  border-radius: var(--radius-sm, 6px);
  font-size: var(--text-sm, 13px);
  line-height: 20px;
  color: rgba(255, 255, 255, 0.78);
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.admin-shell__item:hover { background: rgba(255, 255, 255, 0.08); color: #FFFFFF; }
.admin-shell__item:focus-visible { outline: 2px solid #94B5FF; outline-offset: 1px; }
.admin-shell__item--active {
  background: rgba(255, 255, 255, 0.14);
  color: #FFFFFF;
  font-weight: 500;
}
.admin-shell__item-icon { width: 15px; height: 15px; flex-shrink: 0; opacity: 0.85; }
.admin-shell__item-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.admin-shell__foot {
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  padding: var(--space-2) var(--space-3) var(--space-1);
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.admin-shell__foot-user { font-size: 12px; color: rgba(255, 255, 255, 0.85); }
.admin-shell__foot-role { font-size: 11px; color: rgba(255, 255, 255, 0.5); }

/* ---- 内容区（顶部不贴边） ---- */
.admin-shell__main {
  min-width: 0;
  max-width: 1200px;
  width: 100%;
  padding: var(--space-3) var(--space-1) var(--space-2) 0;
}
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
</style>
