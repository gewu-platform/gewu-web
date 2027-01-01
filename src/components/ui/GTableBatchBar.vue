<template>
  <!-- V3.0.1 B1.1：批量操作条（选中 > 0 时显示）。danger 动作 a-popconfirm 二次确认。 -->
  <div v-if="selectedCount > 0" class="g-batch-bar" role="toolbar" :aria-label="$t('common.batchSelected', { n: selectedCount })">
    <span class="g-batch-bar__count">{{ $t('common.batchSelected', { n: selectedCount }) }}</span>
    <span class="g-batch-bar__divider" aria-hidden="true"></span>
    <template v-for="a in actions" :key="a.key">
      <a-popconfirm
        v-if="a.danger"
        :title="a.confirmTitle || $t('common.batchConfirm', { action: a.label })"
        :ok-text="$t('common.confirm')"
        :cancel-text="$t('common.cancel')"
        @confirm="$emit('action-click', a.key)"
      >
        <GButton variant="ghost" size="sm" class="g-batch-bar__action g-batch-bar__action--danger">{{ a.label }}</GButton>
      </a-popconfirm>
      <GButton v-else variant="secondary" size="sm" class="g-batch-bar__action" @click="$emit('action-click', a.key)">
        {{ a.label }}
      </GButton>
    </template>
    <GButton variant="ghost" size="sm" class="g-batch-bar__clear" @click="$emit('clear')">
      {{ $t('common.clearSelection') }}
    </GButton>
  </div>
</template>

<script setup>
/**
 * GTableBatchBar — 批量操作条标准件（V3.0.1 B1.1）。
 *
 * props:
 *   selectedCount — 当前选中行数（>0 时整条显示）
 *   actions       — [{ key, label, danger?, confirmTitle? }]；danger=true 走 a-popconfirm 二次确认
 * emits:
 *   action-click(key) / clear
 * 父级职责：执行后刷新列表 + message 反馈（全部成功 / 「成功 N 条，失败 M 条」部分失败汇总）。
 */
import GButton from './GButton.vue'

defineProps({
  selectedCount: { type: Number, default: 0 },
  actions: { type: Array, default: () => [] }
})
defineEmits(['action-click', 'clear'])
</script>

<style scoped>
/* 令牌单源：全部走 tokens.css 语义变量，亮暗双态自动适配 */
.g-batch-bar {
  display: flex;
  align-items: center;
  gap: var(--space-2, 8px);
  padding: 6px 12px;
  margin-bottom: var(--space-2, 8px);
  border: 1px solid var(--accent-300, var(--accent-500));
  border-radius: var(--radius-md, 8px);
  background: var(--accent-a1);
  animation: g-batch-bar-in 0.15s var(--ease-standard, ease);
}
@keyframes g-batch-bar-in {
  from { opacity: 0; transform: translateY(-2px); }
  to { opacity: 1; transform: translateY(0); }
}
.g-batch-bar__count {
  font-size: var(--text-sm, 13px);
  font-weight: 600;
  color: var(--accent-text);
  white-space: nowrap;
}
.g-batch-bar__divider {
  width: 1px;
  height: 16px;
  background: var(--border-color);
}
.g-batch-bar__action--danger {
  color: var(--danger-text, var(--danger));
}
.g-batch-bar__clear {
  margin-left: auto;
}
</style>
