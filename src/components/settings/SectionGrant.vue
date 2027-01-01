<template>
  <section class="settings-section" id="section-grant">
    <div class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.grant.title') }}</h2>
        <p class="section-desc">{{ $t('settings.grant.desc') }}</p>
      </div>
    </div>

    <!-- 待审批队列 -->
    <GFormSection :title="$t('settings.grant.pendingTitle')">
      <template #extra>
        <GButton variant="primary" size="md" @click="loadPending">{{ $t('settings.grant.refresh') }}</GButton>
      </template>
      <GTable :columns="pendingColumns" :rows="pending" row-key="id" :loading="pendingLoading"
              :empty-text="$t('settings.grant.noPending')">
        <template #cell-agentId="{ row }"><GStatusTag tone="info" :text="row.agentId" /></template>
        <template #cell-subjectId="{ row }">{{ row.subjectId }}</template>
        <template #cell-createTime="{ row }">{{ fmt(row.createTime) }}</template>
        <template #cell-actions="{ row }">
          <GButton variant="primary" size="sm" @click="onApprove(row)">{{ $t('settings.grant.approveBtn') }}</GButton>
          <GButton variant="ghost" size="sm" @click="onReject(row)">{{ $t('settings.grant.rejectBtn') }}</GButton>
        </template>
      </GTable>
    </GFormSection>

    <!-- 按 Agent 查授权 -->
    <GFormSection :title="$t('settings.grant.byAgentTitle')">
      <GFilterBar>
        <a-input v-model:value="queryAgentId" :placeholder="$t('settings.grant.agentPh')" style="width: 240px" />
        <template #actions>
          <GButton variant="primary" size="md" :disabled="!queryAgentId" @click="loadByAgent">
            {{ $t('settings.grant.queryBtn') }}
          </GButton>
        </template>
      </GFilterBar>
      <GTable :columns="grantColumns" :rows="grants" row-key="id" :loading="grantsLoading" pageable>
        <template #cell-status="{ row }">
          <GStatusTag :tone="row.status === 'granted' ? 'success' : (row.status === 'pending' ? 'warning' : 'danger')"
                      :text="row.status" />
        </template>
        <template #cell-time="{ row }">{{ fmt(row.updateTime || row.createTime) }}</template>
        <template #cell-actions="{ row }">
          <GButton v-if="row.status === 'granted'" variant="ghost" size="sm" @click="onRevoke(row)">
            {{ $t('settings.grant.revokeBtn') }}
          </GButton>
        </template>
      </GTable>
    </GFormSection>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, Input } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import GTable from '@/components/ui/GTable.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GFormSection from '@/components/ui/GFormSection.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import { listPendingGrants, listGrantsByAgent, approveGrant, rejectGrant, revokeGrant } from '@/api/enterprise'
// V3.0.1 B3.1：时间列单源（fmt 保留为模板兼容别名，实现委托 datetime 工具）
import { formatTime as fmt } from '@/utils/datetime'

const { t } = useI18n()

const pending = ref([])
const grants = ref([])
const queryAgentId = ref('')
const pendingLoading = ref(false)
const grantsLoading = ref(false)

const pendingColumns = computed(() => [
  { key: 'id', title: 'ID', width: '56px' },
  { key: 'agentId', title: t('settings.grant.colAgent') },
  { key: 'subjectId', title: t('settings.grant.colUser') },
  { key: 'requestNote', title: t('settings.grant.colNote') },
  { key: 'createTime', title: t('settings.grant.colTime'), width: '150px' },
  { key: 'actions', title: '', width: '150px' }
])

const grantColumns = computed(() => [
  { key: 'id', title: 'ID', width: '56px' },
  { key: 'subjectId', title: t('settings.grant.colUser') },
  { key: 'subjectType', title: t('settings.grant.colSubjectType') },
  { key: 'status', title: t('settings.grant.colStatus'), width: '100px' },
  { key: 'time', title: t('settings.grant.colTime'), width: '150px' },
  { key: 'actions', title: '', width: '90px' }
])

// fmt 已由 utils/datetime.formatTime 以别名导入（原 T 截断手拼已删）

async function loadPending() {
  pendingLoading.value = true
  try {
    const res = await listPendingGrants()
    pending.value = res.data || []
  } catch (e) {
    message.error(t('settings.grant.loadFailed') + (e.response?.data?.message || e.message))
  } finally {
    pendingLoading.value = false
  }
}

async function loadByAgent() {
  grantsLoading.value = true
  try {
    const res = await listGrantsByAgent(queryAgentId.value.trim())
    grants.value = res.data || []
  } catch (e) {
    message.error(t('settings.grant.loadFailed') + (e.response?.data?.message || e.message))
  } finally {
    grantsLoading.value = false
  }
}

async function onApprove(g) {
  try {
    await approveGrant(g.id)
    message.success(t('settings.grant.approved'))
    await Promise.all([loadPending(), queryAgentId.value ? loadByAgent() : Promise.resolve()])
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
}

function onReject(g) {
  let reason = ''
  Modal.confirm({
    title: t('settings.grant.rejectTitle') + ` — ${g.agentId} / ${g.subjectId}`,
    icon: null,
    content: h('div', { style: 'margin-top:12px' }, [
      h(Input, {
        placeholder: t('settings.grant.reasonPh'),
        onChange: e => { reason = e?.target?.value ?? '' }
      })
    ]),
    okText: t('settings.grant.rejectBtn'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      await rejectGrant(g.id, reason)
      message.success(t('settings.grant.rejected'))
      await loadPending()
    }
  })
}

async function onRevoke(g) {
  Modal.confirm({
    title: t('settings.grant.revokeTitle') + ` — ${g.agentId} / ${g.subjectId}`,
    icon: null,
    content: t('settings.grant.revokeHint'),
    okText: t('settings.grant.revokeBtn'),
    okType: 'danger',
    cancelText: t('common.cancel'),
    onOk: async () => {
      await revokeGrant(g.id)
      message.success(t('settings.grant.revoked'))
      await loadByAgent()
    }
  })
}

onMounted(loadPending)
</script>
