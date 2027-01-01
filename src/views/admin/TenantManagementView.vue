<template>
  <div class="tenant-mgmt">
    <GPageHeader :title="$t('admin.tenantMgmt')" :description="$t('admin.tenantMgmtDesc')">
      <template #actions>
        <GButton variant="primary" size="md" @click="tenantOpen = true">{{ $t('settings.enterprise.createBtn') }}</GButton>
        <GButton variant="secondary" size="md" @click="loadAll">{{ $t('settings.enterprise.refresh') }}</GButton>
      </template>
    </GPageHeader>

    <GFilterBar show-buttons secondary-search @search="applyFilters" @reset="resetFilters">
      <a-input-search
        v-model:value="filterDraft.keyword"
        :placeholder="$t('admin.searchTenant')"
        style="max-width: 220px"
        @press-enter="applyFilters"
      />
      <a-select
        v-model:value="filterDraft.status"
        :placeholder="$t('settings.enterprise.colStatus')"
        style="min-width: 120px"
        :allow-clear="true"
        :options="statusOptions"
      />
    </GFilterBar>

    <div class="filter-summary">
      <span class="summary-chip">{{ $t('admin.statsTotalTenants') }}: {{ filteredTenants.length }}</span>
      <span class="summary-chip">{{ $t('admin.statsEnabled') }}: {{ enabledCount }}</span>
    </div>

    <!-- V3.0.1 B1.1：批量停用 -->
    <GTableBatchBar
      :selected-count="selectedKeys.length"
      :actions="batchActions"
      @action-click="onBatchAction"
      @clear="selectedKeys = []"
    />

    <GTable
      ref="tableRef"
      :columns="columns"
      :rows="filteredTenants"
      row-key="id"
      :loading="loading"
      selectable
      :row-selection="{ selectedRowKeys: selectedKeys, onChange: keys => (selectedKeys = keys) }"
      pageable
    >
        <template #cell-status="{ row }">
          <GStatusTag :tone="row.disabled ? 'neutral' : 'success'"
                      :text="row.disabled ? $t('settings.enterprise.disabled') : $t('settings.enterprise.enabled')" />
        </template>
        <template #cell-actions="{ row }">
          <GButton variant="secondary" size="sm" @click="enterTenant(row)">{{ $t('admin.enterTenant') }}</GButton>
          <GButton variant="secondary" size="sm" @click="openRecharge(row)">{{ $t('settings.enterprise.rechargeBtn') }}</GButton>
          <GButton variant="ghost" size="sm" @click="onToggleStatus(row)">
            {{ row.disabled ? $t('settings.members.enableBtn') : $t('settings.members.disableBtn') }}
          </GButton>
        </template>
      </GTable>

    <GFormModal
      v-model:open="tenantOpen"
      v-model:value="tenantForm"
      :title="$t('settings.enterprise.createTitle')"
      :fields="tenantFields"
      :ok-text="$t('settings.enterprise.createBtn')"
      @ok="onCreate"
    />
    <GFormModal
      v-model:open="rechargeOpen"
      v-model:value="rechargeForm"
      :title="$t('admin.rechargeTitle') + ' — ' + (rechargeTarget ? rechargeTarget.name : '')"
      :fields="rechargeFields"
      :ok-text="$t('settings.enterprise.rechargeBtn')"
      @ok="onRecharge"
    />
  </div>
</template>

<script setup>
/**
 * TenantManagementView — 租户管理主页（V3.0.0 UI 重构 #3：完整租户管理界面）。
 * 平台管理员登录企业化管理默认落在本页：搜索/筛选/分页的租户列表 +
 * 建租户 + 充值 + 停用/启用 + 「进入租户」（跳租户视角控制台，X-Tenant-Id 代访）。
 */
