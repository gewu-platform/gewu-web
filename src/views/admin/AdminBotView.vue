<template>
  <div class="admin-bot">
    <GPageHeader :title="$t('admin.bot')" :description="$t('admin.botDesc')">
      <template #actions>
        <GButton variant="primary" size="md" @click="loadAll">{{ $t('common.refresh') }}</GButton>
      </template>
    </GPageHeader>

    <GFilterBar>
      <a-select v-model:value="selectedBotId" :placeholder="$t('admin.botPick')" style="min-width: 220px"
                :options="botOptions" @change="loadBotDetail" />
      <GButton variant="primary" size="md" :disabled="!selectedBotId" @click="openInvoke">
        {{ $t('admin.botInvoke') }}
      </GButton>
      <GButton variant="primary" size="md" :disabled="!selectedBotId" @click="openTriggerForm">
        {{ $t('admin.botTriggerAdd') }}
      </GButton>
    </GFilterBar>

    <GFormSection :title="$t('admin.botTriggers')" :description="$t('admin.botTriggersDesc')">
      <GTable :columns="triggerColumns" :rows="triggers" row-key="id" :loading="loading">
        <template #cell-triggerType="{ row }">
          <GStatusTag tone="info" :text="row.triggerType" />
        </template>
        <template #cell-rule="{ row }">
          {{ row.triggerType === 'schedule' ? (row.cron || ('每 ' + row.intervalSeconds + 's'))
             : (row.triggerType === 'event' ? row.eventType : '-') }}
        </template>
        <template #cell-enabled="{ row }">
          <GStatusTag :tone="row.enabled === 1 ? 'success' : 'neutral'"
                      :text="row.enabled === 1 ? $t('settings.members.enabled') : $t('settings.members.disabled')" />
        </template>
        <template #cell-actions="{ row }">
          <GButton variant="ghost" size="sm" @click="onToggleTrigger(row)">
            {{ row.enabled === 1 ? $t('settings.members.disableBtn') : $t('settings.members.enableBtn') }}
          </GButton>
          <GButton variant="ghost" size="sm" @click="onDeleteTrigger(row)">{{ $t('settings.roles.deleteBtn') }}</GButton>
        </template>
      </GTable>
    </GFormSection>

    <GFormSection :title="$t('admin.botInbox')" :description="$t('admin.botInboxDesc')">
      <GTable :columns="inboxColumns" :rows="inbox" row-key="id" :loading="inboxLoading">
        <template #cell-fromSource="{ row }"><GStatusTag tone="neutral" :text="row.fromSource" /></template>
        <template #cell-status="{ row }">
          <GStatusTag :tone="row.status === 'unread' ? 'warning' : 'success'" :text="row.status" />
        </template>
        <template #cell-createTime="{ row }">{{ fmt(row.createTime) }}</template>
      </GTable>
    </GFormSection>
  </div>
</template>

<script setup>
/**
 * AdminBotView — 自主 Bot 管理页（Phase 2b / R10 前端补齐）：
 * Bot 列表（agent_definition role='bot'）→ 触发器管理（schedule/event/manual）+ 手动触发 + 收件箱。
 */
import { ref, computed, onMounted, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, Input, Select, InputNumber } from 'ant-design-vue'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import GTable from '@/components/ui/GTable.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GFormSection from '@/components/ui/GFormSection.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import GButton from '@/components/ui/GButton.vue'
import {
  listAgentDefinitions, listBotTriggers, createBotTrigger, deleteBotTrigger, toggleBotTrigger,
  invokeBot, listBotInbox
} from '@/api/admin'

const { t } = useI18n()

const bots = ref([])
const selectedBotId = ref(null)
const triggers = ref([])
const inbox = ref([])
const loading = ref(false)
const inboxLoading = ref(false)

const botOptions = computed(() =>
  bots.value.map(b => ({ label: b.name + ' (' + b.id.slice(0, 8) + '…)', value: b.id })))

const triggerColumns = computed(() => [
  { key: 'id', title: 'ID', width: '56px' },
  { key: 'triggerType', title: t('admin.botTriggerType'), width: '100px' },
  { key: 'rule', title: t('admin.botTriggerRule') },
  { key: 'promptTemplate', title: t('admin.botTriggerPrompt') },
  { key: 'enabled', title: t('admin.schEnabled'), width: '88px' },
  { key: 'lastRunAt', title: t('admin.schLast'), width: '150px' },
  { key: 'actions', title: '', width: '150px' }
])

