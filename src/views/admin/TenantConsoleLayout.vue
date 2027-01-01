<template>
  <div class="tc-shell" :class="{ 'tc-shell--collapsed': collapsed }">
    <aside class="tc-shell__side">
      <div class="tc-shell__brand">
        <template v-if="!collapsed">
          <span class="tc-shell__brand-title">{{ $t('admin.tenantConsole') }}</span>
          <span v-if="tenantName" class="tc-shell__brand-tenant">{{ tenantName }}</span>
        </template>
        <span v-else class="tc-shell__brand-mini" :title="$t('admin.tenantConsole')">租</span>
      </div>
      <div class="tc-shell__banner" :title="collapsed ? $t('admin.tenantViewHintRo') : undefined">
        <span class="tc-shell__banner-dot" aria-hidden="true" />
        <span v-if="!collapsed" class="tc-shell__banner-text">{{ $t('admin.tenantViewHintRo') }}</span>
      </div>
      <nav class="tc-shell__nav" role="tree">
        <router-link :to="`/tenant-console/${tenantId}`" class="tc-shell__item" exact-active-class="tc-shell__item--active">
          <svg aria-hidden="true" class="tc-shell__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" /></svg>
          <span class="tc-shell__item-label">{{ $t('admin.tenantOverview') }}</span>
        </router-link>
        <template v-for="m in consoleModules" :key="m.code">
          <router-link v-if="!m.target.to" :to="`/tenant-console/${tenantId}/${m.target.child}`" class="tc-shell__item" :title="collapsed ? m.name : undefined" active-class="tc-shell__item--active">
            <svg aria-hidden="true" class="tc-shell__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path :d="MODULE_ICONS[m.code] || MODULE_ICONS.default" /></svg>
            <span class="tc-shell__item-label">{{ m.name }}</span>
          </router-link>
          <a v-else :href="`#${m.target.to}`" class="tc-shell__item" :title="collapsed ? m.name : undefined" @click.prevent="goWorkspace(m.target.to)">
            <svg aria-hidden="true" class="tc-shell__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path :d="MODULE_ICONS[m.code] || MODULE_ICONS.default" /></svg>
            <span class="tc-shell__item-label">{{ m.name }}</span>
            <span v-if="!collapsed" class="tc-shell__ext" aria-hidden="true">↗</span>
          </a>
        </template>
      </nav>
      <div class="tc-shell__foot">
        <button type="button" class="tc-shell__collapse-btn" :title="collapsed ? $t('admin.expand') : $t('admin.collapse')" :aria-label="collapsed ? $t('admin.expand') : $t('admin.collapse')" @click="toggleCollapse">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline :points="collapsed ? '9 18 15 12 9 6' : '15 18 9 12 15 6'" />
          </svg>
          <span v-if="!collapsed">{{ $t('admin.collapse') }}</span>
        </button>
        <button type="button" class="tc-shell__exit" :title="collapsed ? $t('admin.exitTenantView') : undefined" @click="exitTenant">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span v-if="!collapsed">{{ $t('admin.exitTenantView') }}</span>
        </button>
      </div>
    </aside>
    <div class="tc-shell__main">
      <router-view />
    </div>
  </div>
</template>

<script setup>
/**
 * TenantConsoleLayout — 租户视角控制台骨架（V3.0.0 #2）：
 * 超管「进入租户」后：sessionStorage 写入 X-Tenant-Id 代访头 → 全站接口按该租户过滤；
 * 侧栏仅展示该租户已开通的菜单模块（tenant-modules catalog?tenantId），平台专属模块不展示。
 * 「退出租户视角」清除代访头并返回租户管理。
 */
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { message } from 'ant-design-vue'
import { listTenantModules } from '@/api/enterprise'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const tenantId = computed(() => {
  // 非平台管理员：只能进入自己所属租户视角（后端 JWT 已限定租户；前端也对齐路由参数）
  const auth = JSON.parse(localStorage.getItem('user') || '{}')
  if (!auth.admin && auth.tenantId) return String(auth.tenantId)
  return route.params.id
})
const tenantName = ref(decodeURIComponent(route.query.name || ''))
const modules = ref([])

// 侧栏收起（对齐 AdminLayout：60px 图标模式 + localStorage 记忆）
const collapsed = ref(localStorage.getItem('tenant-sidebar-collapsed') === '1')
function toggleCollapse() {
  collapsed.value = !collapsed.value
  localStorage.setItem('tenant-sidebar-collapsed', collapsed.value ? '1' : '0')
}

/** 模块 → 控制台子路由 / 工作台路由（工作台页面依赖代访头自动按租户过滤） */
const MODULE_TARGETS = {
  chat: { to: '/chat' },
  knowledge: { to: '/knowledge' },
  prompt: { to: '/prompt' },
  monitor: { to: '/monitor' },
  workflow: { to: '/agent' },
  agent: { child: 'agent' },
  models: { child: 'models' },
  bot: { child: 'bot' },
  schedules: { child: 'schedules' },
  enterprise: { child: 'billing' },
  members: { child: 'members' },
  roles: { child: 'roles' },
  grants: { child: 'grants' },
  audit: { child: 'audit' }
}

/** 模块图标（真实 SVG path，对齐 AdminLayout ICON_PATHS 风格；收起态 60px 图标模式用） */
const MODULE_ICONS = {
  agent: 'M12 8V4M8 4h8M5 8h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 13h6',
  models: 'M21 16V8l-9-5-9 5v8l9 5 9-5zM3.3 7.3 12 12l8.7-4.7M12 22V12',
  bot: 'M12 8V4M8 4h8M5 8h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 13h6',
  schedules: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  enterprise: 'M20 7h-4V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2H4v13h16zM2 13h20M8 7V3h8v4',
  members: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  roles: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  grants: 'M3 11h18v10H3zM7 11V7a5 5 0 0 1 10 0v4',
  audit: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6',
  chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  knowledge: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  prompt: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6',
  monitor: 'M22 12h-4l-3 9L9 3l-3 9H2',
  workflow: 'M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8',
  default: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
}

