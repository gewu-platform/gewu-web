<template>
  <div class="g-form-section">
    <div v-if="title || $slots.extra" class="g-form-section__head">
      <div>
        <h3 v-if="title" class="g-form-section__title">{{ title }}</h3>
        <p v-if="description" class="g-form-section__desc">{{ description }}</p>
      </div>
      <slot name="extra" />
    </div>
    <div class="g-form-section__body">
      <slot />
    </div>
  </div>
</template>

<script setup>
/**
 * GFormSection — 表单分区标准件（Phase 0）：标题/描述/动作 + 内容分区。
 * 治理面所有「面板」块（原 memory-panel 用法）新代码统一用它。
 */
defineProps({
  title: { type: String, default: '' },
  description: { type: String, default: '' }
})
</script>

<style scoped>
.g-form-section {
  background: var(--bg-primary);
  border: 1px solid var(--border-default, var(--border));
  border-radius: var(--radius-md);
  padding: var(--space-4);
  margin-bottom: var(--space-3);
}
.g-form-section__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
}
.g-form-section__title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-900);
}
.g-form-section__desc {
  margin: var(--space-1) 0 0;
  font-size: 12px;
  color: var(--text-500);
}
</style>
