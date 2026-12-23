<template>
  <section class="settings-section" id="section-data">
    <div class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <ellipse cx="12" cy="5" rx="9" ry="3"/>
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.data.title') }}</h2>
        <p class="section-desc">{{ $t('settings.data.desc') }}</p>
      </div>
    </div>

    <div class="settings-panel">
      <div class="data-grid">
        <button class="data-card" @click="clearCurrentSession">
          <div class="data-card-icon" style="background: rgba(var(--accent-rgb), 0.1); color: var(--accent-text)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </div>
          <div class="data-card-text">
            <span class="data-card-label">{{ $t('settings.data.clearCurrent') }}</span>
            <span class="data-card-desc">{{ $t('settings.data.clearCurrentDesc') }}</span>
          </div>
        </button>
        <button class="data-card danger-card" @click="clearAllSessions">
          <div class="data-card-icon" style="background: rgba(var(--danger-rgb), 0.1); color: var(--danger-text)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
            </svg>
          </div>
          <div class="data-card-text">
            <span class="data-card-label">{{ $t('settings.data.deleteAll') }}</span>
            <span class="data-card-desc">{{ $t('settings.data.deleteAllDesc') }}</span>
          </div>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
// P2-b 拆分：数据管理（自 SettingsView 迁出）
import { useI18n } from 'vue-i18n'
import { message, Modal } from 'ant-design-vue'
import { useChatStore } from '@/stores/chat'

const { t } = useI18n()
const chatStore = useChatStore()

function clearCurrentSession() {
  Modal.confirm({
    title: t('settings.data.clearTitle'),
    okText: t('settings.data.okClear'),
    cancelText: t('common.cancel'),
    async onOk() {
      try {
        await chatStore.clearHistory()
        message.success(t('settings.data.cleared'))
      } catch (e) {
        message.error(e.message || t('settings.data.clearFailed'))
      }
    }
  })
}

function clearAllSessions() {
  Modal.confirm({
    title: t('settings.data.deleteAllTitle'),
    okText: t('settings.data.okDeleteAll'),
    okType: 'danger',
    cancelText: t('common.cancel'),
    async onOk() {
      try {
        const sessions = chatStore.sessions || []
        for (const s of sessions) {
          await chatStore.removeSession(s.sessionId || s.id)
        }
        localStorage.removeItem('lc4j_session_id')
        message.success(t('settings.data.allDeleted'))
      } catch (e) {
        message.error(t('settings.data.deleteFailed') + (e.message || t('common.failed')))
      }
    }
  })
}
</script>
