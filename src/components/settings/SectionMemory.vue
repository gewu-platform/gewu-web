<template>
  <section class="settings-section" id="section-memory">
    <div class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.93 4.93l2.83 2.83"/><path d="M16.24 16.24l2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M4.93 19.07l2.83-2.83"/><path d="M16.24 7.76l2.83-2.83"/><circle cx="12" cy="12" r="4"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.memory.title') }}</h2>
        <p class="section-desc">{{ $t('settings.memory.desc') }}</p>
      </div>
    </div>

    <div class="memory-panel">
      <div class="memory-toolbar">
        <GButton variant="secondary" size="lg" @click="loadMemoryEntries">{{ $t('settings.memory.refresh') }}</GButton>
        <span class="memory-hint">{{ $t('settings.memory.hint') }}</span>
      </div>

      <div class="memory-add-card">
        <div class="memory-add-content">
          <label>{{ $t('settings.memory.colContent') }}</label>
          <a-textarea
            v-model:value="newMemory.content"
            :placeholder="$t('settings.memory.contentPh')"
            :rows="2"
            :maxlength="2000"
          />
        </div>
        <div class="memory-add-side">
          <div class="memory-category">
            <label>{{ $t('settings.memory.category') }}</label>
            <a-radio-group v-model:value="newMemory.category">
              <a-radio value="fact">{{ $t('settings.memory.catFact') }}</a-radio>
              <a-radio value="preference">{{ $t('settings.memory.catPreference') }}</a-radio>
              <a-radio value="decision">{{ $t('settings.memory.catDecision') }}</a-radio>
            </a-radio-group>
          </div>
          <GButton variant="secondary" size="lg" class="memory-add-btn" :disabled="memoryAdding" @click="addMemoryEntryRow">
            {{ memoryAdding ? $t('settings.memory.adding') : $t('settings.memory.add') }}
          </GButton>
        </div>
      </div>

      <table v-if="memoryEntries.length" class="plugin-table memory-table">
        <thead>
          <tr>
            <th>{{ $t('settings.memory.colContent') }}</th>
            <th>{{ $t('settings.memory.colCategory') }}</th>
            <th>{{ $t('settings.memory.colSource') }}</th>
            <th>{{ $t('settings.memory.colTime') }}</th>
            <th>{{ $t('settings.memory.colAction') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in memoryEntries" :key="m.id">
            <td class="memory-td-content" :title="m.content">{{ m.content }}</td>
            <td>
              <span class="memory-cat" :class="`cat-${m.category}`">
                {{ $t(`settings.memory.cat_${m.category || 'unknown'}`) }}
              </span>
            </td>
            <td>{{ m.source ? $t(`settings.memory.source_${m.source}`) : '—' }}</td>
            <td class="memory-td-time">{{ formatMemoryTime(m.createTime) }}</td>
            <td class="td-actions">
              <GButton variant="danger" size="sm" @click="removeMemoryEntry(m)">{{ $t('settings.memory.delete') }}</GButton>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else class="plugin-empty">{{ memoryLoading ? $t('settings.memory.loading') : $t('settings.memory.empty') }}</p>
    </div>
  </section>
</template>

<script setup>
// P2-b 拆分：长期记忆管理（自 SettingsView 迁出）
import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { listMemoryEntries, createMemoryEntry, deleteMemoryEntry } from '@/api/memory'

const { t } = useI18n()

const memoryEntries = ref([])
const memoryLoading = ref(false)
const memoryAdding = ref(false)
const newMemory = reactive({ content: '', category: 'fact' })

async function loadMemoryEntries() {
  memoryLoading.value = true
  try {
    const r = await listMemoryEntries()
    const d = r && r.data !== undefined ? r.data : r
    memoryEntries.value = Array.isArray(d) ? d : []
  } catch (e) {
    memoryEntries.value = []
    message.error(t('settings.memory.loadFailed') + (e.message || t('common.failed')))
  } finally {
    memoryLoading.value = false
  }
}

async function addMemoryEntryRow() {
  const content = (newMemory.content || '').trim()
  if (!content) { message.warning(t('settings.memory.contentRequired')); return }
  memoryAdding.value = true
  try {
    await createMemoryEntry({ content, category: newMemory.category || 'fact' })
    newMemory.content = ''
    message.success(t('settings.memory.added'))
    await loadMemoryEntries()
  } catch (e) {
    message.error(t('settings.memory.addFailed') + (e.message || t('common.failed')))
  } finally {
    memoryAdding.value = false
  }
}

function removeMemoryEntry(m) {
  Modal.confirm({
    title: t('settings.memory.deleteTitle'),
    content: t('settings.memory.deleteContent', { content: (m.content || '').slice(0, 60) }),
    okText: t('settings.memory.delete'),
    okType: 'danger',
    cancelText: t('common.cancel'),
    async onOk() {
      try {
        await deleteMemoryEntry(m.id)
        message.success(t('settings.memory.deleted'))
        await loadMemoryEntries()
      } catch (e) {
        message.error(t('settings.memory.deleteFailed') + (e.message || t('common.failed')))
      }
    }
  })
}

/** createTime 为 ISO 字符串或 epoch，均可展示；缺省显示破折号（不造假） */
function formatMemoryTime(v) {
  if (v == null || v === '') return '—'
  const d = new Date(v)
  if (isNaN(d.getTime())) return String(v)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

onMounted(loadMemoryEntries)
</script>
