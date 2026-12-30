<template>
  <section class="settings-section" id="section-enterprise">
    <div class="section-heading">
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
    <div v-if="platformAdmin" class="memory-panel">
      <div class="memory-toolbar">
        <h3 class="panel-subtitle">{{ $t('settings.enterprise.tenantsTitle') }}</h3>
        <GButton variant="primary" size="md" @click="loadAll">{{ $t('settings.enterprise.refresh') }}</GButton>
      </div>
      <div class="memory-toolbar">
        <a-input v-model:value="newTenant.name" :placeholder="$t('settings.enterprise.newNamePh')" style="width: 220px" />
        <a-input-number v-model:value="newTenant.initialBalance" :min="0" :step="10" style="width: 160px" />
        <GButton variant="primary" size="md" :disabled="!newTenant.name" @click="onCreateTenant">{{ $t('settings.enterprise.createBtn') }}</GButton>
      </div>
      <table v-if="tenants.length" class="memory-table">
        <thead>
          <tr>
            <th>ID</th><th>{{ $t('settings.enterprise.colName') }}</th><th>{{ $t('settings.enterprise.colBalance') }}</th>
            <th>{{ $t('settings.enterprise.colRecharged') }}</th><th>{{ $t('settings.enterprise.colStatus') }}</th><th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in tenants" :key="row.id">
            <td>{{ row.id }}</td>
            <td>{{ row.name }}</td>
            <td>{{ row.balance }}</td>
            <td>{{ row.totalRecharged ?? '-' }}</td>
            <td><span class="memory-cat" :class="row.disabled ? 'cat-risk' : 'cat-fact'">{{ row.disabled ? $t('settings.enterprise.disabled') : $t('settings.enterprise.enabled') }}</span></td>
            <td>
              <GButton variant="ghost" size="sm" @click="onRecharge(row)">{{ $t('settings.enterprise.rechargeBtn') }}</GButton>
              <GButton variant="ghost" size="sm" @click="onToggle(row)">{{ row.disabled ? $t('settings.enterprise.enableBtn') : $t('settings.enterprise.disableBtn') }}</GButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 计费视图 -->
    <div class="memory-panel">
      <div class="memory-toolbar">
        <h3 class="panel-subtitle">{{ $t('settings.enterprise.statsTitle') }}</h3>
        <a-input-number v-model:value="statsDays" :min="1" :max="90" style="width: 120px" />
        <GButton variant="primary" size="md" @click="loadStats">{{ $t('settings.enterprise.refresh') }}</GButton>
      </div>
      <table v-if="byModel.length" class="memory-table">
        <thead><tr>
          <th>{{ $t('settings.enterprise.colModel') }}</th><th>calls</th><th>tokens</th><th>{{ $t('settings.enterprise.colCost') }}</th>
        </tr></thead>
        <tbody>
          <tr v-for="r in byModel" :key="r.m">
            <td>{{ r.m }}</td><td>{{ r.calls }}</td><td>{{ r.tokens }}</td><td>{{ r.cost }}</td>
          </tr>
        </tbody>
      </table>
      <table v-if="byDay.length" class="memory-table" style="margin-top: 12px">
        <thead><tr>
          <th>{{ $t('settings.enterprise.colDay') }}</th><th>calls</th><th>tokens</th><th>{{ $t('settings.enterprise.colCost') }}</th>
        </tr></thead>
        <tbody>
          <tr v-for="r in byDay" :key="r.d">
            <td>{{ r.d }}</td><td>{{ r.calls }}</td><td>{{ r.tokens }}</td><td>{{ r.cost }}</td>
          </tr>
        </tbody>
      </table>
      <div v-if="alerts.length" class="memory-toolbar" style="margin-top: 12px">
        <span class="memory-cat cat-risk">{{ $t('settings.enterprise.pricingAlerts') }}: {{ alerts.length }}</span>
        <span v-for="a in alerts" :key="a">{{ a }}</span>
      </div>
    </div>

    <!-- 工具配额（R5/T5.4） -->
    <div class="memory-panel">
      <div class="memory-toolbar">
        <h3 class="panel-subtitle">{{ $t('settings.enterprise.quotaTitle') }}</h3>
        <GButton variant="primary" size="md" @click="onAddQuota">{{ $t('settings.enterprise.quotaAddBtn') }}</GButton>
      </div>
      <p class="section-desc">{{ $t('settings.enterprise.quotaDefaults') }}：EXTERNAL 8/30/1000 · DANGEROUS 4/10/200（{{ $t('settings.enterprise.quotaDims') }}）</p>
      <table v-if="quotas.length" class="memory-table">
        <thead><tr>
          <th>{{ $t('settings.enterprise.colRisk') }}</th><th>{{ $t('settings.enterprise.colConcurrent') }}</th>
          <th>{{ $t('settings.enterprise.colPerMinute') }}</th><th>{{ $t('settings.enterprise.colDaily') }}</th>
          <th>{{ $t('settings.enterprise.colEnabled') }}</th><th></th>
        </tr></thead>
        <tbody>
          <tr v-for="q in quotas" :key="q.riskLevel">
            <td><span class="memory-cat" :class="q.riskLevel === 'DANGEROUS' ? 'cat-risk' : 'cat-fact'">{{ q.riskLevel }}</span></td>
            <td><a-input-number v-model:value="q.maxConcurrent" :min="1" style="width: 90px" /></td>
            <td><a-input-number v-model:value="q.maxPerMinute" :min="1" style="width: 90px" /></td>
            <td><a-input-number v-model:value="q.maxDaily" :min="1" style="width: 100px" /></td>
            <td><a-switch v-model:checked="q.enabledBool" /></td>
            <td><GButton variant="primary" size="sm" @click="onSaveQuota(q)">{{ $t('settings.enterprise.saveBtn') }}</GButton></td>
          </tr>
        </tbody>
      </table>
    </div>
    <!-- 菜单模块开通（R4.6）：租户管理员开本租户目录内模块；平台专属仅平台管理员可见可开 -->
    <div class="memory-panel">
      <div class="memory-toolbar">
        <h3 class="panel-subtitle">{{ $t('settings.enterprise.moduleTitle') }}</h3>
        <a-input-number v-if="platformAdmin" v-model:value="moduleTenantId" :min="1" :placeholder="$t('settings.enterprise.moduleTenantPh')" style="width: 140px" />
        <GButton variant="primary" size="md" @click="loadModules">{{ $t('settings.enterprise.refresh') }}</GButton>
      </div>
      <p class="section-desc">{{ $t('settings.enterprise.moduleHint') }}</p>
      <table v-if="modules.length" class="memory-table">
        <thead><tr>
          <th>{{ $t('settings.enterprise.colModule') }}</th>
          <th>{{ $t('settings.enterprise.colScope') }}</th>
          <th>{{ $t('settings.enterprise.colEnabled') }}</th>
        </tr></thead>
        <tbody>
          <tr v-for="mod in modules.filter(m => platformAdmin || !m.platformOnly)" :key="mod.code">
            <td>{{ mod.name }} <span class="memory-cat cat-tip">{{ mod.code }}</span></td>
            <td><span class="memory-cat" :class="mod.platformOnly ? 'cat-risk' : 'cat-fact'">{{ mod.platformOnly ? $t('settings.enterprise.platformOnly') : $t('settings.enterprise.tenantScope') }}</span></td>
            <td><a-switch :checked="mod.enabled" :disabled="mod.platformOnly && !platformAdmin" @change="v => onToggleModule(mod, v)" /></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, h, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, InputNumber } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { useAuthStore } from '@/stores/auth'
