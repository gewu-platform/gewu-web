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

    <GFormSection>
      <GFilterBar>
        <template #actions>
          <GButton variant="primary" size="md" @click="roleOpen = true">{{ $t('settings.roles.createBtn') }}</GButton>
          <GButton variant="secondary" size="md" @click="loadAll">{{ $t('settings.roles.refresh') }}</GButton>
        </template>
      </GFilterBar>

      <GTable :columns="columns" :rows="roles" row-key="id" :loading="loading" :error="error" pageable @retry="loadAll">
        <template #cell-code="{ row }"><GStatusTag tone="info" :text="row.code" /></template>
        <template #cell-type="{ row }">
          <GStatusTag :tone="row.builtin ? 'warning' : 'success'"
                      :text="row.builtin ? $t('settings.roles.builtin') : $t('settings.roles.custom')" />
        </template>
        <template #cell-perms="{ row }">
          <span :title="(row.permissions || []).join(', ')">{{ (row.permissions || []).length }}</span>
        </template>
        <template #cell-actions="{ row }">
          <template v-if="!row.builtin">
            <GButton variant="ghost" size="sm" @click="onEdit(row)">{{ $t('settings.roles.editBtn') }}</GButton>
            <GButton variant="ghost" size="sm" @click="onDelete(row)">{{ $t('settings.roles.deleteBtn') }}</GButton>
          </template>
          <!-- V3.0.0：超管可配置内置角色的菜单权限点（删除仍仅限自定义角色） -->
          <GButton v-else-if="platformAdmin" variant="ghost" size="sm" @click="onEdit(row)">{{ $t('settings.roles.editBtn') }}</GButton>
        </template>
      </GTable>
    </GFormSection>

    <GFormModal
      v-model:open="roleOpen"
      v-model:value="roleForm"
      :title="$t('settings.roles.createBtn')"
      :fields="roleFields"
      :ok-text="$t('settings.roles.createBtn')"
      @ok="onCreate"
    />
  </section>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal, Checkbox } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import GFormModal from '@/components/ui/GFormModal.vue';
import GTable from '@/components/ui/GTable.vue'
import GFilterBar from '@/components/ui/GFilterBar.vue'
import GFormSection from '@/components/ui/GFormSection.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import { listRoles, listPermissionPoints, createRole, updateRole, deleteRole } from '@/api/enterprise'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const authStore = useAuthStore()
const platformAdmin = computed(() => authStore.hasPermission('settings:manage'))

const roles = ref([])
const permPoints = ref([])
const loading = ref(false)
const error = ref('')
const roleOpen = ref(false)
const roleForm = ref({ code: '', name: '', description: '' })
const roleFields = computed(() => [
  { key: 'code', label: t('settings.roles.codePh'), required: true, placeholder: t('settings.roles.codePh') },
  { key: 'name', label: t('settings.roles.colName'), required: true, placeholder: t('settings.roles.namePh') },
  { key: 'description', label: t('settings.roles.colName') + '说明', type: 'textarea' }
])

const columns = computed(() => [
  { key: 'code', title: 'code', width: '170px' },
  { key: 'name', title: t('settings.roles.colName') },
  { key: 'type', title: t('settings.roles.colType'), width: '92px' },
  { key: 'perms', title: t('settings.roles.colPerms'), width: '96px' },
  { key: 'actions', title: '', width: '150px' }
])

async function loadAll() {
  loading.value = true
  error.value = ''
  try {
    const [r, p] = await Promise.all([listRoles(), listPermissionPoints()])
    roles.value = r.data || []
    permPoints.value = p.data || []
  } catch (e) {
    error.value = e.response?.data?.message || e.message
  } finally {
    loading.value = false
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

function onCreate(form) {
  let selected = []
  Modal.confirm({
    title: t('settings.roles.permTitle') + ` — ${form.code}`,
    icon: null,
    content: permCheckList(selected),
    okText: t('settings.roles.saveBtn'),
    cancelText: t('common.cancel'),
    onOk: async () => {
      await createRole({ code: form.code, name: form.name, description: form.description, permissionIds: selected })
      message.success(t('settings.roles.created'))
      roleOpen.value = false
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
