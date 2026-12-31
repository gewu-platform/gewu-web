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
      <GFilterBar>
        <template #actions>
          <GButton variant="primary" size="md" @click="openCreate">{{ $t('settings.members.createBtn') }}</GButton>
          <GButton variant="secondary" size="md" @click="loadAll">{{ $t('settings.members.refresh') }}</GButton>
        </template>
      </GFilterBar>

      <GFormModal
        v-model:open="createOpen"
        v-model:value="createForm"
        :title="$t('settings.members.createBtn')"
        :fields="createFields"
        :ok-text="$t('settings.members.createBtn')"
        @ok="onCreate"
      />

      <GTable :columns="columns" :rows="members" row-key="id" :loading="loading" :error="error" @retry="loadAll">
        <template #cell-roles="{ row }">
          <GStatusTag v-for="r in row.roles" :key="r" tone="info" :text="r" style="margin-right: 4px" />
        </template>
        <template #cell-status="{ row }">
          <GStatusTag :tone="row.status === 1 ? 'success' : 'danger'"
                      :text="row.status === 1 ? $t('settings.members.enabled') : $t('settings.members.disabled')" />
        </template>
        <template #cell-actions="{ row }">
          <GButton variant="ghost" size="sm" @click="onAssign(row)">{{ $t('settings.members.assignBtn') }}</GButton>
          <GButton variant="ghost" size="sm" @click="onResetPwd(row)">{{ $t('settings.members.resetPwdBtn') }}</GButton>
          <GButton v-if="row.status === 1" variant="ghost" size="sm" @click="onToggle(row, false)">{{ $t('settings.members.disableBtn') }}</GButton>
          <GButton v-else variant="ghost" size="sm" @click="onToggle(row, true)">{{ $t('settings.members.enableBtn') }}</GButton>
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
import GTable from '@/components/ui/GTable.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GFormSection from '@/components/ui/GFormSection.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import { listMembers, createMember, setMemberStatus, resetMemberPassword, assignMemberRoles, listRoles } from '@/api/enterprise'

const { t } = useI18n()

const members = ref([])
const roles = ref([])
const loading = ref(false)
const error = ref('')
const newMember = ref({ username: '', nickname: '', password: '', roleIds: [] })
const createOpen = ref(false)
const createForm = ref({ username: '', nickname: '', email: '', password: '', roleIds: [] })
const createFields = computed(() => [
  { key: 'username', label: t('settings.members.colUsername'), required: true, placeholder: t('settings.members.usernamePh') },
  { key: 'nickname', label: t('settings.members.colNickname'), placeholder: t('settings.members.nicknamePh') },
  { key: 'email', label: '邮箱', placeholder: 'name@company.com（可选）' },
  { key: 'password', label: t('settings.members.passwordPh'), type: 'password', required: true, placeholder: t('settings.members.passwordPh') },
  { key: 'roleIds', label: t('settings.members.colRoles'), type: 'select', mode: 'multiple', options: roleOptions.value, placeholder: t('settings.members.rolesPh') }
])

const columns = computed(() => [
  { key: 'username', title: t('settings.members.colUsername') },
  { key: 'nickname', title: t('settings.members.colNickname') },
  { key: 'roles', title: t('settings.members.colRoles') },
  { key: 'status', title: t('settings.members.colStatus'), width: '88px' },
  { key: 'actions', title: '', width: '300px', nowrap: true }
])

const roleOptions = computed(() => roles.value.map(r => ({ label: `${r.name} (${r.code})`, value: r.id })))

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
