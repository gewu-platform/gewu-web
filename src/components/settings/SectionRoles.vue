<template>
  <section class="settings-section" id="section-roles">
    <div class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.roles.title') }}</h2>
        <p class="section-desc">{{ $t('settings.roles.desc') }}</p>
      </div>
    </div>

    <div class="memory-panel">
      <div class="memory-toolbar">
        <a-input v-model:value="newRole.code" :placeholder="$t('settings.roles.codePh')" style="width: 160px" />
        <a-input v-model:value="newRole.name" :placeholder="$t('settings.roles.namePh')" style="width: 160px" />
        <GButton variant="primary" size="md" :disabled="!newRole.code || !newRole.name" @click="onCreate">
          {{ $t('settings.roles.createBtn') }}
        </GButton>
        <GButton variant="primary" size="md" @click="loadAll">{{ $t('settings.roles.refresh') }}</GButton>
      </div>

      <table v-if="roles.length" class="memory-table">
        <thead>
          <tr>
            <th>code</th>
            <th>{{ $t('settings.roles.colName') }}</th>
            <th>{{ $t('settings.roles.colType') }}</th>
            <th>{{ $t('settings.roles.colPerms') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in roles" :key="r.id">
            <td><span class="memory-cat cat-fact">{{ r.code }}</span></td>
            <td>{{ r.name }}</td>
            <td><span class="memory-cat" :class="r.builtin ? 'cat-tip' : 'cat-fact'">{{ r.builtin ? $t('settings.roles.builtin') : $t('settings.roles.custom') }}</span></td>
            <td>{{ (r.permissions || []).length }}</td>
            <td>
              <GButton v-if="!r.builtin" variant="ghost" size="sm" @click="onEdit(r)">{{ $t('settings.roles.editBtn') }}</GButton>
              <GButton v-if="!r.builtin" variant="ghost" size="sm" @click="onDelete(r)">{{ $t('settings.roles.deleteBtn') }}</GButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, Checkbox } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { listRoles, listPermissionPoints, createRole, updateRole, deleteRole } from '@/api/enterprise'

const { t } = useI18n()

const roles = ref([])
const permPoints = ref([])
const newRole = ref({ code: '', name: '' })

async function loadAll() {
  try {
    const [r, p] = await Promise.all([listRoles(), listPermissionPoints()])
    roles.value = r.data || []
    permPoints.value = p.data || []
  } catch (e) {
    message.error(t('settings.roles.loadFailed') + (e.response?.data?.message || e.message))
  }
}

function permCheckList(selected) {
  return h('div', { style: 'max-height:320px;overflow:auto;margin:12px 0' },
    permPoints.value.map(p =>
      h('div', { key: p.id, style: 'margin:4px 0' }, [
        h(Checkbox, {
          checked: selected.includes(p.id),
          onChange: e => {
            if (e.target.checked) selected.push(p.id)
            else {
              const i = selected.indexOf(p.id)
              if (i >= 0) selected.splice(i, 1)
            }
          }
        }, () => `${p.code} · ${p.name}`)
      ])
    )
  )
}

async function onCreate() {
  let selected = []
  Modal.confirm({
    title: t('settings.roles.permTitle') + ` — ${newRole.value.code}`,
    icon: null,
    content: permCheckList(selected),
    okText: t('settings.roles.createBtn'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      await createRole({ code: newRole.value.code, name: newRole.value.name, permissionIds: selected })
      message.success(t('settings.roles.created'))
      newRole.value = { code: '', name: '' }
      await loadAll()
    }
  })
}

function onEdit(r) {
  const selected = (r.permissions || [])
    .map(code => (permPoints.value.find(p => p.code === code) || {}).id)
    .filter(Boolean)
  Modal.confirm({
    title: t('settings.roles.permTitle') + ` — ${r.code}`,
    icon: null,
    content: permCheckList(selected),
    okText: t('settings.roles.saveBtn'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      await updateRole(r.id, { name: r.name, description: r.description, permissionIds: selected })
      message.success(t('settings.roles.saved'))
      await loadAll()
    }
  })
}

function onDelete(r) {
  Modal.confirm({
    title: t('settings.roles.deleteTitle') + ` — ${r.code}`,
    icon: null,
    content: t('settings.roles.deleteHint'),
    okText: t('settings.roles.deleteBtn'),
    okType: 'danger',
    cancelText: t('common.cancel'),
    onOk: async () => {
      await deleteRole(r.id)
      message.success(t('settings.roles.deleted'))
      await loadAll()
    }
  })
}

onMounted(loadAll)
</script>
