<template>
  <div class="admin-shell">
    <aside class="admin-shell__side" aria-label="管理控制台导航">
      <div class="admin-shell__brand">
        <span class="admin-shell__brand-name">{{ $t('admin.console') }}</span>
      </div>
      <nav class="admin-shell__nav">
        <router-link
          v-for="entry in visibleEntries"
          :key="entry.code"
          :to="entry.route"
          class="admin-shell__item"
          active-class="admin-shell__item--active"
          :exact-active-class="entry.code === 'overview' ? 'admin-shell__item--active' : ''"
        >
          <span class="admin-shell__item-label">{{ $t(entry.nameKey) }}</span>
        </router-link>
      </nav>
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
 * AdminLayout — 管理控制台双栏骨架（Phase 1）：左侧模块侧栏由注册表生成，
 * 可见性 = 权限点 × 租户模块开通（isEntryVisible）。
 */
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { ADMIN_MODULES, isEntryVisible, breadcrumbsFor } from '@/design/modules'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const { t } = useI18n()

const visibleEntries = computed(() => ADMIN_MODULES.filter(e => isEntryVisible(e, authStore)))
const crumbs = computed(() => breadcrumbsFor(route.path, t))
</script>

<style scoped>
.admin-shell {
  display: flex;
  gap: var(--space-4);
  min-height: calc(100vh - 120px);
  align-items: flex-start;
}
.admin-shell__side {
  width: 208px;
  flex-shrink: 0;
  background: var(--bg-primary);
  border: 1px solid var(--border-default, var(--border));
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-2);
  position: sticky;
  top: var(--space-3);
}
.admin-shell__brand {
  padding: var(--space-1) var(--space-3) var(--space-2);
  border-bottom: 1px solid var(--border-subtle, var(--border));
  margin-bottom: var(--space-2);
}
.admin-shell__brand-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-900);
}
.admin-shell__nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.admin-shell__item {
  display: block;
  padding: 8px 12px;
  border-radius: var(--radius-sm, 6px);
  font-size: var(--text-sm, 13px);
  color: var(--text-700);
  text-decoration: none;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.admin-shell__item:hover { background: var(--bg-tertiary); color: var(--text-900); }
.admin-shell__item:focus-visible { outline: 2px solid var(--accent-600); outline-offset: 1px; }
.admin-shell__item--active {
  background: var(--accent-a1);
  color: var(--accent-text, var(--accent-600));
  font-weight: 500;
}
.admin-shell__main { flex: 1; min-width: 0; }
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
