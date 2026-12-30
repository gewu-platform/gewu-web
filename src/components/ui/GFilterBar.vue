<template>
  <div class="g-filter-bar" role="search">
    <div class="g-filter-bar__fields">
      <slot />
    </div>
    <div v-if="$slots.actions" class="g-filter-bar__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
/**
 * GFilterBar — 列表筛选栏标准件（Phase 0）：控件左、动作右，统一间距与换行。
 */
</script>

<style scoped>
.g-filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--bg-secondary, var(--bg-primary));
  border: 1px solid var(--border-default, var(--border));
  border-radius: var(--radius-md);
  margin-bottom: var(--space-3);
}
.g-filter-bar__fields {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
  min-width: 0;
}
.g-filter-bar__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}
</style>
