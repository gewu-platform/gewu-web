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

    <GFormSection>
      <GFilterBar
        show-buttons
        @search="applyAuditFilters"
        @reset="resetAuditFilters"
      >
        <a-input v-model:value="auditFilter.actor" :placeholder="$t('settings.audit.actorPh')" style="width: 200px" allow-clear />
        <a-input v-model:value="auditFilter.action" :placeholder="$t('settings.audit.actionPh')" style="width: 200px" allow-clear />
        <a-input v-model:value="auditFilter.targetType" :placeholder="$t('settings.audit.targetPh')" style="width: 180px" allow-clear />
        <a-input-number v-model:value="auditFilter.tenantId" :min="1" :placeholder="$t('settings.audit.tenantPh')" style="width: 130px" />
        <template #actions>
          <GButton variant="secondary" size="md" @click="loadAuditLogs">{{ $t('settings.audit.refresh') }}</GButton>
        </template>
      </GFilterBar>

      <GTable :columns="columns" :rows="filteredAuditLogs" row-key="id" :loading="auditLoading"
              :empty-text="$t('settings.audit.empty')" pageable>
        <template #cell-createTime="{ row }">{{ formatAuditTime(row.createTime) }}</template>
        <template #cell-action="{ row }"><GStatusTag tone="info" :text="row.action" /></template>
        <template #cell-target="{ row }">{{ row.targetType }}{{ row.targetId ? ':' + row.targetId : '' }}</template>
        <template #cell-detail="{ row }">
          <span class="audit-detail" :title="row.detail">{{ row.detail || '—' }}</span>
        </template>
        <template #cell-success="{ row }">
          <GStatusTag :tone="row.success === 1 ? 'success' : 'danger'"
                      :text="row.success === 1 ? $t('settings.audit.ok') : $t('settings.audit.fail')" />
        </template>
      </GTable>
    </GFormSection>
  </section>
</template>

<script setup>
// P2-b 拆分：审计日志查询（自 SettingsView 迁出；进入分区即加载）
// Phase 2b：memory-* → GTable/GFormSection/GFilterBar/GStatusTag
import { reactive, ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import GTable from '@/components/ui/GTable.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GFormSection from '@/components/ui/GFormSection.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import { listAuditLogs } from '@/api/settings'

const { t } = useI18n()

const auditLogs = ref([])
const auditLoading = ref(false)
const auditFilter = reactive({ actor: '', action: '', targetType: '', tenantId: undefined })
const auditApplied = ref({ actor: '', action: '', targetType: '', tenantId: undefined })
function applyAuditFilters() {
  auditApplied.value = { ...auditFilter }
}
function resetAuditFilters() {
  Object.assign(auditFilter, { actor: '', action: '', targetType: '', tenantId: undefined })
  auditApplied.value = { actor: '', action: '', targetType: '', tenantId: undefined }
}
const filteredAuditLogs = computed(() => {
  const f = auditApplied.value
  const kw = s => String(s || '').toLowerCase()
  return auditLogs.value.filter(r => {
    if (f.actor && !kw(r.actor).includes(kw(f.actor))) return false
    if (f.action && !kw(r.action).includes(kw(f.action))) return false
    if (f.targetType && !kw(r.targetType).includes(kw(f.targetType))) return false
    if (f.tenantId && Number(r.tenantId) !== Number(f.tenantId)) return false
    return true
  })
})

const columns = computed(() => [
  { key: 'createTime', title: t('settings.audit.colTime'), width: '150px' },
  { key: 'actor', title: t('settings.audit.colActor'), width: '120px' },
  { key: 'action', title: t('settings.audit.colAction') },
  { key: 'target', title: t('settings.audit.colTarget'), width: '180px' },
  { key: 'detail', title: t('settings.audit.colDetail') },
  { key: 'success', title: t('settings.audit.colStatus'), width: '80px' }
])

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

<style scoped>
.audit-detail {
  display: inline-block;
  max-width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}
</style>