const consoleModules = computed(() =>
  modules.value
    .filter(m => m.enabled && !m.platformOnly && MODULE_TARGETS[m.code])
    .map(m => ({ ...m, target: MODULE_TARGETS[m.code] }))
)

async function loadCatalog() {
  try {
    const res = await listTenantModules(tenantId.value)
    const data = res && res.data !== undefined ? res.data : res
    modules.value = data.modules || []
  } catch (e) {
    message.error(t('common.failed') + (e.message || ''))
  }
}

function goWorkspace(to) {
  router.push(to)
}

function exitTenant() {
  sessionStorage.removeItem('admin-tenant-override')
  sessionStorage.removeItem('tenant-console-readonly')
  const u = JSON.parse(localStorage.getItem('user') || '{}')
  router.push(u.admin ? '/admin/enterprise' : '/admin')
}

watch(tenantId, () => {
  if (tenantId.value) {
    sessionStorage.setItem('admin-tenant-override', String(tenantId.value))
    // 租户视角只读：非 GET 请求前端也拦（后端对超管代访同样 403）
    sessionStorage.setItem('tenant-console-readonly', '1')
    loadCatalog()
  }
}, { immediate: true })

onMounted(() => {
  if (!tenantName.value && route.query.name) tenantName.value = decodeURIComponent(route.query.name)
})
</script>

<style scoped>
.tc-shell {
  flex: 1;
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr);
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}
.tc-shell--collapsed { grid-template-columns: 60px minmax(0, 1fr); }
.tc-shell--collapsed .tc-shell__item { justify-content: center; padding: 8px 0; }
.tc-shell--collapsed .tc-shell__item-label,
.tc-shell--collapsed .tc-shell__ext { display: none; }
.tc-shell--collapsed .tc-shell__banner-text { display: none; }
.tc-shell--collapsed .tc-shell__brand { align-items: center; padding: var(--space-3) var(--space-2); }
.tc-shell--collapsed .tc-shell__banner { justify-content: center; padding: 8px 6px; }
.tc-shell--collapsed .tc-shell__foot { display: flex; flex-direction: column; gap: var(--space-1); }
.tc-shell--collapsed .tc-shell__collapse-btn,
.tc-shell--collapsed .tc-shell__exit { justify-content: center; }
.tc-shell__side {
  background: var(--admin-sidebar);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
}
.tc-shell__brand {
  padding: var(--space-3) var(--space-4) var(--space-2);
  border-bottom: 1px solid var(--admin-sidebar-border);
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex-shrink: 0;
}
.tc-shell__brand-title { font-size: 13px; font-weight: 600; color: var(--admin-sidebar-text); letter-spacing: 0.02em; }
.tc-shell__brand-tenant { font-size: 12px; color: var(--warning-strong); }
.tc-shell__brand-mini { font-size: 16px; font-weight: 700; color: var(--admin-sidebar-text); text-align: center; }
.tc-shell__banner {
  margin: var(--space-2) 8px 0;
  padding: 8px 10px;
  border-radius: var(--radius-sm, 6px);
  background: rgba(253, 230, 138, 0.14);
  color: var(--warning-strong);
  font-size: 11px;
  line-height: 16px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.tc-shell__banner-dot { width: 6px; height: 6px; border-radius: 999px; background: var(--warning); flex-shrink: 0; }
.tc-shell__banner-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tc-shell__nav { display: flex; flex-direction: column; gap: 2px; flex: 1; padding: 8px; }
.tc-shell__item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--radius-sm, 6px);
  font-size: var(--text-sm, 13px);
  line-height: 20px;
  color: var(--admin-sidebar-text);
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.tc-shell__item:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-text); }
.tc-shell__item--active { background: var(--admin-sidebar-active); color: var(--admin-sidebar-text); font-weight: 500; }
.tc-shell__item-icon { width: 15px; height: 15px; opacity: 0.85; flex-shrink: 0; }
.tc-shell__item-label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tc-shell__ext { opacity: 0.6; font-size: 12px; }
.tc-shell__foot {
  flex-shrink: 0;
  border-top: 1px solid var(--admin-sidebar-border);
  padding: var(--space-2) 8px;
}
.tc-shell__exit {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  background: transparent;
  border-radius: var(--radius-sm, 6px);
  color: var(--admin-sidebar-text); opacity: 0.75;
  font-size: 12px;
  cursor: pointer;
}
.tc-shell__exit:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-text); }
.tc-shell__exit svg { width: 14px; height: 14px; flex-shrink: 0; }
.tc-shell__collapse-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 6px 8px;
  margin-bottom: var(--space-1);
  border: 0;
  background: transparent;
  border-radius: var(--radius-sm, 6px);
  color: var(--admin-sidebar-text); opacity: 0.75;
  font-size: 12px;
  cursor: pointer;
}
.tc-shell__collapse-btn:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-text); }
.tc-shell__collapse-btn svg { width: 14px; height: 14px; flex-shrink: 0; }
.tc-shell__main {
  min-width: 0;
  height: 100%;
  overflow-y: auto;
  padding: var(--space-3) var(--space-4) var(--space-5, 20px);
  background: var(--bg-tertiary);
}
.tc-shell__main > * { max-width: 1200px; margin-left: auto; margin-right: auto; }
</style>