import {
  listTenants, createTenant, setTenantStatus, rechargeTenant,
  statsByModel, statsByDay, pricingAlerts, listToolQuotas, upsertToolQuota,
  listTenantModules, toggleTenantModule
} from '@/api/enterprise'

const { t } = useI18n()
const authStore = useAuthStore()
const platformAdmin = computed(() => authStore.hasPermission('settings:manage'))

// R4.6：模块开通
const modules = ref([])
const moduleTenantId = ref(null)

async function loadModules() {
  try {
    const res = await listTenantModules(moduleTenantId.value || undefined)
    modules.value = res.data.modules || []
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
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
const newTenant = ref({ name: '', initialBalance: 100 })

function normalizeQuota(q) {
  return { ...q, enabledBool: q.enabled === 1 }
}

async function loadAll() {
  try {
    const [tRes, qRes] = await Promise.all([listTenants(), listToolQuotas()])
    tenants.value = tRes.data || []
    quotas.value = (qRes.data.quotas || []).map(normalizeQuota)
    await loadStats()
  } catch (e) {
    message.error(t('settings.enterprise.loadFailed') + (e.message || ''))
  }
}

async function loadStats() {
  try {
    const [m, d, a] = await Promise.all([statsByModel(), statsByDay({ days: statsDays.value }), pricingAlerts()])
    byModel.value = m.data || []
    byDay.value = d.data || []
    alerts.value = a.data || []
  } catch (e) {
    message.error(t('settings.enterprise.loadFailed') + (e.message || ''))
  }
}

async function onCreateTenant() {
  try {
    await createTenant({ name: newTenant.value.name, initialBalance: newTenant.value.initialBalance })
    message.success(t('settings.enterprise.created'))
    newTenant.value = { name: '', initialBalance: 100 }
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
