<template>
  <div class="settings-view">
    <div class="settings-shell">
      <!-- 左侧导航 -->
      <aside class="settings-nav">
        <div class="settings-nav-header">
          <div class="settings-nav-icon-wrap">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </div>
          <div class="settings-nav-title-group">
            <span class="settings-nav-title">{{ $t('settings.title') }}</span>
            <span class="settings-nav-subtitle">{{ $t('settings.subtitle') }}</span>
          </div>
        </div>

        <nav class="settings-nav-list">
          <button
            v-for="cat in categories"
            :key="cat.id"
            class="settings-nav-item"
            :class="{ active: activeCategory === cat.id }"
            @click="scrollToSection(cat.id)"
          >
            <div class="settings-nav-item-icon" :style="`background: ${cat.color}15; color: ${cat.color}`">
              <svg v-if="cat.id === 'section-account'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <svg v-if="cat.id === 'section-model'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="4" y="4" width="16" height="16" rx="2"/>
                <rect x="9" y="9" width="6" height="6"/>
                <line x1="9" y1="1" x2="9" y2="4"/>
                <line x1="15" y1="1" x2="15" y2="4"/>
                <line x1="9" y1="20" x2="9" y2="23"/>
                <line x1="15" y1="20" x2="15" y2="23"/>
                <line x1="20" y1="9" x2="23" y2="9"/>
                <line x1="20" y1="14" x2="23" y2="14"/>
                <line x1="1" y1="9" x2="4" y2="9"/>
                <line x1="1" y1="14" x2="4" y2="14"/>
              </svg>
              <svg v-if="cat.id === 'section-skill'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
              <svg v-if="cat.id === 'section-plugin'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <path d="M9 3v18M15 3v18"/>
              </svg>
              <svg v-if="cat.id === 'section-data'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <ellipse cx="12" cy="5" rx="9" ry="3"/>
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
              </svg>
              <svg v-if="cat.id === 'section-chat'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <svg v-if="cat.id === 'section-memory'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.93 4.93l2.83 2.83"/><path d="M16.24 16.24l2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M4.93 19.07l2.83-2.83"/><path d="M16.24 7.76l2.83-2.83"/><circle cx="12" cy="12" r="4"/>
              </svg>
              <!-- 走查修复⑥：审计导航项此前无图标分支（C2.3 遗漏），补 clipboard-list -->
              <svg v-if="cat.id === 'section-audit'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                <rect x="8" y="2" width="8" height="4" rx="1"/>
                <path d="M9 12h6"/><path d="M9 16h6"/>
              </svg>
              <!-- V3.0.0 企业化：租户/计费（briefcase）与授权（lock） -->
              <svg v-if="cat.id === 'section-enterprise'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="7" width="18" height="13" rx="2"/>
                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                <line x1="3" y1="13" x2="21" y2="13"/>
              </svg>
              <svg v-if="cat.id === 'section-grant'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <span class="settings-nav-item-label">{{ cat.label }}</span>
            <svg class="settings-nav-item-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
              <polyline points="6 4 10 8 6 12"/>
            </svg>
          </button>
        </nav>
      </aside>

      <!-- 右侧内容区：P2-b 拆分——各分区独立组件（按导航条件渲染） -->
      <div class="settings-content">
        <div class="settings-scroll" ref="contentRef">
          <div class="settings-content-inner">
            <SectionAccount v-if="activeCategory === 'section-account'" />
            <SectionModel v-else-if="activeCategory === 'section-model'" />
            <SectionChat v-else-if="activeCategory === 'section-chat'" />
            <SectionData v-else-if="activeCategory === 'section-data'" />
            <SectionPlugin v-else-if="activeCategory === 'section-plugin'" />
            <SectionSkill v-else-if="activeCategory === 'section-skill'" />
            <SectionMemory v-else-if="activeCategory === 'section-memory'" />
            <SectionAudit v-else-if="activeCategory === 'section-audit'" />
            <SectionEnterprise v-else-if="isAdminManaged && activeCategory === 'section-enterprise'" />
            <SectionGrant v-else-if="isAdminManaged && activeCategory === 'section-grant'" />
          </div>
        </div>

        <!-- 固定底部操作栏 -->
        <div class="action-bar-fixed">
          <GButton variant="secondary" size="lg" @click="resetSettings">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="1 4 1 10 7 10"/>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
            </svg>
            {{ $t('settings.restore.btn') }}
          </GButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// P2-b 拆分：本文件只保留设置外壳（导航/分区切换/恢复默认），
