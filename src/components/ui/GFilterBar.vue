<template>
  <div
    class="g-filter-bar"
    :class="{ 'g-filter-bar--actions-only': !$slots.default }"
    role="search"
  >
    <div v-if="$slots.default" class="g-filter-bar__fields">
      <slot />
    </div>
    <div v-if="showButtons || $slots.actions" class="g-filter-bar__actions">
      <slot name="actions" />
      <template v-if="showButtons">
        <GButton variant="ghost" size="md" @click="$emit('reset')">{{ t('common.reset') }}</GButton>
        <GButton :variant="secondarySearch ? 'secondary' : 'primary'" size="md" @click="$emit('search')">{{ t('common.search') }}</GButton>
      </template>
    </div>
  </div>
  <div v-if="$slots.summary" class="g-filter-bar__summary">
    <slot name="summary" />
  </div>
</template>

<script setup>
/**
 * GFilterBar — 列表筛选栏标准件（Phase 0；V3.0.0 重构为 New API 式一体条）：
 * 控件左、动作右；showButtons 时内建 重置/搜索 按钮（emit search/reset）；
 * #summary 插槽渲染条下方的汇总 chips 行（如 用量/计数）。
 */
import { useI18n } from 'vue-i18n'
import GButton from './GButton.vue'

defineProps({
  /** 内建 重置/搜索 按钮（emit 'reset'/'search'） */
  showButtons: { type: Boolean, default: false },
  /** T1b 一屏一 primary：页面已有创建类主按钮时，搜索降为 secondary */
  secondarySearch: { type: Boolean, default: false }
})
defineEmits(['search', 'reset'])

const { t } = useI18n()
</script>

<style scoped>
.g-filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg, 10px);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  margin-bottom: var(--space-3);
}
.g-filter-bar__fields {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
  min-width: 0;
  flex: 1;
}
.g-filter-bar__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}
.g-filter-bar--actions-only {
  padding: 0;
  background: transparent;
  border: 0;
  box-shadow: none;
  margin-bottom: var(--space-3);
  justify-content: flex-end;
}
.g-filter-bar--actions-only .g-filter-bar__actions { gap: var(--space-2); }
.g-filter-bar__summary {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: calc(-1 * var(--space-2)) var(--space-1) var(--space-3);
}
.g-filter-bar__summary :deep(.summary-chip) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-primary);
  font-size: 12px;
  color: var(--text-600);
}
</style>
