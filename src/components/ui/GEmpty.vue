<template>
  <div class="g-empty" role="status">
    <div class="g-empty__icon" aria-hidden="true">
      <Motion
        :initial="{ scale: 0.85, opacity: 0 }"
        :animate="{ scale: 1, opacity: 1 }"
        :transition="{ type: 'spring', stiffness: 240, damping: 16 }"
      >
        <slot name="icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/>
            <path d="M13 2v7h7"/>
          </svg>
        </slot>
      </Motion>
    </div>
    <p v-if="title" class="g-empty__title">{{ title }}</p>
    <p v-if="desc" class="g-empty__desc">{{ desc }}</p>
    <div v-if="$slots.default" class="g-empty__action"><slot /></div>
  </div>
</template>

<script setup>
/**
 * GEmpty — 全站空态统一（V2.22.1 P1）
 *
 * 背景：各视图空态写法不一（"暂无/empty/空数据" 5 种），图标容器重复实现。
 * 约定：新空态一律用本组件；title/desc 走 i18n；action 插槽放按钮（GButton）。
 */
defineProps({
  title: { type: String, default: '' },
  desc: { type: String, default: '' }
})
// P2 品牌向微动效：图标弹性入场（motion-v；prefers-reduced-motion 全局兑底生效）
import { Motion } from 'motion-v'
</script>

<style scoped>
.g-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-8) var(--space-5);
  text-align: center;
  color: var(--text-tertiary);
}

.g-empty__icon {
  width: 40px;   /* = ICON_SIZES.emptyState */
  height: 40px;
  color: var(--text-400);
  margin-bottom: var(--space-1);
}
.g-empty__icon svg { width: 100%; height: 100%; display: block; }

.g-empty__title {
  margin: 0;
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--text-600);
}

.g-empty__desc {
  margin: 0;
  font-size: var(--text-sm);
}

.g-empty__action { margin-top: var(--space-3); }
</style>
