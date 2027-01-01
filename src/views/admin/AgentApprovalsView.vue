<template>
  <div class="agent-approvals-view">
    <GPageHeader :title="$t('admin.agentApprovals')" :description="$t('admin.agentApprovalsDesc')">
      <template #extra>
        <GButton variant="secondary" size="md" @click="loadPending">{{ $t('settings.enterprise.refresh') }}</GButton>
      </template>
    </GPageHeader>
    <div class="console-card">
      <EmptyState
        v-if="pendingCount === 0"
        icon="shield"
        :title="$t('agent.pending.empty')"
        :desc="$t('empty.pending.desc')"
      />
      <div v-for="(req, id) in pendingRequests" :key="id" class="pending-item">
        <div class="pending-tool">{{ req.toolName }}</div>
        <div class="pending-args"><code>{{ JSON.stringify(req.params) }}</code></div>
        <div class="pending-actions">
          <GButton variant="success" size="sm" @click="approvePending(id)">{{ $t('agent.pending.approve') }}</GButton>
          <GButton variant="danger" size="sm" @click="rejectPending(id)">{{ $t('agent.pending.reject') }}</GButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * AgentApprovalsView — Agent 待审批子页（V3.0.0 UI 重构：从 AgentView 堆叠区迁出独立成页）。
 * 30s 轮询待审批工具调用；通过/驳回后刷新列表。
 */
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message as antdMessage } from 'ant-design-vue'
import { getPendingApprovals, approveToolCall, rejectToolCall } from '@/api/agent'
import GButton from '@/components/ui/GButton.vue'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import EmptyState from '@/components/EmptyState.vue'

const { t } = useI18n()
const pendingRequests = ref({})
const pendingCount = ref(0)
let pendingTimer = null

async function loadPending() {
  try {
    const res = await getPendingApprovals()
    if (res.code === 200 && res.data) {
      pendingRequests.value = res.data.requests || {}
      pendingCount.value = res.data.count || 0
    }
  } catch (e) { /* 静默 */ }
}

async function approvePending(id) {
  try {
    const res = await approveToolCall(id)
    if (res.code === 200) {
      antdMessage.success(t('agent.msgs.approved'))
      loadPending()
    } else {
      antdMessage.error(res.message || t('agent.msgs.approveFailed'))
    }
  } catch (e) { antdMessage.error(t('agent.msgs.exception') + e.message) }
}

async function rejectPending(id) {
  try {
    const res = await rejectToolCall(id, t('agent.msgs.rejectedBy'))
    if (res.code === 200) {
      antdMessage.info(t('agent.msgs.rejectedInfo'))
      loadPending()
    } else {
      antdMessage.error(res.message || t('agent.msgs.opFailed'))
    }
  } catch (e) { antdMessage.error(t('common.exception') + e.message) }
}

onMounted(() => {
  loadPending()
  pendingTimer = setInterval(loadPending, 30000)
})
onUnmounted(() => { if (pendingTimer) clearInterval(pendingTimer) })
</script>

<style scoped>
.agent-approvals-view { width: 100%; }
.console-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: var(--space-4);
}
/* .empty-tip 已归一 → EmptyState（UI 重构 T4） */
.pending-item {
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  padding: var(--space-3);
  margin-bottom: var(--space-2);
}
.pending-tool { font-weight: 500; font-size: var(--text-sm, 13px); }
.pending-args {
  margin: 4px 0 8px;
  color: var(--text-600); font-size: 12px;
  overflow-wrap: anywhere;
}
.pending-actions { display: flex; gap: var(--space-2); }
</style>
