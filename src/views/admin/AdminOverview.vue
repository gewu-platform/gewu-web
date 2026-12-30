<template>
  <div class="admin-overview">
    <GPageHeader :title="$t('admin.overview')" :description="$t('admin.overviewDesc')" />

    <div class="admin-overview__identity">
      <GStatCard :label="$t('admin.whoami')" :value="userName" :hint="tenantHint" />
      <GStatCard :label="$t('admin.roles')" :value="roleHint" :hint="permHint" />
    </div>

    <h3 class="admin-overview__section-title">{{ $t('admin.modulesTitle') }}</h3>
    <div class="admin-overview__grid">
      <router-link
        v-for="entry in entries"
        :key="entry.code"
        :to="entry.route"
        class="admin-overview__card"
      >
        <span class="admin-overview__card-name">{{ $t(entry.nameKey) }}</span>
        <span class="admin-overview__card-route">{{ entry.route }}</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
/**
 * AdminOverview — 管理控制台概览页（Phase 1）：身份摘要 + 可见模块入口网格。
 */
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import GStatCard from '@/components/ui/GStatCard.vue'
import { ADMIN_MODULES, isEntryVisible } from '@/design/modules'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const authStore = useAuthStore()

const user = computed(() => authStore.user || {})
const userName = computed(() => user.value.nickname || user.value.username || '-')
const tenantHint = computed(() => `tenant #${user.value.tenantId ?? '-'} · ${user.value.username || ''}`)
const roleHint = computed(() => {
  const codes = user.value.accessCodes || []
  if (codes.length === 0) return '-'
  return `${codes.length} ${t('admin.permissionCount')}`
})
const permHint = computed(() => (user.value.admin ? t('admin.platformAdmin') : t('admin.tenantScope')))

const entries = computed(() =>
  ADMIN_MODULES.filter(e => e.code !== 'overview' && isEntryVisible(e, authStore)))
</script>

<style scoped>
.admin-overview__identity {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}
.admin-overview__section-title {
  margin: 0 0 var(--space-2);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-900);
}
.admin-shell-page { max-width: 1280px; }
.admin-overview__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-3);
}
.admin-overview__card {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--space-4);
  background: var(--bg-primary);
  border: 1px solid var(--border-default, var(--border));
  border-radius: var(--radius-md);
  text-decoration: none;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.admin-overview__card:hover { border-color: var(--accent-500); background: var(--accent-a1); }
.admin-overview__card:focus-visible { outline: 2px solid var(--accent-600); outline-offset: 1px; }
.admin-overview__card-name { font-size: 14px; font-weight: 500; color: var(--text-900); }
.admin-overview__card-route { font-size: 12px; color: var(--text-500); }
</style>
