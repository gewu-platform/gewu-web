<template>
  <div class="admin-overview">
    <GPageHeader :title="$t('admin.overview')" :description="$t('admin.overviewDesc')" />

    <!-- 真实统计：租户 / 成员 / Agent / 调度 -->
    <div class="admin-overview__stats">
      <GStatCard :label="$t('admin.statTenants')" :value="stats.tenants" :hint="$t('admin.statTenantsHint')" />
      <GStatCard :label="$t('admin.statMembers')" :value="stats.members" :hint="$t('admin.statMembersHint')" />
      <GStatCard :label="$t('admin.statAgents')" :value="stats.agents" :hint="$t('admin.statAgentsHint')" />
      <GStatCard :label="$t('admin.statSchedules')" :value="stats.schedules" :hint="$t('admin.statSchedulesHint')" />
    </div>

    <h3 class="admin-overview__section-title">{{ $t('admin.modulesTitle') }}</h3>
    <div class="admin-overview__grid">
      <router-link v-for="entry in entries" :key="entry.code" :to="entry.route" class="admin-overview__card">
        <span class="admin-overview__card-name">{{ $t(entry.nameKey) }}</span>
        <span class="admin-overview__card-desc">{{ moduleDesc(entry.code) }}</span>
        <span class="admin-overview__card-route">{{ entry.route }}</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
/**
 * AdminOverview — 管理控制台概览（Phase 3 企业级重构）：
 * 真实业务统计（租户/成员/Agent/调度）+ 带描述的模块入口卡片。
 */
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import GStatCard from '@/components/ui/GStatCard.vue'
import { ADMIN_MODULES, isEntryVisible } from '@/design/modules'
import { useAuthStore } from '@/stores/auth'
import { listTenants } from '@/api/enterprise'
import { listSchedules } from '@/api/admin'
import { listAgentDefinitions } from '@/api/admin'
import { listMembers } from '@/api/enterprise'

const { t } = useI18n()
const authStore = useAuthStore()

const stats = reactive({ tenants: '-', members: '-', agents: '-', schedules: '-' })

const MODULE_DESCS = {
  agent: 'admin.descAgent',
  bot: 'admin.descBot',
  models: 'admin.descModels',
  schedules: 'admin.descSchedules',
  enterprise: 'admin.descEnterprise',
  members: 'admin.descMembers',
  roles: 'admin.descRoles',
  grants: 'admin.descGrants',
  audit: 'admin.descAudit'
}
function moduleDesc(code) {
  const key = MODULE_DESCS[code]
  return key ? t(key) : ''
}

const entries = computed(() =>
  ADMIN_MODULES.filter(e => e.code !== 'overview' && isEntryVisible(e, authStore)))

onMounted(async () => {
  const jobs = []
  jobs.push(listTenants().then(r => { stats.tenants = (r.data || []).length }).catch(() => {}))
  jobs.push(listAgentDefinitions().then(r => { stats.agents = (r.data || []).length }).catch(() => {}))
  jobs.push(listSchedules().then(r => { stats.schedules = (r.data || []).length }).catch(() => {}))
  jobs.push(listMembers().then(r => { stats.members = (r.data || []).length }).catch(() => {}))
  await Promise.all(jobs)
})
</script>

<style scoped>
.admin-overview__stats {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-3);
  margin-bottom: var(--space-5, 20px);
}
.admin-overview__section-title {
  margin: 0 0 var(--space-2);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-900);
}
.admin-overview__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-3);
}
.admin-overview__card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: var(--space-4);
  background: var(--bg-primary);
  border: 1px solid var(--border-default, var(--border));
  border-radius: var(--radius-md);
  text-decoration: none;
  transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.15s ease;
}
.admin-overview__card:hover { border-color: var(--accent-500); background: var(--accent-a1); }
.admin-overview__card:focus-visible { outline: 2px solid var(--accent-600); outline-offset: 1px; }
.admin-overview__card-name { font-size: 14px; font-weight: 600; color: var(--text-900); }
.admin-overview__card-desc { font-size: 12px; color: var(--text-500); line-height: 1.5; }
.admin-overview__card-route { font-size: 11px; color: var(--text-400, var(--text-500)); }
</style>
