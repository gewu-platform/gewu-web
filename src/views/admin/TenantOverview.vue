<template>
  <div class="tenant-overview">
    <div class="tenant-overview__head">
      <h2 class="tenant-overview__title">{{ tenantName || $t('admin.tenantN', { n: tenantId }) }}</h2>
      <p class="tenant-overview__desc">{{ $t('admin.tenantOverviewDesc') }}</p>
    </div>

    <div class="tenant-overview__stats">
      <div class="stat-card">
        <span class="stat-card__label">{{ $t('settings.enterprise.colBalance') }}</span>
        <span class="stat-card__value">{{ tenantInfo.balance ?? '—' }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-card__label">{{ $t('admin.statsEnabledModules') }}</span>
        <span class="stat-card__value">{{ enabledModules.length }}</span>
      </div>
      <div class="stat-card">
        <span class="stat-card__label">{{ $t('settings.enterprise.colStatus') }}</span>
        <span class="stat-card__value">{{ tenantInfo.disabled ? $t('settings.enterprise.disabled') : $t('settings.enterprise.enabled') }}</span>
      </div>
    </div>

    <h3 class="tenant-overview__section">{{ $t('admin.enabledModules') }}</h3>
    <div class="tenant-overview__grid">
      <button
        v-for="m in consoleModules"
        :key="m.code"
        type="button"
        class="module-card"
        @click="openModule(m)"
      >
        <div class="module-card__name">{{ m.name }}</div>
        <div class="module-card__code">{{ m.code }}</div>
      </button>
      <EmptyState
        v-if="consoleModules.length === 0"
        icon="grid"
        :title="$t('admin.noEnabledModules')"
        :desc="$t('empty.modules.desc')"
      />
    </div>
  </div>
</template>

<script setup>
/**
 * TenantOverview — 租户视角概览（V3.0.0 #2）：租户信息 + 已开通模块卡片直达。
 */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const tenantId = computed(() => route.params.id)
const tenantName = computed(() => decodeURIComponent(route.query.name || ''))
const tenantInfo = computed(() => route.query.balance !== undefined ? { balance: route.query.balance, disabled: route.query.disabled === '1' } : {})

// 与 TenantConsoleLayout 保持一致的模块映射
const MODULE_TARGETS = {
  chat: { to: '/chat' }, knowledge: { to: '/knowledge' }, prompt: { to: '/prompt' },
  monitor: { to: '/monitor' }, workflow: { to: '/agent' },
  agent: { child: 'agent' }, models: { child: 'models' }, bot: { child: 'bot' },
  schedules: { child: 'schedules' }, enterprise: { child: 'billing' },
  members: { child: 'members' }, roles: { child: 'roles' }, grants: { child: 'grants' }, audit: { child: 'audit' }
}

// 模块目录由 Layout 加载；此处通过注入的父级数据不可行，直接自己拉一份（同 API，代访头已生效）
import { ref, onMounted } from 'vue'
import { listTenantModules } from '@/api/enterprise'
import { useI18n } from 'vue-i18n'
import EmptyState from '@/components/EmptyState.vue'
const { t } = useI18n()
const modules = ref([])
const consoleModules = computed(() =>
  modules.value
    .filter(m => m.enabled && !m.platformOnly && MODULE_TARGETS[m.code])
    .map(m => ({ ...m, target: MODULE_TARGETS[m.code] }))
)
const enabledModules = computed(() => modules.value.filter(m => m.enabled && !m.platformOnly))
onMounted(async () => {
  try {
    const res = await listTenantModules(tenantId.value)
    const data = res && res.data !== undefined ? res.data : res
    modules.value = data.modules || []
  } catch (e) { /* 静默：Layout 已有报错路径 */ }
})

function openModule(m) {
  if (m.target.to) router.push(m.target.to)
  else router.push(`/tenant-console/${tenantId.value}/${m.target.child}`)
}
</script>

<style scoped>
.tenant-overview__head { margin-bottom: var(--space-4); }
.tenant-overview__title { font-size: 20px; font-weight: 600; color: var(--text-900); margin: 0 0 4px; }
.tenant-overview__desc { font-size: 13px; color: var(--text-500); margin: 0; }
.tenant-overview__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-3);
  margin-bottom: var(--space-5, 20px);
}
.stat-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stat-card__label { font-size: 12px; color: var(--text-500); }
.stat-card__value { font-size: 20px; font-weight: 600; color: var(--text-900); }
.tenant-overview__section { font-size: 14px; font-weight: 600; color: var(--text-700); margin: 0 0 var(--space-2); }
.tenant-overview__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-3);
}
.module-card {
  text-align: left;
  background: var(--bg-primary);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.module-card:hover { border-color: var(--accent-500); box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06); }
.module-card__name { font-size: 14px; font-weight: 500; color: var(--text-800); margin-bottom: 4px; }
.module-card__code { font-size: 12px; color: var(--text-400); font-family: var(--font-mono, monospace); }
/* .module-empty 已归一 → EmptyState（UI 重构 T4） */
</style>
