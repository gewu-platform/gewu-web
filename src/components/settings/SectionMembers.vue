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

    <div class="memory-panel">
      <div class="memory-toolbar">
        <a-input v-model:value="newMember.username" :placeholder="$t('settings.members.usernamePh')" style="width: 160px" />
        <a-input v-model:value="newMember.nickname" :placeholder="$t('settings.members.nicknamePh')" style="width: 140px" />
        <a-input-password v-model:value="newMember.password" :placeholder="$t('settings.members.passwordPh')" style="width: 160px" />
        <a-select v-model:value="newMember.roleIds" mode="multiple" :placeholder="$t('settings.members.rolesPh')" style="min-width: 180px" :options="roleOptions" />
        <GButton variant="primary" size="md" :disabled="!newMember.username || !newMember.password" @click="onCreate">
          {{ $t('settings.members.createBtn') }}
        </GButton>
        <GButton variant="primary" size="md" @click="loadAll">{{ $t('settings.members.refresh') }}</GButton>
      </div>

      <table v-if="members.length" class="memory-table">
        <thead>
          <tr>
            <th>{{ $t('settings.members.colUsername') }}</th>
            <th>{{ $t('settings.members.colNickname') }}</th>
            <th>{{ $t('settings.members.colRoles') }}</th>
            <th>{{ $t('settings.members.colStatus') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in members" :key="m.id">
            <td>{{ m.username }}</td>
            <td>{{ m.nickname || '-' }}</td>
            <td><span v-for="r in m.roles" :key="r" class="memory-cat cat-fact" style="margin-right:4px">{{ r }}</span></td>
            <td><span class="memory-cat" :class="m.status === 1 ? 'cat-fact' : 'cat-risk'">{{ m.status === 1 ? $t('settings.members.enabled') : $t('settings.members.disabled') }}</span></td>
            <td>
              <GButton variant="ghost" size="sm" @click="onAssign(m)">{{ $t('settings.members.assignBtn') }}</GButton>
              <GButton variant="ghost" size="sm" @click="onResetPwd(m)">{{ $t('settings.members.resetPwdBtn') }}</GButton>
              <GButton v-if="m.status === 1" variant="ghost" size="sm" @click="onToggle(m, false)">{{ $t('settings.members.disableBtn') }}</GButton>
              <GButton v-else variant="ghost" size="sm" @click="onToggle(m, true)">{{ $t('settings.members.enableBtn') }}</GButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, computed, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, Input, Select } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { listMembers, createMember, setMemberStatus, resetMemberPassword, assignMemberRoles, listRoles } from '@/api/enterprise'

const { t } = useI18n()

const members = ref([])
const roles = ref([])
const newMember = ref({ username: '', nickname: '', password: '', roleIds: [] })

const roleOptions = computed(() => roles.value.map(r => ({ label: `${r.name} (${r.code})`, value: r.id })))

async function loadAll() {
  try {
    const [m, r] = await Promise.all([listMembers(), listRoles()])
    members.value = m.data || []
    roles.value = r.data || []
  } catch (e) {
    message.error(t('settings.members.loadFailed') + (e.response?.data?.message || e.message))
  }
}

async function onCreate() {
  try {
    await createMember({ ...newMember.value })
    message.success(t('settings.members.created'))
    newMember.value = { username: '', nickname: '', password: '', roleIds: [] }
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