import { ref, reactive, computed, onMounted, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { message, Modal } from 'ant-design-vue'
import { listTenants, createTenant, setTenantStatus, rechargeTenant } from '@/api/enterprise'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import GButton from '@/components/ui/GButton.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GTable from '@/components/ui/GTable.vue'
import GTableBatchBar from '@/components/ui/GTableBatchBar.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import GFormModal from '@/components/ui/GFormModal.vue'

const { t } = useI18n()
const router = useRouter()
// V3.0.1 B2.2：命令面板「建租户」直达——?create=1 打开创建弹层（只触发打开状态，不落库）
const route = useRoute()

const tenants = ref([])
const loading = ref(false)

const filterDraft = ref({ keyword: '', status: undefined })
const filterApplied = ref({ keyword: '', status: undefined })
const statusOptions = computed(() => [
  { label: t('settings.enterprise.enabled'), value: 'enabled' },
  { label: t('settings.enterprise.disabled'), value: 'disabled' }
])
const filteredTenants = computed(() => {
  const kw = (filterApplied.value.keyword || '').trim().toLowerCase()
  const st = filterApplied.value.status
  return tenants.value.filter(x => {
    if (kw && !String(x.name || '').toLowerCase().includes(kw)) return false
    if (st === 'enabled' && x.disabled) return false
    if (st === 'disabled' && !x.disabled) return false
    return true
  })
})
const enabledCount = computed(() => filteredTenants.value.filter(x => !x.disabled).length)
function applyFilters() { filterApplied.value = { ...filterDraft.value } }
function resetFilters() {
  filterDraft.value = { keyword: '', status: undefined }
  filterApplied.value = { keyword: '', status: undefined }
}

// ===== V3.0.1 B1.1：批量停用（仅对未停用租户生效，逐个调既有停用端点） =====
const tableRef = ref(null)
const selectedKeys = ref([])
const batchActions = computed(() => [
  { key: 'disable', label: t('settings.members.disableBtn'), danger: true }
])

async function onBatchAction(key) {
  const rows = filteredTenants.value.filter(x => selectedKeys.value.includes(x.id) && !x.disabled)
  if (!rows.length) {
    message.warning(t('common.batchNoTargets'))
    return
  }
  let ok = 0
  let fail = 0
  for (const row of rows) {
    try {
      await setTenantStatus(row.id, key)
      ok++
    } catch {
      fail++
    }
  }
  if (fail === 0) message.success(t('common.success'))
  else message.warning(t('common.batchResult', { ok, fail }))
  selectedKeys.value = []
  tableRef.value?.clearSelection()
  await loadAll()
}

const columns = computed(() => [
  { key: 'id', title: 'ID', width: '70px' },
  { key: 'name', title: t('settings.enterprise.colName') },
  { key: 'balance', title: t('settings.enterprise.colBalance'), width: '130px' },
  { key: 'totalRecharged', title: t('settings.enterprise.colRecharged'), width: '140px' },
  { key: 'status', title: t('settings.enterprise.colStatus'), width: '90px' },
  { key: 'actions', title: '', width: '300px', nowrap: true }
])

// 建租户
const tenantOpen = ref(false)
const tenantForm = ref({ name: '' })
const tenantFields = computed(() => [
  { key: 'name', label: t('settings.enterprise.colName'), type: 'input', required: true, placeholder: t('settings.enterprise.newNamePh') }
])

// 充值
const rechargeOpen = ref(false)
const rechargeTarget = ref(null)
const rechargeForm = ref({ amount: 100 })
const rechargeFields = computed(() => [
  { key: 'amount', label: t('settings.enterprise.rechargeBtn'), type: 'number', required: true, min: 0.01 }
])

function openRecharge(row) {
  rechargeTarget.value = row
  rechargeForm.value = { amount: 100 }
  rechargeOpen.value = true
}

async function loadAll() {
  loading.value = true
  try {
    const res = await listTenants()
    tenants.value = Array.isArray(res) ? res : (res.data || [])
  } catch (e) {
    message.error(t('common.failed') + (e.message || ''))
  } finally {
    loading.value = false
  }
}

async function onCreate(form) {
  try {
    const res = await createTenant({ name: form.name })
    // V3.0.0：建租户自动创建主账号（租户默认「租户」角色）——初始口令仅此一次展示
    const acct = (res && res.primaryAccount) || {}
    if (acct.username) {
      Modal.info({
        title: t('admin.primaryAccountTitle'),
        content: h('div', { style: 'margin-top:8px;line-height:1.9' }, [
          h('div', t('admin.primaryAccountHint')),
          h('div', [h('b', t('admin.primaryAccountUsername')), acct.username]),
          h('div', [h('b', t('admin.primaryAccountPassword')), acct.password])
        ]),
        okText: t('common.confirm')
      })
    } else {
      message.success(t('settings.enterprise.created'))
    }
    tenantOpen.value = false
    loadAll()
  } catch (e) {
    message.error(t('common.failed') + (e.message || ''))
  }
}

async function onRecharge(form) {
  if (!rechargeTarget.value) return
  try {
    await rechargeTenant(rechargeTarget.value.id, form.amount)
    message.success(t('settings.enterprise.recharged'))
    rechargeOpen.value = false
    loadAll()
  } catch (e) {
    message.error(t('common.failed') + (e.message || ''))
  }
}

function onToggleStatus(row) {
  const action = row.disabled ? 'enable' : 'disable'
  Modal.confirm({
    title: row.disabled ? t('settings.members.enableBtn') : t('settings.members.disableBtn'),
    content: row.name,
    okText: t('common.confirm'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      try {
        await setTenantStatus(row.id, action)
        message.success(t('common.success'))
        loadAll()
      } catch (e) {
        message.error(t('common.failed') + (e.message || ''))
      }
    }
  })
}

function enterTenant(row) {
  const q = new URLSearchParams({ name: row.name || '', balance: row.balance ?? '', disabled: row.disabled ? '1' : '0' })
  router.push(`/tenant-console/${row.id}?${q.toString()}`)
}

onMounted(() => {
  loadAll()
  if (route.query.create === '1') {
    tenantOpen.value = true
    router.replace({ query: { ...route.query, create: undefined } })
  }
})
</script>

<style scoped>
.filter-summary {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: calc(-1 * var(--space-2)) var(--space-1) var(--space-3);
}
.filter-summary .summary-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-primary);
  font-size: 12px;
  color: var(--text-600);
}
</style>
