<template>
  <button
    class="g-btn"
    :class="[`g-btn--${variant}`, `g-btn--${size}`, { 'g-btn--block': block, 'g-btn--loading': loading }]"
    :disabled="disabled || loading"
    :type="nativeType"
  >
    <span v-if="loading" class="g-btn__spinner" aria-hidden="true"></span>
    <slot />
  </button>
</template>

<script setup>
/**
 * GButton — 全站按钮归一（V2.22.1 P0-b）
 *
 * 背景：各视图曾有 27+ 个自定义按钮类（.btn-primary/.action-btn/.mini-btn/...），
 * hover/focus/active/disabled 各写各的。本组件统一四态与尺寸刻度
 * （--btn-h-*），取样式令牌自 App.vue :root。
 *
 * 迁移约定：旧类逐步换为 <GButton>；仅读样式不改行为的场景可继续旧类，
 * 新页面一律用本组件。
 */
defineProps({
  /** primary / secondary / ghost / danger / success */
  variant: { type: String, default: 'secondary' },
  /** xs(24) / sm(32) / md(36) / lg(40)，对应 --btn-h-* */
  size: { type: String, default: 'md' },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
  nativeType: { type: String, default: 'button' }
})
</script>

<style scoped>
.g-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: var(--btn-h-md);
  padding: 0 var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
  transition:
    color var(--dur-1) var(--ease-standard),
    background-color var(--dur-1) var(--ease-standard),
    border-color var(--dur-1) var(--ease-standard),
    box-shadow var(--dur-1) var(--ease-standard),
    transform var(--dur-1) var(--ease-standard);
}

.g-btn:focus-visible {
  outline: 2px solid var(--accent-500);
  outline-offset: 2px;
}

/* ---- 尺寸 ---- */
.g-btn--xs { height: var(--btn-h-xs); padding: 0 var(--space-2); font-size: var(--text-2xs); }
.g-btn--sm { height: var(--btn-h-sm); padding: 0 var(--space-3); }
.g-btn--lg { height: var(--btn-h-lg); padding: 0 var(--space-5); font-size: var(--text-base); }

/* ---- primary：品牌蓝实底 ---- */
.g-btn--primary {
  background: var(--accent-600);
  color: var(--paper);
}
.g-btn--primary:hover:not(:disabled) {
  background: var(--accent-700);
  transform: translateY(-1px);
  box-shadow: var(--shadow-2);
}
.g-btn--primary:active:not(:disabled) {
  background: var(--accent-800);
  transform: translateY(0);
  box-shadow: none;
}

/* ---- secondary：白底描边（默认） ---- */
.g-btn--secondary {
  background: var(--bg-secondary);
  border-color: var(--border-base);
  color: var(--text-700);
}
.g-btn--secondary:hover:not(:disabled) {
  border-color: var(--accent-500);
  color: var(--accent-text);
  background: var(--accent-soft);
}
.g-btn--secondary:active:not(:disabled) {
  background: var(--accent-a1);
}

/* ---- ghost：无底无框 ---- */
.g-btn--ghost {
  background: transparent;
  color: var(--text-600);
}
.g-btn--ghost:hover:not(:disabled) {
  background: var(--surface-hover);
  color: var(--text-800);
}
.g-btn--ghost:active:not(:disabled) {
  background: var(--surface-inset);
}

/* ---- danger：危险实底 ---- */
.g-btn--danger {
  background: var(--danger);
  color: var(--paper);
}
.g-btn--danger:hover:not(:disabled) {
  background: var(--danger-hover, #B42318);
  transform: translateY(-1px);
  box-shadow: var(--shadow-2);
}
.g-btn--danger:active:not(:disabled) {
  background: var(--danger);
  transform: translateY(0);
}

/* ---- success：通过/确认实底（审批等场景） ---- */
.g-btn--success {
  background: var(--success);
  color: var(--paper);
}
.g-btn--success:hover:not(:disabled) {
  background: var(--success-hover, #0E9F5B);
  transform: translateY(-1px);
  box-shadow: var(--shadow-2);
}
.g-btn--success:active:not(:disabled) {
  background: var(--success);
  transform: translateY(0);
}

/* ---- 通用禁用/加载 ---- */
.g-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.g-btn--block { display: flex; width: 100%; }

.g-btn__spinner {
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: g-btn-spin 0.6s linear infinite;
}
@keyframes g-btn-spin { to { transform: rotate(360deg); } }
</style>
