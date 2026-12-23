<template>
  <section class="settings-section" id="section-plugin">
    <div class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M9 3v18M15 3v18"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.plugin.title') }}</h2>
        <p class="section-desc">{{ $t('settings.plugin.desc') }}</p>
      </div>
    </div>

    <div class="plugin-panel">
      <div class="plugin-toolbar">
        <GButton variant="secondary" size="lg" @click="loadPlugins">{{ $t('settings.plugin.refresh') }}</GButton>
        <span class="plugin-hint">{{ $t('settings.plugin.hint') }}</span>
      </div>

      <div class="plugin-add-card">
        <div class="plugin-field f-code">
          <label>{{ $t('settings.plugin.colCode') }}</label>
          <a-input v-model:value="newPlugin.code" :placeholder="$t('settings.plugin.codePh')" />
        </div>
        <div class="plugin-field f-name">
          <label>{{ $t('settings.plugin.colName') }}</label>
          <a-input v-model:value="newPlugin.name" :placeholder="$t('settings.plugin.namePh')" />
        </div>
        <div class="plugin-field f-endpoint">
          <label>{{ $t('settings.plugin.colEndpoint') }}</label>
          <a-input v-model:value="newPlugin.endpoint" :placeholder="$t('settings.plugin.endpointPh')" />
        </div>
        <div class="plugin-field f-allow">
          <label>{{ $t('settings.plugin.colAllow') }}</label>
          <a-input v-model:value="newPlugin.toolAllow" :placeholder="$t('settings.plugin.allowPh')" />
        </div>
        <div class="plugin-field action">
          <GButton variant="primary" size="sm" @click="addPluginRow">{{ $t('settings.plugin.add') }}</GButton>
        </div>
      </div>

      <table v-if="plugins.length" class="plugin-table">
        <thead>
          <tr>
            <th>{{ $t('settings.plugin.colCode') }}</th>
            <th>{{ $t('settings.plugin.colName') }}</th>
            <th>{{ $t('settings.plugin.colDesc') }}</th>
            <th>{{ $t('settings.plugin.colEndpoint') }}</th>
            <th>{{ $t('settings.plugin.colAllow') }}</th>
            <th>{{ $t('settings.plugin.colStatus') }}</th>
            <th>{{ $t('settings.plugin.colAction') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in plugins" :key="p.id">
            <td class="td-code">{{ p.code }}</td>
            <td>{{ p.name }}</td>
            <td class="td-desc">{{ p.description || '—' }}</td>
            <td class="td-endpoint">
              <span v-if="p.builtin" class="ep-placeholder" :title="$t('settings.plugin.placeholderTip')">{{ $t('settings.plugin.placeholder') }}</span>
              {{ p.endpoint }}
            </td>
            <td class="td-allow">{{ p.toolAllow || $t('settings.plugin.allowAll') }}</td>
            <td>
              <span class="plugin-status" :class="p.installed ? (p.health && p.health.status === 'connected' ? 'on' : 'warn') : 'off'">
                {{ p.installed ? (p.health && p.health.status === 'connected' ? $t('settings.plugin.bridged') : $t('settings.plugin.unreachable')) : $t('settings.plugin.notInstalled') }}
              </span>
            </td>
            <td class="td-actions">
              <GButton variant="primary" size="sm" v-if="!p.installed" @click="installPluginRow(p)">{{ $t('settings.plugin.install') }}</GButton>
              <GButton variant="secondary" size="sm" v-else @click="uninstallPluginRow(p)">{{ $t('settings.plugin.uninstall') }}</GButton>
              <GButton variant="secondary" size="sm" v-if="p.installed && (!p.health || p.health.status !== 'connected')" @click="reconnectPluginRow(p)">{{ $t('settings.plugin.reconnect') }}</GButton>
              <GButton variant="danger" size="sm" v-if="!p.builtin" @click="deletePluginRow(p)">{{ $t('settings.plugin.delete') }}</GButton>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-else class="plugin-empty">{{ $t('settings.plugin.empty') }}</p>
    </div>
  </section>
</template>

<script setup>
// P2-b 拆分：插件仓库（自 SettingsView 迁出）
import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { listPlugins, createPlugin, installPlugin, uninstallPlugin, deletePlugin, reconnectPlugin } from '@/api/settings'

const { t } = useI18n()

const plugins = ref([])
const newPlugin = reactive({ code: '', name: '', endpoint: '', toolAllow: '' })

async function addPluginRow() {
  if (!newPlugin.code || !newPlugin.endpoint) { message.warning(t('settings.plugin.codeRequired')); return }
  try {
    const res = await createPlugin({
      code: newPlugin.code,
      name: newPlugin.name || newPlugin.code,
      transport: 'http_sse',
      endpoint: newPlugin.endpoint,
      toolAllow: newPlugin.toolAllow || null
    })
    if (res.code === 200) { message.success(t('settings.plugin.added', { code: newPlugin.code })); newPlugin.code = ''; newPlugin.name = ''; newPlugin.endpoint = ''; newPlugin.toolAllow = ''; await loadPlugins() }
    else message.error(res.message || t('settings.plugin.addFailed'))
  } catch (e) { message.error(t('settings.plugin.exception') + e.message) }
}

async function loadPlugins() {
  try {
    const res = await listPlugins()
    const data = res?.data !== undefined ? res.data : res
    plugins.value = Array.isArray(data) ? data : []
  } catch (e) { console.error('[Gewu] 插件清单加载失败:', e) }
}

async function installPluginRow(p) {
  try {
    const res = await installPlugin(p.id)
    if (res.code === 200) {
      const d = res.data || {}
      if (d.connected === false) message.warning(t('settings.plugin.installedNoConnect', { code: p.code }), 5)
      else message.success(t('settings.plugin.installedMsg', { code: p.code }))
      await loadPlugins()
    }
    else message.error(res.message || t('settings.plugin.installFailed'))
  } catch (e) { message.error(t('common.exception') + e.message) }
}

async function uninstallPluginRow(p) {
  try {
    const res = await uninstallPlugin(p.id)
    if (res.code === 200) { message.success(t('settings.plugin.uninstalledMsg', { code: p.code })); await loadPlugins() }
    else message.error(res.message || t('settings.plugin.uninstallFailed'))
  } catch (e) { message.error(t('common.exception') + e.message) }
}

async function deletePluginRow(p) {
  if (!window.confirm(t('settings.plugin.deleteConfirm', { code: p.code }))) return
  try {
    const res = await deletePlugin(p.id)
    if (res.code === 200) { message.success(t('settings.provider.deleted')); await loadPlugins() }
    else message.error(res.message || t('settings.plugin.deleteFailed'))
  } catch (e) { message.error(t('common.exception') + e.message) }
}

async function reconnectPluginRow(p) {
  try {
    const res = await reconnectPlugin(p.id)
    const d = res?.data !== undefined ? res.data : res
    if (d.ok) message.success(t('settings.plugin.reconnected', { code: d.code }))
    else message.error(d.message || t('settings.plugin.reconnectFailed'))
    await loadPlugins()
  } catch (e) { message.error(t('common.exception') + e.message) }
}

onMounted(loadPlugins)
</script>
