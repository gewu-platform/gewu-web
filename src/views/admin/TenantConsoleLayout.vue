<template>
  <div class="tc-shell">
    <aside class="tc-shell__side">
      <div class="tc-shell__brand">
        <span class="tc-shell__brand-title">{{ $t('admin.tenantConsole') }}</span>
        <span v-if="tenantName" class="tc-shell__brand-tenant">{{ tenantName }}</span>
      </div>
      <div class="tc-shell__banner">
        <span class="tc-shell__banner-dot" aria-hidden="true" />
        {{ $t('admin.tenantViewHintRo') }}
      </div>
      <nav class="tc-shell__nav" role="tree">
        <router-link :to="`/tenant-console/${tenantId}`" class="tc-shell__item" exact-active-class="tc-shell__item--active">
          <svg aria-hidden="true" class="tc-shell__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" /></svg>
          <span class="tc-shell__item-label">{{ $t('admin.tenantOverview') }}</span>
        </router-link>
        <template v-for="m in consoleModules" :key="m.code">
          <router-link v-if="!m.target.to" :to="`/tenant-console/${tenantId}/${m.target.child}`" class="tc-shell__item" active-class="tc-shell__item--active">
            <span class="tc-shell__item-label">{{ m.name }}</span>
          </router-link>
          <a v-else :href="`#${m.target.to}`" class="tc-shell__item" @click.prevent="goWorkspace(m.target.to)">
            <span class="tc-shell__item-label">{{ m.name }}</span>
            <span class="tc-shell__ext" aria-hidden="true">↗</span>
          </a>
        </template>
      </nav>
      <div class="tc-shell__foot">
        <button type="button" class="tc-shell__exit" @click="exitTenant">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          {{ $t('admin.exitTenantView') }}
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
.tc-shell__exit svg { width: 14px; height: 14px; }
.tc-shell__main {
  min-width: 0;
  height: 100%;
  overflow-y: auto;
  padding: var(--space-3) var(--space-4) var(--space-5, 20px);
  background: var(--bg-tertiary);
}
.tc-shell__main > * { max-width: 1200px; }
</style>
