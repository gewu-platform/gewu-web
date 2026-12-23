<template>
  <div class="approval-box">
    <div class="approval-title">{{ $t('approval.title') }}</div>
    <div class="approval-detail">
      {{ $t('approval.body') }} <b>{{ toolName }}</b>{{ $t('approval.paramsPrefix') }}<code>{{ toolInput }}</code>
    </div>
    <div v-if="isAdmin" class="approval-actions">
      <button class="btn-approve" :disabled="done" @click="$emit('approve')">{{ $t('approval.approve') }}</button>
      <button class="btn-reject" :disabled="done" @click="$emit('reject')">{{ $t('approval.reject') }}</button>
    </div>
    <div v-else class="approval-readonly">{{ $t('approval.readonly') }}</div>
    <div v-if="result" class="approval-result">{{ result }}</div>
  </div>
</template>

<script setup>
/**
 * 工具审批卡片（P8a 方案 D 公共组件）
 * AgentView 调试台与 ChatView 智能模式共用
 * P8b 权限管控：仅管理员可批准/拒绝，普通用户只读提示
 */
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

defineProps({
  toolName: { type: String, required: true },
  toolInput: { type: String, default: '' },
  done: { type: Boolean, default: false },
  result: { type: String, default: '' }
})
defineEmits(['approve', 'reject'])

const authStore = useAuthStore()
const isAdmin = computed(() => authStore.isAdmin)
</script>

<style lang="scss" scoped>
.approval-box {
  margin-bottom: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-semilg);
  background: rgba(var(--warning-rgb), 0.08);
  border: 1px solid rgba(var(--warning-rgb), 0.35);

  .approval-title { font-size: var(--text-sm); font-weight: 600; color: var(--warning); }
  .approval-detail {
    font-size: var(--text-xs);
    color: var(--text-primary);
    margin: 6px 0;
    code {
      background: var(--surface-inset);
      padding: 1px 6px;
      border-radius: var(--radius-xs);
      font-size: var(--text-2xs);
    }
  }
  .approval-actions {
    display: flex;
    gap: 8px;
    margin-top: 8px;

    button {
      padding: 5px 12px;
      border-radius: var(--radius-md);
      border: none;
      font-size: var(--text-xs);
      cursor: pointer;

      &:disabled { opacity: 0.5; cursor: not-allowed; }
    }
    .btn-approve { background: var(--success); color: var(--paper, #FFFFFF); }
    .btn-reject { background: rgba(var(--danger-rgb), 0.9); color: var(--paper, #FFFFFF); }
  }
  .approval-result {
    margin-top: 8px;
    font-size: var(--text-xs);
    color: var(--text-secondary);
  }

  .approval-readonly {
    margin-top: 8px;
    font-size: var(--text-xs);
    color: var(--warning);
  }
}
</style>