// 各分区逻辑与模板迁至 src/components/settings/Section*.vue（分区样式经全局 settings 样式表复用）
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { MODULE_COLORS } from '@/design/palette'
import { message, Modal } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import SectionAccount from '@/components/settings/SectionAccount.vue'
import SectionModel from '@/components/settings/SectionModel.vue'
import SectionChat from '@/components/settings/SectionChat.vue'
import SectionData from '@/components/settings/SectionData.vue'
import SectionPlugin from '@/components/settings/SectionPlugin.vue'
import SectionSkill from '@/components/settings/SectionSkill.vue'
import SectionMemory from '@/components/settings/SectionMemory.vue'
import SectionAudit from '@/components/settings/SectionAudit.vue'
import SectionEnterprise from '@/components/settings/SectionEnterprise.vue'
import SectionGrant from '@/components/settings/SectionGrant.vue'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const authStore = useAuthStore()
const isAdminManaged = computed(() => authStore.hasPermission('settings:manage'))

const contentRef = ref(null)
const activeCategory = ref('section-account')

const categories = computed(() => [
  { id: 'section-account', label: t('settings.tabs.account'), color: MODULE_COLORS.settingAccount },
  { id: 'section-model', label: t('settings.tabs.model'), color: MODULE_COLORS.settingModel },
  { id: 'section-chat', label: t('settings.tabs.chat'), color: MODULE_COLORS.settingChat },
  { id: 'section-data', label: t('settings.tabs.data'), color: MODULE_COLORS.settingData },
  { id: 'section-plugin', label: t('settings.tabs.plugin'), color: MODULE_COLORS.settingPlugin },
  { id: 'section-skill', label: t('settings.tabs.skill'), color: MODULE_COLORS.settingSkill },
  { id: 'section-memory', label: t('settings.tabs.memory'), color: MODULE_COLORS.settingMemory },
  { id: 'section-audit', label: t('settings.tabs.audit'), color: MODULE_COLORS.settingAudit },
  // V3.0.0 企业化分区：仅 settings:manage 可见（enterprise 分支）
  ...(isAdminManaged.value ? [
    { id: 'section-enterprise', label: t('settings.tabs.enterprise'), color: MODULE_COLORS.settingEnterprise },
    { id: 'section-grant', label: t('settings.tabs.grant'), color: MODULE_COLORS.settingGrant }
  ] : [])
])

// 走查修复⑤：各模块配置页独立——左侧导航切换单一分区，不再右侧长滚动
function scrollToSection(id) {
  activeCategory.value = id
  contentRef.value?.scrollTo({ top: 0 })
}

// 恢复默认：清除本地凭据并整页刷新（后端配置不回滚）
function resetSettings() {
  Modal.confirm({
    title: t('settings.restore.title'),
    content: t('settings.restore.content'),
    okText: t('chat.msgs.ok'),
    cancelText: t('common.cancel'),
    async onOk() {
      localStorage.removeItem('auth-token')
      localStorage.removeItem('auth-refresh-token')
      localStorage.removeItem('user')
      localStorage.removeItem('lc4j_session_id')
      window.location.reload()
    }
  })
}

void message
</script>

<!-- P2-b：分区/外壳样式抽为共享样式表（全局引入，供 8 个分区子组件复用） -->
<style src="./settings/settings.css"></style>
