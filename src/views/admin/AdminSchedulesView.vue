<template>
  <div class="admin-schedule">
    <GPageHeader :title="$t('admin.schedules')" :description="$t('admin.schedulesDesc')">
      <template #actions>
        <GButton variant="primary" size="md" @click="openCreate">{{ $t('common.create') }}</GButton>
        <GButton variant="secondary" size="md" @click="load">{{ $t('common.refresh') }}</GButton>
      </template>
    </GPageHeader>

    <GTable
      :columns="columns"
      :rows="rows"
      row-key="id"
      :loading="loading"
      :error="error"
      :empty-text="$t('admin.schedulesEmpty')"
      pageable
      @retry="load"
    >
      <template #cell-payloadType="{ row }">
        <GStatusTag tone="info" :text="row.payloadType" />
      </template>
      <template #cell-enabled="{ row }">
        <GStatusTag :tone="row.enabled === 1 ? 'success' : 'neutral'"
                    :text="row.enabled === 1 ? $t('settings.members.enabled') : $t('settings.members.disabled')" />
      </template>
      <template #cell-cron="{ row }">
        {{ row.cron || ('每 ' + row.intervalSeconds + 's') }}
      </template>
      <template #cell-nextRunAt="{ row }">{{ fmt(row.nextRunAt) }}</template>
      <template #cell-lastRunAt="{ row }">{{ fmt(row.lastRunAt) }}</template>
      <template #cell-actions="{ row }">
        <GButton variant="ghost" size="sm" @click="toggle(row)">
          {{ row.enabled === 1 ? $t('settings.members.disableBtn') : $t('settings.members.enableBtn') }}
        </GButton>
      </template>
    </GTable>

    <GFormModal
      v-model:open="createOpen"
      v-model:value="createForm"
      :title="$t('admin.schCreateTitle')"
      :fields="createFields"
      :loading="saving"
      :ok-text="$t('common.create')"
      @ok="onCreate"
    />
  </div>
</template>

<script setup>
/**
 * AdminSchedulesView — 定时调度管理（Phase 2b 表单标准化）：列表 + 标准新建表单 + 启停。
 */
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message } from 'ant-design-vue'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import GTable from '@/components/ui/GTable.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import GButton from '@/components/ui/GButton.vue'
import GFormModal from '@/components/ui/GFormModal.vue'
import { listSchedules, createSchedule, updateSchedule } from '@/api/admin'

const { t } = useI18n()
const rows = ref([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const createOpen = ref(false)
const createForm = ref({ name: '', cron: '', intervalSeconds: 60, payloadType: 'agent_message', payloadRef: '', enabled: true })

const columns = computed(() => [
  { key: 'id', title: 'ID', width: '64px' },
  { key: 'name', title: t('admin.schName') },
  { key: 'cron', title: t('admin.schCron') },
  { key: 'payloadType', title: 'Type' },
  { key: 'enabled', title: t('admin.schEnabled'), width: '90px' },
  { key: 'nextRunAt', title: t('admin.schNext') },
  { key: 'lastRunAt', title: t('admin.schLast') },
  { key: 'actions', title: '', width: '90px' }
])

const createFields = computed(() => [
  { key: 'name', label: t('admin.schName'), required: true, placeholder: t('admin.schName') },
  { key: 'payloadType', label: '类型', type: 'select', required: true,
    options: [{ label: 'Agent 消息', value: 'agent_message' }, { label: '工作流运行', value: 'workflow_run' }] },
  { key: 'payloadRef', label: '载荷', type: 'textarea', required: true,
    placeholder: 'agent_message: {"agentId":"…","message":"…"}；workflow_run: 工作流 ID' },
  { key: 'cron', label: 'cron 表达式', placeholder: '如 0 0 9 * * *（与间隔二选一）' },
  { key: 'intervalSeconds', label: '间隔（秒）', type: 'number', min: 10 },
  { key: 'enabled', label: '启用', type: 'switch' }
])

function fmt(v) {
  return v ? String(v).replace('T', ' ').slice(0, 19) : '-'
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await listSchedules()
    rows.value = res.data || []
  } catch (e) {
    error.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

function openCreate() {
  createForm.value = { name: '', cron: '', intervalSeconds: 60, payloadType: 'agent_message', payloadRef: '', enabled: true }
  createOpen.value = true
}

async function onCreate(form) {
  saving.value = true
  try {
    await createSchedule({
      name: form.name,
      cron: form.cron || null,
      intervalSeconds: form.cron ? null : form.intervalSeconds,
      payloadType: form.payloadType,
      payloadRef: form.payloadRef,
      enabled: form.enabled
    })
    message.success(t('common.success'))
    createOpen.value = false
    await load()
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  } finally {
    saving.value = false
  }
}

async function toggle(row) {
  try {
    await updateSchedule(row.id, {
      name: row.name, cron: row.cron, intervalSeconds: row.intervalSeconds,
      payloadType: row.payloadType, payloadRef: row.payloadRef,
      enabled: row.enabled === 1 ? false : true
    })
    message.success(t('settings.members.statusChanged'))
    await load()
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
}

onMounted(load)
</script>
