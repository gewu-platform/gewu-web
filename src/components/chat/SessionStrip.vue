<template>
  <!-- T4.4 融合稿 D：卷首元信息横条（承 B）——轻量一条，非大块头；
       一次看到「这次回答在什么配置下产生」 -->
  <div class="session-strip">
    <span class="strip-title" :title="name">{{ name }}</span>
    <span class="strip-dot"></span>
    <span class="strip-meta">
      <span v-if="model">{{ t('chat.fusion.strip.model') }} <strong>{{ model }}</strong></span>
      <span>{{ t('chat.fusion.strip.retrieval') }} <strong>{{ retrieval }}</strong></span>
      <span class="strip-date">{{ date }}</span>
    </span>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const props = defineProps({
  /** 会话名（重命名 remark / 截断 id / 默认名） */
  name: { type: String, default: '' },
  /** 当前模型 */
  model: { type: String, default: '' },
  /** 检索开关描述（如「开 · 已选 2 篇」/「关」） */
  retrieval: { type: String, default: '' },
  /** 会话日期（首条消息日期或今天） */
  date: { type: String, default: '' }
})

const { t } = useI18n()
</script>

<style lang="scss" scoped>
.session-strip {
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-low);
  border-radius: var(--radius-lg, 0.75rem);
  padding: 10px 16px;
  flex-wrap: wrap;
}

.strip-title {
  font-size: var(--text-base);
  font-weight: 700;
  color: var(--text-900);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 40%;
  min-width: 120px;
}

.strip-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--border-high);
  align-self: center;
  flex-shrink: 0;
}

.strip-meta {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: var(--text-500);
  margin-left: auto;
  align-items: center;

  strong {
    color: var(--text-700);
    font-weight: 600;
  }
}

.strip-date {
  font-variant-numeric: tabular-nums;
}
</style>
