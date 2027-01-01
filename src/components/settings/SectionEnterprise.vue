<template>
  <section class="settings-section" id="section-enterprise">
    <div v-if="only === 'all' || only === 'billing'" class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="7" width="18" height="13" rx="2"/>
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          <line x1="3" y1="13" x2="21" y2="13"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.enterprise.title') }}</h2>
        <p class="section-desc">{{ $t('settings.enterprise.desc') }}</p>
      </div>
    </div>

    <!-- 租户管理（平台级：仅 settings:manage；租户管理员不见此面板） -->
    <GFormSection v-if="platformAdmin && (only === 'all' || only === 'billing')" :title="$t('settings.enterprise.tenantsTitle')">
      <GFilterBar>
        <template #actions>
          <GButton variant="primary" size="md" @click="tenantOpen = true">{{ $t('settings.enterprise.createBtn') }}</GButton>
          <GButton variant="secondary" size="md" @click="loadAll">{{ $t('settings.enterprise.refresh') }}</GButton>
        </template>
      </GFilterBar>

      <GTable :columns="tenantColumns" :rows="tenants" row-key="id" :loading="tenantsLoading" pageable>
        <template #cell-status="{ row }">
          <GStatusTag :tone="row.disabled ? 'neutral' : 'success'"
                      :text="row.disabled ? $t('settings.enterprise.disabled') : $t('settings.enterprise.enabled')" />
        </template>
        <template #cell-actions="{ row }">
          <GButton variant="ghost" size="sm" @click="onRecharge(row)">{{ $t('settings.enterprise.rechargeBtn') }}</GButton>
          <GButton variant="ghost" size="sm" @click="onToggle(row)">{{ row.disabled ? $t('settings.enterprise.enableBtn') : $t('settings.enterprise.disableBtn') }}</GButton>
        </template>
      </GTable>

      <GFormModal
        v-model:open="tenantOpen"
        v-model:value="tenantForm"
        :title="$t('settings.enterprise.createBtn')"
        :fields="tenantFields"
        :ok-text="$t('settings.enterprise.createBtn')"
        @ok="onCreateTenant"
      />
    </GFormSection>

    <!-- 计费视图 -->
    <GFormSection v-if="platformAdmin && (only === 'all' || only === 'billing' || only === 'stats')" :title="$t('settings.enterprise.statsTitle')">
      <template #extra>
        <div style="display:flex;gap:8px;align-items:center">
          <a-input-number v-model:value="statsDays" :min="1" :max="90" style="width: 120px" />
          <GButton variant="secondary" size="md" @click="loadStats">{{ $t('settings.enterprise.refresh') }}</GButton>
        </div>
      </template>
      <GTable :columns="modelColumns" :rows="byModel" row-key="m" :loading="statsLoading">
        <template #cell-m="{ row }">{{ row.m || $t('settings.enterprise.unassigned') }}</template>
        <template #cell-tokens="{ row }">{{ row.tokens ?? 0 }}</template>
      </GTable>
      <div style="height: 12px" />
      <GTable :columns="dayColumns" :rows="byDay" row-key="d" :loading="statsLoading">
        <template #cell-tokens="{ row }">{{ row.tokens ?? 0 }}</template>
      </GTable>
      <div v-if="alerts.length" class="ent-alerts">
        <GStatusTag tone="danger" :text="$t('settings.enterprise.pricingAlerts') + ': ' + alerts.length" />
        <div v-for="a in alerts" :key="a.modelId || a.modelRef" class="ent-alert-item">
          <GStatusTag tone="danger" :text="a.displayName || a.modelRef" />
          <span>—— {{ $t('settings.enterprise.alertRemedy') }}</span>
        </div>
      </div>
    </GFormSection>

    <!-- 工具配额（R5/T5.4） -->
    <GFormSection v-if="only === 'all' || only === 'quota'" :title="$t('settings.enterprise.quotaTitle')"
                  :description="$t('settings.enterprise.quotaDefaults') + '：EXTERNAL 8/30/1000 · DANGEROUS 4/10/200（' + $t('settings.enterprise.quotaDims') + '）'">
      <template #extra>
        <GButton variant="primary" size="md" @click="onAddQuota">{{ $t('settings.enterprise.quotaAddBtn') }}</GButton>
      </template>
      <GTable :columns="quotaColumns" :rows="quotas" row-key="riskLevel" :loading="quotaLoading" pageable>
        <template #cell-riskLevel="{ row }">
          <GStatusTag :tone="row.riskLevel === 'DANGEROUS' ? 'danger' : 'success'" :text="row.riskLevel" />
        </template>
        <template #cell-maxConcurrent="{ row }"><a-input-number v-model:value="row.maxConcurrent" :min="1" style="width: 90px" /></template>
        <template #cell-maxPerMinute="{ row }"><a-input-number v-model:value="row.maxPerMinute" :min="1" style="width: 90px" /></template>
        <template #cell-maxDaily="{ row }"><a-input-number v-model:value="row.maxDaily" :min="1" style="width: 100px" /></template>
        <template #cell-enabled="{ row }"><a-switch v-model:checked="row.enabledBool" /></template>
        <template #cell-actions="{ row }">
          <GButton variant="secondary" size="sm" @click="onSaveQuota(row)">{{ $t('settings.enterprise.saveBtn') }}</GButton>
        </template>
      </GTable>
    </GFormSection>

    <!-- 菜单模块开通：租户管理员开本租户目录内模块；平台专属仅平台管理员可见可开 -->
    <GFormSection v-if="only === 'all' || only === 'module'" :title="$t('settings.enterprise.moduleTitle')" :description="$t('settings.enterprise.moduleHint')">
      <template #extra>
        <div style="display:flex;gap:8px;align-items:center">
          <a-input-number v-if="platformAdmin" v-model:value="moduleTenantId" :min="1" :placeholder="$t('settings.enterprise.moduleTenantPh')" style="width: 140px" />
          <GButton variant="secondary" size="md" @click="loadModules">{{ $t('settings.enterprise.refresh') }}</GButton>
        </div>
      </template>
      <GTable :columns="moduleColumns" :rows="visibleModules" row-key="code" :loading="moduleLoading">
        <template #cell-name="{ row }">
          {{ row.name }} <GStatusTag tone="info" :text="row.code" style="margin-left:4px" />
        </template>
        <template #cell-scope="{ row }">
          <GStatusTag :tone="row.platformOnly ? 'danger' : 'success'"
                      :text="row.platformOnly ? $t('settings.enterprise.platformOnly') : $t('settings.enterprise.tenantScope')" />
        </template>
        <template #cell-enabled="{ row }">
          <a-switch :checked="row.enabled" :disabled="row.platformOnly && !platformAdmin" @change="v => onToggleModule(row, v)" />
        </template>
      </GTable>
    </GFormSection>
  </section>
