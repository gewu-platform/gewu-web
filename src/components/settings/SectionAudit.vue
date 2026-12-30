<template>
  <section class="settings-section" id="section-audit">
    <div class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.audit.title') }}</h2>
        <p class="section-desc">{{ $t('settings.audit.desc') }}</p>
      </div>
    </div>

    <div class="memory-panel">
      <div class="memory-toolbar audit-toolbar">
        <a-input v-model:value="auditFilter.actor" :placeholder="$t('settings.audit.actorPh')" style="width: 220px" allow-clear />
        <a-input v-model:value="auditFilter.action" :placeholder="$t('settings.audit.actionPh')" style="width: 220px" allow-clear />
        <a-input v-model:value="auditFilter.targetType" :placeholder="$t('settings.audit.targetPh')" style="width: 220px" allow-clear />
        <a-input-number v-model:value="auditFilter.tenantId" :min="1" :placeholder="$t('settings.audit.tenantPh')" style="width: 130px" />
        <GButton variant="primary" size="md" @click="loadAuditLogs">{{ $t('settings.audit.refresh') }}</GButton>
      </div>

      <table v-if="auditLogs.length" class="memory-table">
        <thead>
          <tr>
            <th>{{ $t('settings.audit.colTime') }}</th>
            <th>{{ $t('settings.audit.colActor') }}</th>
            <th>{{ $t('settings.audit.colAction') }}</th>
            <th>{{ $t('settings.audit.colTarget') }}</th>
            <th>{{ $t('settings.audit.colDetail') }}</th>
            <th>{{ $t('settings.audit.colStatus') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in auditLogs" :key="row.id">
            <td class="memory-td-time">{{ formatAuditTime(row.createTime) }}</td>
            <td>{{ row.actor }}</td>
            <td><span class="memory-cat cat-fact">{{ row.action }}</span></td>
            <td>{{ row.targetType }}{{ row.targetId ? ':' + row.targetId : '' }}</td>
            <td class="audit-detail-cell" :title="row.detail">{{ row.detail || '—' }}</td>
            <td>
              <span class="memory-cat" :class="row.success === 1 ? 'cat-fact' : 'cat-preference'">
                {{ row.success === 1 ? $t('settings.audit.ok') : $t('settings.audit.fail') }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else class="plugin-empty">{{ auditLoading ? $t('settings.memory.loading') : $t('settings.audit.empty') }}</p>
    </div>
  </section>
</template>

<script setup>
// P2-b 拆分：审计日志查询（自 SettingsView 迁出；进入分区即加载）
import { reactive, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { listAuditLogs } from '@/api/settings'

const { t } = useI18n()

const auditLogs = ref([])
const auditLoading = ref(false)
const auditFilter = reactive({ actor: '', action: '', targetType: '', tenantId: undefined })

async function loadAuditLogs() {
  auditLoading.value = true
  try {
    const params = {}
    if (auditFilter.actor) params.actor = auditFilter.actor
    if (auditFilter.action) params.action = auditFilter.action
    if (auditFilter.targetType) params.targetType = auditFilter.targetType
if (auditFilter.tenantId) params.tenantId = auditFilter.tenantId
    const r = await listAuditLogs(params)
    let d = r && (r.data !== undefined ? r.data : r)
    if (d && d.data !== undefined) d = d.data
    auditLogs.value = Array.isArray(d) ? d : []
  } catch (e) {
    auditLogs.value = []
    message.error(t('settings.audit.loadFailed') + (e.message || t('common.failed')))
  } finally {
    auditLoading.value = false
  }
}

function formatAuditTime(s) {
  if (!s) return '—'
  return String(s).replace('T', ' ').slice(0, 19)
}

onMounted(loadAuditLogs)
</script>
