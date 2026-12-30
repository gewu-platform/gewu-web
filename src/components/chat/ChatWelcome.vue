<template>
  <div class="welcome">
    <!-- P2 品牌向微动效：欢迎区竹芽入场（motion-v，reduced-motion 自动降级） -->
    <Motion
      class="welcome-icon"
      :initial="{ opacity: 0, scale: 0.6, y: 12 }"
      :animate="{ opacity: 1, scale: 1, y: 0 }"
      :transition="{ type: 'spring', stiffness: 260, damping: 18 }"
    ><svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/></svg></Motion>
    <motion.h2
      :initial="{ opacity: 0, y: 8 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: 0.4, ease: [0.2, 0, 0, 1], delay: 0.08 }"
    >{{ $t('chat.hero.title') }}</motion.h2>
    <motion.p
      :initial="{ opacity: 0, y: 8 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: 0.4, ease: [0.2, 0, 0, 1], delay: 0.16 }"
    >{{ $t('chat.hero.sub') }}</motion.p>
    <div class="quick-actions">
      <button class="quick-btn" @click="$emit('quick', $t('chat.hero.q1'))">
        {{ $t('chat.hero.q1Label') }}
      </button>
      <button class="quick-btn" @click="$emit('quick', $t('chat.hero.q2'))">
        {{ $t('chat.hero.q2Label') }}
      </button>
      <button class="quick-btn" @click="$emit('quick', $t('chat.hero.q3'))">
        {{ $t('chat.hero.q3Label') }}
      </button>
    </div>
  </div>
</template>

<script setup>
/**
 * ChatWelcome — 空会话欢迎区（Phase 2b 巨石拆分第一刀：自 ChatView 抽出，
 * 纯展示 + quick 事件；样式随块迁出保持视觉零变化）。
 * 触发：快速提问 emit('quick', text) → 父级 applyQuickQuestion。
 */
import { Motion, motion } from 'motion-v'

defineEmits(['quick'])
</script>

<style lang="scss" scoped>
/* 欢迎区：垂直水平居中，消除大片留白（自 ChatView scoped 迁出） */
.welcome {
  text-align: center;
  margin: auto;
  padding: 32px 20px;
  width: 100%;
  max-width: 560px;
  .welcome-icon { font-size: 56px; margin-bottom: 12px; }
  h2 { font-size: 26px; margin-bottom: 8px; color: var(--accent-text); }
  p { color: var(--text-secondary); margin-bottom: 28px; }
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 420px;
  margin: 0 auto;
}

.quick-btn {
  padding: 12px 16px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  cursor: pointer;
  text-align: left;
  font-size: var(--text-base);
  transition: color 0.15s, background-color 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.15s;
  &:hover { border-color: var(--accent-text); background: rgba(var(--accent-rgb), 0.06); }
}
</style>