</template>

<script setup>
import { ref, onMounted, h, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, InputNumber } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import GTable from '@/components/ui/GTable.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GFormSection from '@/components/ui/GFormSection.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import GFormModal from '@/components/ui/GFormModal.vue'
import { useAuthStore } from '@/stores/auth'
import {
  listTenants, createTenant, setTenantStatus, rechargeTenant,
  statsByModel, statsByDay, pricingAlerts, listToolQuotas, upsertToolQuota,
  listTenantModules, toggleTenantModule
} from '@/api/enterprise'

const { t } = useI18n()
// 子页拆分（V3.0.0）：only = 'billing'（默认页：租户管理+计费统计）/ 'quota'（工具配额）/ 'module'（菜单模块）/ 'all'
const props = defineProps({
  only: { type: String, default: 'all' }
})
const authStore = useAuthStore()
const platformAdmin = computed(() => authStore.hasPermission('settings:manage'))

// R4.6：模块开通
const modules = ref([])
const moduleTenantId = ref(null)
const visibleModules = computed(() => modules.value.filter(m => platformAdmin.value || !m.platformOnly))

async function loadModules() {
  moduleLoading.value = true
  try {
    const res = await listTenantModules(moduleTenantId.value || undefined)
    modules.value = res.data.modules || []
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  } finally {
    moduleLoading.value = false
  }
}

async function onToggleModule(mod, enabled) {
  try {
    await toggleTenantModule(mod.code, enabled ? 'enable' : 'disable', moduleTenantId.value || undefined)
    message.success(t('settings.enterprise.moduleChanged'))
    await loadModules()
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
    await loadModules()
  }
}

const tenants = ref([])
const byModel = ref([])
const byDay = ref([])
const alerts = ref([])
const quotas = ref([])
const statsDays = ref(7)
// V3.0.1 B1.3：各表骨架屏 loading 态
const tenantsLoading = ref(false)
const statsLoading = ref(false)
const quotaLoading = ref(false)
const moduleLoading = ref(false)

// Phase 2b 表单标准化：租户创建（GFormModal）
const tenantOpen = ref(false)
const tenantForm = ref({ name: '', initialBalance: 100 })
const tenantFields = computed(() => [
  { key: 'name', label: t('settings.enterprise.colName'), required: true, placeholder: t('settings.enterprise.newNamePh') },
  { key: 'initialBalance', label: t('settings.enterprise.colBalance'), type: 'number', min: 0, defaultValue: 100 }
])

