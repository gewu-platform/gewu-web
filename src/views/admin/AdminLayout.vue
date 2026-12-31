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
            {{ $t(entry.nameKey) }}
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
 * 深色侧栏 + 分组导航 + 内容区（grid 布局，不依赖 flex 收缩）。
 * 导航分组由模块注册表推导；可见性 = 权限点 × 租户模块开通（管理员旁路）。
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

/** 分组：概览 / 资产与编排 / 运营 / 治理（企业级导航信息架构） */
const GROUPS = [
  { label: 'admin.group.overview', codes: ['overview'] },
  { label: 'admin.group.assets', codes: ['agent', 'bot', 'models'] },
  { label: 'admin.group.ops', codes: ['schedules', 'enterprise'] },
  { label: 'admin.group.governance', codes: ['members', 'roles', 'grants', 'audit'] }
]

const groupedEntries = computed(() => {
  const byCode = Object.fromEntries(visibleEntries.value.map(e => [e.code, e]))
  const groups = []
  for (const g of GROUPS) {
    const entries = g.codes.map(c => byCode[c]).filter(Boolean)
    if (entries.length) groups.push({ label: g.label, entries })
  }
  // 兜底：注册表新增了未分组条目也展示（防止漏项）
  const grouped = new Set(GROUPS.flatMap(g => g.codes))
  const rest = visibleEntries.value.filter(e => !grouped.has(e.code))
  if (rest.length) groups.push({ label: 'admin.group.other', entries: rest })
  return groups.map(g => ({ label: t(g.label), entries: g.entries }))
})

const userName = computed(() => (authStore.user || {}).username || '-')
const tenantName = computed(() => {
  const id = (authStore.user || {}).tenantId
  return id ? `租户 #${id}` : ''
})
const roleLabel = computed(() => {
  const codes = (authStore.user || {}).accessCodes || []
  if ((authStore.user || {}).admin) return t('admin.platformAdmin')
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
.admin-shell {
  /* grid 而非 flex：两列宽度确定，不随内容收缩（修复窄列根因） */
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr);
  gap: var(--space-4);
  width: 100%;
  min-height: calc(100vh - 64px);
}

/* ---- 深色侧栏（企业级：与顶栏藏青同源） ---- */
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
.admin-shell__nav { display: flex; flex-direction: column; gap: 1px; flex: 1; }
.admin-shell__group {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
  padding: var(--space-2) var(--space-3) var(--space-1);
  text-transform: none;
}
.admin-shell__item {
  display: block;
  padding: 8px 12px;
  border-radius: var(--radius-sm, 6px);
  font-size: var(--text-sm, 13px);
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
.admin-shell__foot {
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  padding: var(--space-2) var(--space-3) var(--space-1);
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.admin-shell__foot-user { font-size: 12px; color: rgba(255, 255, 255, 0.85); }
.admin-shell__foot-role { font-size: 11px; color: rgba(255, 255, 255, 0.5); }

/* ---- 内容区 ---- */
.admin-shell__main {
  min-width: 0;
  max-width: 1200px;
  width: 100%;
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