const inboxColumns = computed(() => [
  { key: 'id', title: 'ID', width: '56px' },
  { key: 'fromSource', title: t('admin.botInboxFrom') },
  { key: 'content', title: t('admin.botInboxContent') },
  { key: 'status', title: t('admin.botInboxStatus'), width: '92px' },
  { key: 'createTime', title: t('settings.grant.colTime'), width: '150px' }
])

function fmt(v) { return v ? String(v).replace('T', ' ').slice(0, 19) : '-' }

async function loadAll() {
  loading.value = true
  try {
    const res = await listAgentDefinitions()
    bots.value = (res.data || []).filter(d => d.config && d.config.role === 'bot')
    if (selectedBotId.value && bots.value.some(b => b.id === selectedBotId.value)) {
      await loadBotDetail()
    }
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  } finally {
    loading.value = false
  }
}

async function loadBotDetail() {
  if (!selectedBotId.value) return
  try {
    const res = await listBotTriggers(selectedBotId.value)
    triggers.value = res.data || []
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
  inboxLoading.value = true
  try {
    const res2 = await listBotInbox(selectedBotId.value)
    inbox.value = res2.data || []
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  } finally {
    inboxLoading.value = false
  }
}

function openInvoke() {
  let task = ''
  Modal.confirm({
    title: t('admin.botInvoke'),
    icon: null,
    content: h('div', { style: 'margin:12px 0' }, [
      h(Input.TextArea, { rows: 3, placeholder: t('admin.botInvokePh'), onChange: e => { task = e?.target?.value } })
    ]),
    okText: t('admin.botInvoke'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      const res = await invokeBot(selectedBotId.value, task)
      message.success(`${t('admin.botInvoked')} runId=${res.data?.runId || '-'}`)
    }
  })
}

function openTriggerForm() {
  const draft = { triggerType: 'schedule', cron: '', intervalSeconds: 60, eventType: 'inbox.message', promptTemplate: '' }
  Modal.confirm({
    title: t('admin.botTriggerAdd'),
    icon: null,
    width: 520,
    content: h('div', { style: 'display:flex;flex-direction:column;gap:10px;margin:12px 0' }, [
      h(Select, {
        value: draft.triggerType,
        options: [
          { label: 'schedule', value: 'schedule' },
          { label: 'event', value: 'event' },
          { label: 'manual', value: 'manual' }
        ],
        onChange: v => { draft.triggerType = v }
      }),
      h(Input, { placeholder: 'cron（6 位，如 0 0 9 * * *）', onChange: e => { draft.cron = e?.target?.value } }),
      h(InputNumber, { placeholder: 'intervalSeconds', defaultValue: 60, min: 10, onChange: v => { draft.intervalSeconds = v } }),
      h(Input, { placeholder: 'eventType（event 型：inbox.message / agent.turn_completed）', onChange: e => { draft.eventType = e?.target?.value } }),
      h(Input.TextArea, { rows: 2, placeholder: t('admin.botTriggerPrompt'), onChange: e => { draft.promptTemplate = e?.target?.value } })
    ]),
    okText: t('settings.members.saveBtn'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      await createBotTrigger(selectedBotId.value, {
        triggerType: draft.triggerType,
        cron: draft.cron || null,
        intervalSeconds: draft.triggerType === 'schedule' && !draft.cron ? draft.intervalSeconds : null,
        eventType: draft.triggerType === 'event' ? draft.eventType : null,
        promptTemplate: draft.promptTemplate || null,
        enabled: 1
      })
      message.success(t('settings.members.created'))
      await loadBotDetail()
    }
  })
}

async function onToggleTrigger(row) {
  try {
    await toggleBotTrigger(row.id, row.enabled === 1 ? 'disable' : 'enable')
    await loadBotDetail()
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
}

function onDeleteTrigger(row) {
  Modal.confirm({
    title: t('settings.roles.deleteTitle') + ' #' + row.id,
    icon: null,
    content: t('settings.roles.deleteHint'),
    okText: t('settings.roles.deleteBtn'),
    okType: 'danger',
    cancelText: t('common.cancel'),
    onOk: async () => {
      await deleteBotTrigger(row.id)
      await loadBotDetail()
    }
  })
}

onMounted(loadAll)
</script>
