<template>
  <span class="g-status-tag" :class="`g-status-tag--${tone}`">
    <span class="g-status-tag__text">{{ text }}</span>
  </span>
</template>

<script setup>
/**
 * GStatusTag — 状态标记标准件（Phase 0）：统一 5 语义 tone。
 * 旧 .memory-cat 家族（cat-fact/cat-risk/cat-tip）逐步迁到此组件。
 */
defineProps({
  /** success / warning / danger / info / neutral */
  tone: { type: String, default: 'neutral' },
  text: { type: String, default: '' }
})
</script>

<style scoped>
.g-status-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: var(--radius-sm, 6px);
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  white-space: nowrap;
}
.g-status-tag--success { background: rgba(18, 183, 106, 0.12); color: var(--success-text, var(--success)); }
.g-status-tag--warning { background: rgba(247, 144, 9, 0.14); color: var(--warning-text, var(--warning)); }
.g-status-tag--danger  { background: rgba(217, 45, 32, 0.12); color: var(--danger-text, var(--danger)); }
.g-status-tag--info    { background: var(--accent-a1); color: var(--accent-text, var(--accent-600)); }
.g-status-tag--neutral { background: var(--bg-tertiary); color: var(--text-600, var(--text-500)); }
</style>
