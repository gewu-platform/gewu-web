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
    <div class="memory-panel">
      <div class="memory-toolbar">
        <h3 class="panel-subtitle">{{ $t('settings.grant.pendingTitle') }}</h3>
        <GButton variant="primary" size="md" @click="loadPending">{{ $t('settings.grant.refresh') }}</GButton>
      </div>
      <table v-if="pending.length" class="memory-table">
        <thead>
          <tr>
            <th>ID</th><th>{{ $t('settings.grant.colAgent') }}</th><th>{{ $t('settings.grant.colUser') }}</th>
            <th>{{ $t('settings.grant.colNote') }}</th><th>{{ $t('settings.grant.colTime') }}</th><th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in pending" :key="g.id">
            <td>{{ g.id }}</td>
            <td><span class="memory-cat cat-fact">{{ g.agentId }}</span></td>
            <td>{{ g.subjectId }}</td>
            <td>{{ g.requestNote || '-' }}</td>
            <td class="memory-td-time">{{ fmt(g.createTime) }}</td>
            <td>
              <GButton variant="primary" size="sm" @click="onApprove(g)">{{ $t('settings.grant.approveBtn') }}</GButton>
              <GButton variant="ghost" size="sm" @click="onReject(g)">{{ $t('settings.grant.rejectBtn') }}</GButton>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else class="section-desc">{{ $t('settings.grant.noPending') }}</p>
    </div>

    <!-- 按 Agent 查授权 -->
    <div class="memory-panel">
      <div class="memory-toolbar">
        <h3 class="panel-subtitle">{{ $t('settings.grant.byAgentTitle') }}</h3>
        <a-input v-model:value="queryAgentId" :placeholder="$t('settings.grant.agentPh')" style="width: 240px" />
        <GButton variant="primary" size="md" :disabled="!queryAgentId" @click="loadByAgent">{{ $t('settings.grant.queryBtn') }}</GButton>
      </div>
      <table v-if="grants.length" class="memory-table">
        <thead>
          <tr>
            <th>ID</th><th>{{ $t('settings.grant.colUser') }}</th><th>{{ $t('settings.grant.colSubjectType') }}</th>
            <th>{{ $t('settings.grant.colStatus') }}</th><th>{{ $t('settings.grant.colTime') }}</th><th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in grants" :key="g.id">
            <td>{{ g.id }}</td>
            <td>{{ g.subjectId }}</td>
            <td>{{ g.subjectType }}</td>
            <td><span class="memory-cat" :class="grantTone(g.status)">{{ g.status }}</span></td>
            <td class="memory-td-time">{{ fmt(g.updateTime || g.createTime) }}</td>
            <td>
              <GButton v-if="g.status === 'granted'" variant="ghost" size="sm" @click="onRevoke(g)">{{ $t('settings.grant.revokeBtn') }}</GButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, Input } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { listPendingGrants, listGrantsByAgent, approveGrant, rejectGrant, revokeGrant } from '@/api/enterprise'

const { t } = useI18n()

const pending = ref([])
const grants = ref([])
const queryAgentId = ref('')

function fmt(v) {
  return v ? String(v).replace('T', ' ').slice(0, 19) : '-'
}

function grantTone(status) {
  return status === 'granted' ? 'cat-fact' : (status === 'pending' ? 'cat-tip' : 'cat-risk')
}

async function loadPending() {
  try {
    const res = await listPendingGrants()
    pending.value = res.data || []
  } catch (e) {
    message.error(t('settings.grant.loadFailed') + (e.response?.data?.message || e.message))
  }
}

async function loadByAgent() {
  try {
    const res = await listGrantsByAgent(queryAgentId.value.trim())
    grants.value = res.data || []
  } catch (e) {
    message.error(t('settings.grant.loadFailed') + (e.response?.data?.message || e.message))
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
