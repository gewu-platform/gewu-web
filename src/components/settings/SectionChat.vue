<template>
  <section class="settings-section" id="section-chat">
    <div class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
          <line x1="12" y1="22.08" x2="12" y2="12"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.chatSettings.title') }}</h2>
        <p class="section-desc">{{ $t('settings.chatSettings.desc') }}</p>
      </div>
    </div>

    <div class="settings-panel">
      <label class="compact-opt-row">
        <input type="checkbox" v-model="compactConf.autoCompact" @change="saveCompactConf" />
        <div class="compact-opt-text">
          <span class="compact-opt-label">{{ $t('settings.chatSettings.autoCompact') }}</span>
          <span class="compact-opt-desc">{{ $t('settings.chatSettings.autoCompactDesc') }}</span>
        </div>
      </label>
      <div class="compact-opt-row">
        <div class="compact-opt-text">
          <span class="compact-opt-label">{{ $t('settings.chatSettings.threshold') }}</span>
          <span class="compact-opt-desc">{{ $t('settings.chatSettings.thresholdDesc') }}</span>
        </div>
        <input class="compact-opt-input" type="number" v-model.number="compactConf.compactThreshold" min="1000" max="200000" @change="saveCompactConf" />
      </div>
      <div class="compact-opt-row">
        <div class="compact-opt-text">
          <span class="compact-opt-label">{{ $t('settings.chatSettings.keepRecent') }}</span>
          <span class="compact-opt-desc">{{ $t('settings.chatSettings.keepRecentDesc') }}</span>
        </div>
        <input class="compact-opt-input" type="number" v-model.number="compactConf.compactKeepRecent" min="2" max="200" @change="saveCompactConf" />
      </div>
      <div class="compact-manual">
        <button class="compact-manual-btn" :disabled="compacting || !chatStore.sessionId" @click="manualCompact">
          {{ compacting ? $t('settings.chatSettings.compacting') : $t('settings.chatSettings.compactNow') }}
        </button>
        <span class="compact-manual-hint">{{ chatStore.sessionId ? $t('settings.chatSettings.currentSession', { id: currentSessionLabel }) : $t('settings.chatSettings.noActiveSession') }}</span>
        <div v-if="compactResult" class="compact-manual-result">{{ compactResult }}</div>
      </div>
    </div>
  </section>
</template>

<script setup>
// P2-b 拆分：对话设置（上下文压缩，自 SettingsView 迁出）
import { reactive, ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message } from 'ant-design-vue'
import { useChatStore } from '@/stores/chat'
import { getCompactSettings, saveCompactSettings, compactSession as apiCompactSession } from '@/api/chat'

const { t } = useI18n()
const chatStore = useChatStore()

const compactConf = reactive({ autoCompact: true, compactThreshold: 8000, compactKeepRecent: 20 })
const compacting = ref(false)
const compactResult = ref('')
const currentSessionLabel = computed(() => {
  const sid = chatStore.sessionId
  const s = chatStore.sessions.find(x => (x.sessionId || x.id) === sid)
  return s?.remark || s?.title || (sid ? sid.slice(0, 8) : '')
})

async function loadCompactConf() {
  try {
    const r = await getCompactSettings()
    let d = r && (r.data !== undefined ? r.data : r)
    if (d && d.data !== undefined) d = d.data
    if (d) {
      compactConf.autoCompact = !!d.autoCompact
      compactConf.compactThreshold = d.compactThreshold ?? 8000
      compactConf.compactKeepRecent = d.compactKeepRecent ?? 20
    }
  } catch (e) {
    console.warn('[Settings] 压缩配置加载失败（用默认）', e)
  }
}

async function saveCompactConf() {
  try {
    await saveCompactSettings({
      autoCompact: compactConf.autoCompact,
      compactThreshold: Number(compactConf.compactThreshold),
      compactKeepRecent: Number(compactConf.compactKeepRecent)
    })
    message.success(t('settings.chatSettings.saved'))
  } catch (e) {
    message.error(e.response?.data?.message || e.message || t('settings.chatSettings.saveFailed'))
  }
}

async function manualCompact() {
  if (!chatStore.sessionId) {
    message.warning(t('settings.chatSettings.noSession'))
    return
  }
  compacting.value = true
  compactResult.value = ''
  try {
    const r = await apiCompactSession(chatStore.sessionId)
    let d = r && (r.data !== undefined ? r.data : r)
    if (d && d.data !== undefined) d = d.data
    const len = d && d.summary ? d.summary.length : 0
    compactResult.value = t('settings.chatSettings.summaryDone', { n: len, keep: d?.keepRecent ?? '-' })
    message.success(t('settings.chatSettings.compactDone'))
  } catch (e) {
    message.error(e.response?.data?.message || e.message || t('settings.chatSettings.compactFailed'))
    compactResult.value = t('settings.chatSettings.compactFailedRetry')
  } finally {
    compacting.value = false
  }
}

onMounted(loadCompactConf)
</script>
