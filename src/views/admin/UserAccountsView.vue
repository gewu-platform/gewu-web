<template>
  <div class="user-accounts">
    <GPageHeader :title="$t('admin.userAccounts')" :description="$t('admin.userAccountsDesc')">
      <template #actions>
        <GButton variant="primary" size="md" @click="openCreate">{{ $t('admin.addUser') }}</GButton>
        <GButton variant="secondary" size="md" @click="loadAll">{{ $t('common.refresh') }}</GButton>
      </template>
    </GPageHeader>

    <GFilterBar show-buttons secondary-search @search="applyFilters" @reset="resetFilters">
      <a-input-search
        v-model:value="filterDraft.keyword"
        :placeholder="$t('settings.members.searchPh')"
        style="max-width: 220px"
        @press-enter="applyFilters"
      />
      <a-select
        v-model:value="filterDraft.status"
        :placeholder="$t('settings.members.colStatus')"
        style="min-width: 120px"
        :allow-clear="true"
        :options="statusOptions"
      />
      <a-select
        v-if="platformAdmin"
        v-model:value="filterDraft.tenantId"
        :placeholder="$t('admin.colTenant')"
        style="min-width: 160px"
        :allow-clear="true"
        :options="tenantOptions"
      />
    </GFilterBar>

    <div class="filter-summary">
      <span class="summary-chip">{{ $t('common.total') }}: {{ filteredUsers.length }}</span>
      <span class="summary-chip">{{ $t('settings.members.enabled') }}: {{ enabledCount }}</span>
    </div>

    <GTable :columns="columns" :rows="filteredUsers" row-key="id" :loading="loading" :error="error" pageable @retry="loadAll">
      <template #cell-username="{ row }">
        {{ row.username }}<span v-if="row.nickname" class="nick"> · {{ row.nickname }}</span>
      </template>
      <template #cell-tenant="{ row }">{{ tenantName(row.tenantId) }}</template>
      <template #cell-roles="{ row }">
        <GStatusTag v-for="r in row.roles" :key="r" tone="info" :text="r" style="margin-right: 4px" />
      </template>
      <template #cell-status="{ row }">
        <GStatusTag :tone="row.status === 1 ? 'success' : 'neutral'"
                    :text="row.status === 1 ? $t('settings.members.enabled') : $t('settings.members.disabled')" />
      </template>
      <template #cell-actions="{ row }">
        <GButton variant="ghost" size="sm" @click="onAssign(row)">{{ $t('settings.members.assignBtn') }}</GButton>
        <a-dropdown>
          <GButton variant="ghost" size="sm">{{ $t('common.more') }} ▾</GButton>
          <template #overlay>
            <a-menu @click="({ key }) => onRowMenu(key, row)">
              <a-menu-item key="resetPwd">{{ $t('settings.members.resetPwdBtn') }}</a-menu-item>
              <a-menu-item v-if="row.status === 1" key="disable">{{ $t('settings.members.disableBtn') }}</a-menu-item>
              <a-menu-item v-else key="enable">{{ $t('settings.members.enableBtn') }}</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </template>
    </GTable>

    <GFormModal
      v-model:open="createOpen"
      v-model:value="createForm"
      :title="$t('admin.addUser')"
      :fields="createFields"
      :ok-text="$t('admin.addUser')"
      @ok="onCreate"
    />
  </div>
</template>

<script setup>
/**
 * UserAccountsView — 用户账号管理（V3.0.0 模型修正：租户≠用户）。
 * - 平台管理员：全量用户账号（跨租户，带所属租户列）；新增用户必须指定租户（账号挂在租户下）
 * - 租户管理员：本租户用户账号；新增用户仅可绑定「普通用户」或本租户自建角色（后端闸门强制）
 * - 分配角色 / 重置密码 / 停用启用
 */
import { ref, reactive, computed, onMounted, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, Select, Input } from 'ant-design-vue'
import { useAuthStore } from '@/stores/auth'
import { listMembers, createMember, setMemberStatus, resetMemberPassword, assignMemberRoles, listRoles, listTenants } from '@/api/enterprise'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import GButton from '@/components/ui/GButton.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GTable from '@/components/ui/GTable.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import GFormModal from '@/components/ui/GFormModal.vue'

const { t } = useI18n()
const authStore = useAuthStore()
const platformAdmin = computed(() => authStore.hasPermission('settings:manage'))

const users = ref([])
const roles = ref([])
const tenants = ref([])
const loading = ref(false)
const error = ref('')

const filterDraft = ref({ keyword: '', status: undefined, tenantId: undefined })
const filterApplied = ref({ keyword: '', status: undefined, tenantId: undefined })
const statusOptions = computed(() => [
  { label: t('settings.members.enabled'), value: 1 },
  { label: t('settings.members.disabled'), value: 0 }
])
const tenantOptions = computed(() => tenants.value.map(x => ({ label: x.name, value: x.id })))
function tenantName(id) {
  const hit = tenants.value.find(x => x.id === id)
  return hit ? hit.name : ('#' + id)
}

