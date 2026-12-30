<template>
  <header class="g-page-header">
    <div class="g-page-header__main">
      <nav v-if="breadcrumbs && breadcrumbs.length" class="g-page-header__crumbs" aria-label="Breadcrumb">
        <template v-for="(crumb, i) in breadcrumbs" :key="i">
          <router-link v-if="crumb.to && i < breadcrumbs.length - 1" :to="crumb.to" class="g-page-header__crumb">
            {{ crumb.label }}
          </router-link>
          <span v-else class="g-page-header__crumb g-page-header__crumb--current" :aria-current="i === breadcrumbs.length - 1 ? 'page' : undefined">
            {{ crumb.label }}
          </span>
          <span v-if="i < breadcrumbs.length - 1" class="g-page-header__sep" aria-hidden="true">/</span>
        </template>
      </nav>
      <h1 class="g-page-header__title">{{ title }}</h1>
      <p v-if="description" class="g-page-header__desc">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="g-page-header__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup>
/**
 * GPageHeader — 页面头标准件（Phase 0）：面包屑 + 标题 + 描述 + 动作区。
 * 所有模块页面（工作台/管理控制台）统一用它，保证标题层级与间距一致。
 */
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  /** [{ label, to? }] */
  breadcrumbs: { type: Array, default: () => [] }
})
</script>

<style scoped>
.g-page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-2) 0 var(--space-4);
  border-bottom: 1px solid var(--border-default, var(--border));
  margin-bottom: var(--space-4);
}
.g-page-header__main { min-width: 0; }
.g-page-header__crumbs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-1);
  font-size: var(--text-xs, 12px);
  color: var(--text-500);
  margin-bottom: var(--space-1);
}
.g-page-header__crumb { color: var(--text-500); text-decoration: none; }
.g-page-header__crumb:hover { color: var(--accent-600); }
.g-page-header__crumb--current { color: var(--text-700); }
.g-page-header__sep { color: var(--text-400, var(--text-500)); }
.g-page-header__title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--text-900);
  overflow-wrap: break-word;
  min-width: 0;
}
.g-page-header__desc {
  margin: var(--space-1) 0 0;
  font-size: var(--text-sm, 13px);
  color: var(--text-500);
}
.g-page-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}
</style>
