<template>
  <div class="g-stat-card">
    <span class="g-stat-card__label">{{ label }}</span>
    <span class="g-stat-card__value">{{ value }}</span>
    <span v-if="hint" class="g-stat-card__hint">{{ hint }}</span>
  </div>
</template>

<script setup>
/**
 * GStatCard — 指标卡标准件（Phase 0）：label / value / hint 三层，
 * 等宽数字（tabular-nums）防跳动；监控与计费视图统一用。
 */
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], default: '-' },
  hint: { type: String, default: '' }
})
</script>

<style scoped>
.g-stat-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--space-3) var(--space-4);
  background: var(--bg-primary);
  border: 1px solid var(--border-default, var(--border));
  border-radius: var(--radius-md);
  min-width: 0;
}
.g-stat-card__label { font-size: 12px; color: var(--text-500); }
.g-stat-card__value {
  font-size: 22px;
  font-weight: 600;
  color: var(--text-900);
  font-variant-numeric: tabular-nums;
}
.g-stat-card__hint { font-size: 12px; color: var(--text-500); }
</style>
