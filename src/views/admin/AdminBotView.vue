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
      <GButton variant="secondary" size="md" :disabled="!selectedBotId" @click="triggersOpen = true">
        {{ $t('admin.botTriggers') }}
      </GButton>
      <GButton variant="secondary" size="md" :disabled="!selectedBotId" @click="inboxOpen = true">
        {{ $t('admin.botInbox') }}
      </GButton>
    </GFilterBar>

    <!-- 触发器：按钮弹窗（V3.0.0 重构：从页面堆叠区迁为弹窗） -->
    <a-modal v-model:open="triggersOpen" :title="$t('admin.botTriggers')" :footer="null" width="840px">
      <p class="modal-desc">{{ $t('admin.botTriggersDesc') }}</p>
      <div class="modal-toolbar">
        <GButton variant="primary" size="sm" @click="triggerOpen = true">{{ $t('admin.botTriggerAdd') }}</GButton>
      </div>
      <GTable :columns="triggerColumns" :rows="triggers" row-key="id" :loading="loading">
        <template #cell-triggerType="{ row }">
          <GStatusTag tone="info" :text="row.triggerType" />
        </template>
        <template #cell-rule="{ row }">
          {{ row.triggerType === 'schedule' ? (row.cron || t('admin.botForm.perSeconds', { n: row.intervalSeconds }))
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
    </a-modal>

    <!-- 收件箱：按钮弹窗 -->
    <a-modal v-model:open="inboxOpen" :title="$t('admin.botInbox')" :footer="null" width="840px">
      <p class="modal-desc">{{ $t('admin.botInboxDesc') }}</p>
      <GTable :columns="inboxColumns" :rows="inbox" row-key="id" :loading="inboxLoading">
        <template #cell-fromSource="{ row }"><GStatusTag tone="neutral" :text="row.fromSource" /></template>
        <template #cell-status="{ row }">
          <GStatusTag :tone="row.status === 'unread' ? 'warning' : 'success'" :text="row.status" />
        </template>
        <template #cell-createTime="{ row }">{{ fmt(row.createTime) }}</template>
      </GTable>
    </a-modal>
    <GFormModal
      v-model:open="triggerOpen"
      v-model:value="triggerForm"
      :title="$t('admin.botTriggerAdd')"
      :fields="triggerFields"
      :ok-text="$t('settings.members.saveBtn')"
      @ok="onCreateTrigger"
    />
  </div>
</template>

<script setup>
/**
 * AdminBotView — 自主 Bot 管理页（Phase 2b / R10 前端补齐）：
 * Bot 列表（agent_definition role='bot'）→ 触发器管理（schedule/event/manual）+ 手动触发 + 收件箱。
 */
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, Input } from 'ant-design-vue'
import { h } from 'vue'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import GTable from '@/components/ui/GTable.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import GButton from '@/components/ui/GButton.vue'
import GFormModal from '@/components/ui/GFormModal.vue'
import {
  listAgentDefinitions, listBotTriggers, createBotTrigger, deleteBotTrigger, toggleBotTrigger,
  invokeBot, listBotInbox
} from '@/api/admin'
// V3.0.1 B3.1：时间列单源（fmt 保留为模板兼容别名，实现委托 datetime 工具）
import { formatTime as fmt } from '@/utils/datetime'

const { t } = useI18n()

const bots = ref([])
const selectedBotId = ref(null)
const triggers = ref([])
const inbox = ref([])
const loading = ref(false)
const inboxLoading = ref(false)
const triggerOpen = ref(false)
const triggersOpen = ref(false)
const inboxOpen = ref(false)
const triggerForm = ref({ triggerType: 'schedule', cron: '', intervalSeconds: 60, eventType: 'inbox.message', promptTemplate: '' })
const triggerFields = computed(() => {
  const f = [
    { key: 'triggerType', label: t('admin.botTriggerType'), type: 'select', required: true,
      options: [{ label: t('admin.botForm.optSchedule'), value: 'schedule' }, { label: t('admin.botForm.optEvent'), value: 'event' }, { label: t('admin.botForm.optManual'), value: 'manual' }] }
  ]
  if (triggerForm.value.triggerType === 'schedule') {
    f.push({ key: 'cron', label: t('admin.botForm.cron'), placeholder: t('admin.botForm.cronPh') })
    f.push({ key: 'intervalSeconds', label: t('admin.botForm.interval'), type: 'number', min: 10 })
  }
  if (triggerForm.value.triggerType === 'event') {
    f.push({ key: 'eventType', label: t('admin.botForm.eventType'), type: 'select', required: true,
      options: [{ label: t('admin.botForm.optInboxMessage'), value: 'inbox.message' }, { label: t('admin.botForm.optTurnCompleted'), value: 'agent.turn_completed' }] })
  }
  f.push({ key: 'promptTemplate', label: t('admin.botTriggerPrompt'), type: 'textarea', rows: 2 })
  return f
})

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

// fmt 已由 utils/datetime.formatTime 以别名导入（原 T 截断手拼已删）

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

async function onCreateTrigger(form) {
  try {
    await createBotTrigger(selectedBotId.value, {
      triggerType: form.triggerType,
      cron: form.cron || null,
      intervalSeconds: form.triggerType === 'schedule' && !form.cron ? form.intervalSeconds : null,
      eventType: form.triggerType === 'event' ? form.eventType : null,
      promptTemplate: form.promptTemplate || null,
      enabled: 1
    })
    message.success(t('settings.members.created'))
    triggerOpen.value = false
    await loadBotDetail()
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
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

<style scoped>
.modal-desc {
  margin: 0 0 var(--space-2);
  font-size: 12px;
  color: var(--text-500);
}
.modal-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: var(--space-2);
}
</style>