// 列定义（GTable）
const tenantColumns = computed(() => [
  { key: 'id', title: 'ID', width: '56px' },
  { key: 'name', title: t('settings.enterprise.colName') },
  { key: 'balance', title: t('settings.enterprise.colBalance') },
  { key: 'totalRecharged', title: t('settings.enterprise.colRecharged') },
  { key: 'status', title: t('settings.enterprise.colStatus'), width: '88px' },
  { key: 'actions', title: '', width: '150px' }
])
const modelColumns = computed(() => [
  { key: 'm', title: t('settings.enterprise.colModel') },
  { key: 'calls', title: 'calls' },
  { key: 'tokens', title: 'tokens' },
  { key: 'cost', title: t('settings.enterprise.colCost') }
])
const dayColumns = computed(() => [
  { key: 'd', title: t('settings.enterprise.colDay') },
  { key: 'calls', title: 'calls' },
  { key: 'tokens', title: 'tokens' },
  { key: 'cost', title: t('settings.enterprise.colCost') }
])
const quotaColumns = computed(() => [
  { key: 'riskLevel', title: t('settings.enterprise.colRisk'), width: '120px' },
  { key: 'maxConcurrent', title: t('settings.enterprise.colConcurrent') },
  { key: 'maxPerMinute', title: t('settings.enterprise.colPerMinute') },
  { key: 'maxDaily', title: t('settings.enterprise.colDaily') },
  { key: 'enabled', title: t('settings.enterprise.colEnabled'), width: '80px' },
  { key: 'actions', title: '', width: '90px' }
])
const moduleColumns = computed(() => [
  { key: 'name', title: t('settings.enterprise.colModule') },
  { key: 'scope', title: t('settings.enterprise.colScope'), width: '120px' },
  { key: 'enabled', title: t('settings.enterprise.colEnabled'), width: '80px' }
])

function normalizeQuota(q) {
  return { ...q, enabledBool: q.enabled === 1 }
}

async function loadAll() {
  tenantsLoading.value = true
  quotaLoading.value = true
  try {
    const [tRes, qRes] = await Promise.all([listTenants(), listToolQuotas()])
    tenants.value = tRes.data || []
    quotas.value = (qRes.data.quotas || []).map(normalizeQuota)
    await loadStats()
  } catch (e) {
    message.error(t('settings.enterprise.loadFailed') + (e.message || ''))
  } finally {
    tenantsLoading.value = false
    quotaLoading.value = false
  }
}

async function loadStats() {
  statsLoading.value = true
  try {
    const [m, d, a] = await Promise.all([statsByModel(), statsByDay({ days: statsDays.value }), pricingAlerts()])
    byModel.value = m.data || []
    byDay.value = d.data || []
    alerts.value = a.data || []
  } catch (e) {
    message.error(t('settings.enterprise.loadFailed') + (e.message || ''))
  } finally {
    statsLoading.value = false
  }
}

async function onCreateTenant(form) {
  try {
    await createTenant({ name: form.name, initialBalance: form.initialBalance ?? 100 })
    message.success(t('settings.enterprise.created'))
    tenantOpen.value = false
    await loadAll()
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
}

function onRecharge(row) {
  let amount = 100
  Modal.confirm({
    title: t('settings.enterprise.rechargeTitle') + ` — ${row.name}`,
    icon: null,
    content: h('div', { style: 'margin-top:12px' }, [
      h('span', { style: 'margin-right:8px' }, t('settings.enterprise.rechargeHint')),
      h(InputNumber, {
        defaultValue: 100, min: 0.01, step: 10,
        onChange: v => { amount = v }
      })
    ]),
    okText: t('settings.enterprise.rechargeBtn'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      if (!(amount > 0)) {
        message.warning(t('settings.enterprise.rechargeInvalid'))
        return Promise.reject()
      }
      await rechargeTenant(row.id, amount)
      message.success(t('settings.enterprise.recharged'))
      await loadAll()
    }
  })
}

async function onToggle(row) {
  try {
    await setTenantStatus(row.id, row.disabled ? 'enable' : 'disable')
    message.success(t('settings.enterprise.statusChanged'))
    await loadAll()
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
}

async function onAddQuota() {
  quotas.value.push({
    tenantId: 1, riskLevel: 'EXTERNAL',
    maxConcurrent: 4, maxPerMinute: 20, maxDaily: 500,
    enabled: 1, enabledBool: true, _isNew: true
  })
}

async function onSaveQuota(q) {
  try {
    await upsertToolQuota({
      tenantId: q.tenantId || 1,
      riskLevel: q.riskLevel,
      maxConcurrent: q.maxConcurrent,
      maxPerMinute: q.maxPerMinute,
      maxDaily: q.maxDaily,
      enabled: q.enabledBool ? 1 : 0
    })
    message.success(t('settings.enterprise.quotaSaved'))
    const res = await listToolQuotas()
    quotas.value = (res.data.quotas || []).map(normalizeQuota)
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
}

onMounted(() => { loadAll(); loadModules() })
</script>

<style scoped>
.ent-alerts {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 12px;
}
.ent-alert-item { font-size: 13px; color: var(--text-700); }
</style>