const filteredUsers = computed(() => {
  const f = filterApplied.value
  const kw = (f.keyword || '').trim().toLowerCase()
  return users.value.filter(u => {
    if (kw && !(String(u.username || '').toLowerCase().includes(kw) || String(u.nickname || '').toLowerCase().includes(kw))) return false
    if (f.status !== undefined && f.status !== null && f.status !== '' && u.status !== f.status) return false
    if (platformAdmin.value && f.tenantId && u.tenantId !== f.tenantId) return false
    return true
  })
})
const enabledCount = computed(() => filteredUsers.value.filter(u => u.status === 1).length)
function applyFilters() { filterApplied.value = { ...filterDraft.value } }
function resetFilters() {
  filterDraft.value = { keyword: '', status: undefined, tenantId: undefined }
  filterApplied.value = { keyword: '', status: undefined, tenantId: undefined }
}

// 操作列「更多」下拉：重置密码 / 停用启用（T1b 三项以上动作收 DOM 层级）
function onRowMenu(key, row) {
  if (key === 'resetPwd') return onResetPwd(row)
  if (key === 'disable') return onToggle(row, false)
  if (key === 'enable') return onToggle(row, true)
}

const columns = computed(() => {
  const cols = [
    { key: 'id', title: 'ID', width: '70px' },
    { key: 'username', title: t('settings.members.colUsername') }
  ]
  if (platformAdmin.value) cols.push({ key: 'tenant', title: t('admin.colTenant'), width: '150px' })
  cols.push(
    { key: 'roles', title: t('settings.members.colRoles') },
    { key: 'status', title: t('settings.members.colStatus'), width: '90px' },
    { key: 'actions', title: '', width: '170px', nowrap: true }
  )
  return cols
})

// 可绑定角色：平台管理员见全部；租户管理员仅见「普通用户」+ 本租户自建角色
const roleOptions = computed(() =>
  roles.value
    .filter(r => platformAdmin.value || (!r.builtin || r.code === 'USER'))
    .map(r => ({ label: `${r.name} (${r.code})`, value: r.id }))
)

// 新增用户
const createOpen = ref(false)
const createForm = ref({ username: '', nickname: '', password: '', tenantId: undefined })
const createFields = computed(() => {
  const f = []
  if (platformAdmin.value) {
    f.push({ key: 'tenantId', label: t('admin.colTenant'), type: 'select', required: true, options: tenantOptions.value })
  }
  f.push(
    { key: 'username', label: t('settings.members.usernamePh'), type: 'input', required: true },
    { key: 'nickname', label: t('settings.members.nicknamePh'), type: 'input' },
    { key: 'password', label: t('settings.members.colPassword'), type: 'password', required: true, placeholder: t('settings.members.passwordPh'),
      rules: [{ min: 6, message: t('settings.members.pwdMin') }] }
  )
  return f
})

function openCreate() {
  createForm.value = { username: '', nickname: '', password: '', tenantId: undefined }
  createOpen.value = true
}

async function loadAll() {
  loading.value = true
  error.value = ''
  try {
    const [m, r] = await Promise.all([listMembers(), listRoles()])
    users.value = m.data || []
    roles.value = r.data || []
    if (platformAdmin.value) {
      const tn = await listTenants()
      tenants.value = Array.isArray(tn) ? tn : (tn.data || [])
    }
  } catch (e) {
    error.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

async function onCreate(form) {
  try {
    const payload = { username: form.username, nickname: form.nickname, password: form.password }
    if (platformAdmin.value && form.tenantId) payload.tenantId = form.tenantId
    await createMember(payload)
    message.success(t('settings.members.created'))
    createOpen.value = false
    await loadAll()
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
}

function onAssign(m) {
  let selected = []
  Modal.confirm({
    title: t('settings.members.assignTitle') + ` — ${m.username}`,
    icon: null,
    content: h('div', { style: 'margin:12px 0' }, [
      h(Select, {
        mode: 'multiple', style: 'width:100%',
        options: roleOptions.value,
        defaultValue: (m.roles || []).map(code => (roles.value.find(r => r.code === code) || {}).id).filter(Boolean),
        onChange: v => { selected = v }
      })
    ]),
    okText: t('settings.members.saveBtn'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      try {
        await assignMemberRoles(m.id, selected)
        message.success(t('settings.members.assigned'))
        await loadAll()
      } catch (e) {
        message.error(e.response?.data?.message || e.message)
      }
    }
  })
}

function onResetPwd(m) {
  let val = ''
  Modal.confirm({
    title: t('settings.members.resetPwdTitle') + ` — ${m.username}`,
    icon: null,
    content: h('div', { style: 'margin:12px 0' }, [
      h(Input.Password, { placeholder: t('settings.members.passwordPh'), onChange: e => { val = e?.target?.value } })
    ]),
    okText: t('settings.members.resetPwdBtn'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      if (!val || val.length < 6) { message.warning(t('settings.members.pwdMin')); throw new Error('invalid') }
      try {
        await resetMemberPassword(m.id, val)
        message.success(t('settings.members.pwdReset'))
      } catch (e) {
        message.error(e.response?.data?.message || e.message)
      }
    }
  })
}

function onToggle(m, enable) {
  Modal.confirm({
    title: enable ? t('settings.members.enableBtn') : t('settings.members.disableBtn'),
    content: m.username,
    okText: t('common.confirm'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      try {
        await setMemberStatus(m.id, enable ? 'enable' : 'disable')
        message.success(t('settings.members.statusChanged'))
        await loadAll()
      } catch (e) {
        message.error(e.response?.data?.message || e.message)
      }
    }
  })
}

onMounted(loadAll)
</script>

<style scoped>
.nick { color: var(--text-500); font-size: 12px; }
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
