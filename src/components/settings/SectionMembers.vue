<template>
  <section class="settings-section" id="section-members">
    <div class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.members.title') }}</h2>
        <p class="section-desc">{{ $t('settings.members.desc') }}</p>
      </div>
    </div>

    <GFormSection>
      <GFilterBar
        show-buttons
        secondary-search
        @search="applyFilters"
        @reset="resetFilters"
      >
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
        <template #actions>
          <GButton variant="primary" size="md" @click="openCreate">{{ $t('settings.members.createBtn') }}</GButton>
          <GButton variant="secondary" size="md" @click="loadAll">{{ $t('settings.members.refresh') }}</GButton>
        </template>
      </GFilterBar>

      <div v-if="filterApplied" class="filter-summary">
        <span class="summary-chip">{{ $t('common.total') }}: {{ filteredMembers.length }}</span>
        <span class="summary-chip">{{ $t('settings.members.enabled') }}: {{ enabledCount }}</span>
      </div>

      <GFormModal
        v-model:open="createOpen"
        v-model:value="createForm"
        :title="$t('settings.members.createBtn')"
        :fields="createFields"
        :ok-text="$t('settings.members.createBtn')"
        @ok="onCreate"
      />

      <!-- V3.0.1 B1.1：批量启停 -->
      <GTableBatchBar
        :selected-count="selectedKeys.length"
        :actions="batchActions"
        @action-click="onBatchAction"
        @clear="selectedKeys = []"
      />

      <GTable
        ref="tableRef"
        :columns="columns"
        :rows="filteredMembers"
        row-key="id"
        :loading="loading"
        :error="error"
        selectable
        :row-selection="{ selectedRowKeys: selectedKeys, onChange: keys => (selectedKeys = keys) }"
        pageable
        @retry="loadAll"
      >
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
    </GFormSection>
  </section>
</template>
<script setup>
import { ref, onMounted, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, Input, Select } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import GFormModal from '@/components/ui/GFormModal.vue';
import GTable from '@/components/ui/GTable.vue'
import GTableBatchBar from '@/components/ui/GTableBatchBar.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GFormSection from '@/components/ui/GFormSection.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import { listMembers, createMember, setMemberStatus, resetMemberPassword, assignMemberRoles, listRoles } from '@/api/enterprise'

const { t } = useI18n()

const members = ref([])
const roles = ref([])

// 客户端筛选（New API 式筛选条）
const filterDraft = ref({ keyword: '', status: undefined })
const filterApplied = ref({ keyword: '', status: undefined })
const statusOptions = computed(() => [
  { label: t('settings.members.enabled'), value: 1 },
  { label: t('settings.members.disabled'), value: 0 }
])
const filteredMembers = computed(() => {
  const kw = (filterApplied.value.keyword || '').trim().toLowerCase()
  const st = filterApplied.value.status
  return members.value.filter(m => {
    if (kw && !(String(m.username || '').toLowerCase().includes(kw) || String(m.nickname || '').toLowerCase().includes(kw))) return false
    if (st !== undefined && st !== null && st !== '' && m.status !== st) return false
    return true
  })
})
const enabledCount = computed(() => filteredMembers.value.filter(m => m.status === 1).length)
function applyFilters() {
  filterApplied.value = { ...filterDraft.value }
}
function resetFilters() {
  filterDraft.value = { keyword: '', status: undefined }
  filterApplied.value = { keyword: '', status: undefined }
}

