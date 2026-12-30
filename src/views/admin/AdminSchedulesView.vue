<template>
  <div class="admin-schedule">
    <GPageHeader :title="$t('admin.schedules')" :description="$t('admin.schedulesDesc')">
      <template #actions>
        <GButton variant="primary" size="md" @click="load">{{ $t('common.refresh') }}</GButton>
      </template>
    </GPageHeader>

    <GFilterBar>
      <span class="admin-schedule__hint">{{ $t('admin.schedulesHint') }}</span>
    </GFilterBar>

    <GTable
      :columns="columns"
      :rows="rows"
      row-key="id"
      :loading="loading"
      :error="error"
      :empty-text="$t('admin.schedulesEmpty')"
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
      <template #cell-actions="{ row }">
        <GButton variant="ghost" size="sm" @click="toggle(row)">
          {{ row.enabled === 1 ? $t('settings.members.disableBtn') : $t('settings.members.enableBtn') }}
        </GButton>
      </template>
    </GTable>
  </div>
</template>

<script setup>
/**
 * AdminSchedulesView — 定时调度管理（Phase 1）：列表 + 启停（schedules:manage 闸门）。
 */
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message } from 'ant-design-vue'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import GTable from '@/components/ui/GTable.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import GButton from '@/components/ui/GButton.vue'
import { listSchedules, updateSchedule } from '@/api/admin'

const { t } = useI18n()
const rows = ref([])
const loading = ref(false)
const error = ref('')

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

<style scoped>
.admin-schedule__hint { font-size: 12px; color: var(--text-500); }
</style>