// 操作列「更多」下拉：重置密码 / 停用启用（T1b 三项以上动作收 DOM 层级）
function onRowMenu(key, row) {
  if (key === 'resetPwd') return onResetPwd(row)
  if (key === 'disable') return onToggle(row, false)
  if (key === 'enable') return onToggle(row, true)
}
const loading = ref(false)
const error = ref('')
const newMember = ref({ username: '', nickname: '', password: '', roleIds: [] })
const createOpen = ref(false)
const createForm = ref({ username: '', nickname: '', email: '', password: '', roleIds: [] })
// B1.2 修复：原模板绑定了 @click="openCreate" 但函数从未定义，建成员弹窗无法打开
function openCreate() {
  createForm.value = { username: '', nickname: '', email: '', password: '', roleIds: [] }
  createOpen.value = true
}
const createFields = computed(() => [
  { key: 'username', label: t('settings.members.colUsername'), required: true, placeholder: t('settings.members.usernamePh') },
  { key: 'nickname', label: t('settings.members.colNickname'), placeholder: t('settings.members.nicknamePh') },
  { key: 'email', label: t('settings.members.colEmail'), placeholder: t('settings.members.emailPh') },
  { key: 'password', label: t('settings.members.colPassword'), type: 'password', required: true, placeholder: t('settings.members.passwordPh'),
    rules: [{ min: 6, message: t('settings.members.pwdMin') }] },
  { key: 'roleIds', label: t('settings.members.colRoles'), type: 'select', mode: 'multiple', options: roleOptions.value, placeholder: t('settings.members.rolesPh') }
])

const columns = computed(() => [
  { key: 'username', title: t('settings.members.colUsername') },
  { key: 'nickname', title: t('settings.members.colNickname') },
  { key: 'roles', title: t('settings.members.colRoles') },
  { key: 'status', title: t('settings.members.colStatus'), width: '88px' },
  { key: 'actions', title: '', width: '170px', nowrap: true }
])

const roleOptions = computed(() => roles.value.map(r => ({ label: `${r.name} (${r.code})`, value: r.id })))

// ===== V3.0.1 B1.1：批量启停（逐个调既有 enable/disable 端点，部分失败不中断） =====
const tableRef = ref(null)
const selectedKeys = ref([])
const batchActions = computed(() => [
  { key: 'enable', label: t('settings.members.enableBtn') },
  { key: 'disable', label: t('settings.members.disableBtn'), danger: true }
])

/** 逐条循环执行；返回 {ok, fail}，单条 4xx 不中断 */
async function runBatch(ids, fn) {
  let ok = 0
  let fail = 0
  for (const id of ids) {
    try {
      await fn(id)
      ok++
    } catch {
      fail++
    }
  }
  return { ok, fail }
}

async function onBatchAction(key) {
  const ids = [...selectedKeys.value]
  if (!ids.length) return
  const { ok, fail } = await runBatch(ids, id => setMemberStatus(id, key))
  if (fail === 0) message.success(t('settings.members.statusChanged'))
  else message.warning(t('common.batchResult', { ok, fail }))
  selectedKeys.value = []
  tableRef.value?.clearSelection()
  await loadAll()
}

async function loadAll() {
  loading.value = true
  error.value = ''
  try {
    const [m, r] = await Promise.all([listMembers(), listRoles()])
    members.value = m.data || []
    roles.value = r.data || []
  } catch (e) {
    error.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
  }
}

async function onCreate(form) {
  try {
    await createMember({ ...form })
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
      await assignMemberRoles(m.id, selected)
      message.success(t('settings.members.assigned'))
      await loadAll()
    }
  })
}

function onResetPwd(m) {
  let pwd = ''
  Modal.confirm({
    title: t('settings.members.resetPwdTitle') + ` — ${m.username}`,
    icon: null,
    content: h('div', { style: 'margin:12px 0' }, [
      h(Input.Password, { placeholder: t('settings.members.passwordPh'), onChange: e => { pwd = e?.target?.value } })
    ]),
    okText: t('settings.members.resetPwdBtn'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      if (!pwd || pwd.length < 6) { message.warning(t('settings.members.pwdMin')); return Promise.reject() }
      await resetMemberPassword(m.id, pwd)
      message.success(t('settings.members.pwdReset'))
    }
  })
}

async function onToggle(m, enable) {
  try {
    await setMemberStatus(m.id, enable ? 'enable' : 'disable')
    message.success(t('settings.members.statusChanged'))
    await loadAll()
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
}

onMounted(loadAll)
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
