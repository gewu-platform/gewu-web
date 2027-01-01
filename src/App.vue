<template>
  <a-config-provider :locale="antdLocale" :theme="antdThemeConfig">
  <div class="app-root">
    <!-- 顶部导航栏 -->
    <header class="header">
      <div class="header-inner">
        <div class="header-left">
          <router-link to="/" class="logo-link">
            <!-- 品牌标：观察熊猫（格物致知 · 竹芽生长） -->
            <span class="brand-mark" aria-hidden="true">
              <svg aria-hidden="true" viewBox="0 0 256 256" fill="none">
                <circle cx="64" cy="64" r="30" fill="var(--nav)"/>
                <circle cx="192" cy="64" r="30" fill="var(--nav)"/>
                <path fill="var(--nav)" fill-rule="evenodd" d="M40 146a88 88 0 1 0 176 0a88 88 0 1 0 -176 0 M56 146a72 72 0 1 0 144 0a72 72 0 1 0 -144 0"/>
                <path fill="var(--logo-ear)" d="M120 52 C 108 48, 94 40, 84 24 C 100 30, 114 40, 120 52 Z"/>
                <path fill="var(--logo-ear)" d="M136 52 C 148 48, 162 40, 172 24 C 156 30, 142 40, 136 52 Z"/>
                <path fill="var(--nav)" fill-rule="evenodd" d="M78 117a17 17 0 0 1 17-17h6a17 17 0 0 1 17 17v28a17 17 0 0 1-17 17h-6a17 17 0 0 1-17-17z M89.5 130a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0"/>
                <path fill="var(--nav)" fill-rule="evenodd" d="M138 117a17 17 0 0 1 17-17h6a17 17 0 0 1 17 17v28a17 17 0 0 1-17 17h-6a17 17 0 0 1-17-17z M149.5 130a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0"/>
                <ellipse cx="128" cy="177" rx="10" ry="8" fill="var(--nav)"/>
              </svg>
            </span>
            <!-- 品牌名称 -->
            <div class="brand-name">
              <span class="brand-primary">Gewu</span>
            </div>
          </router-link>
        </div>

        <div class="header-center">
          <nav class="nav-tabs">
            <router-link to="/" class="nav-tab" active-class="active">
              <svg aria-hidden="true" class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              {{ $t('nav.chat') }}
            </router-link>
            <router-link v-if="authStore.hasModule('knowledge')" to="/knowledge" class="nav-tab" active-class="active">
              <svg aria-hidden="true" class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
              {{ $t('nav.knowledge') }}
            </router-link>
            <router-link v-if="authStore.hasModule('prompt')" to="/prompt" class="nav-tab" active-class="active">
              <DocIcon class="nav-icon" variant="lines" />
              {{ $t('nav.prompt') }}
            </router-link>
            <router-link v-if="authStore.hasModule('monitor')" to="/monitor" class="nav-tab" active-class="active">
              <svg aria-hidden="true" class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                <line x1="8" y1="21" x2="16" y2="21"/>
                <line x1="12" y1="17" x2="12" y2="21"/>
              </svg>
              {{ $t('nav.monitor') }}
            </router-link>
            <router-link v-if="canConsole" to="/admin" class="nav-tab" active-class="active">
              <svg aria-hidden="true" class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="3" y="14" width="7" height="7" rx="1"/>
                <rect x="14" y="14" width="7" height="7" rx="1"/>
              </svg>
              {{ $t('nav.console') }}
            </router-link>
            <router-link to="/settings" class="nav-tab" active-class="active">
              <svg aria-hidden="true" class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              {{ $t('nav.settings') }}
            </router-link>
          </nav>
        </div>

        <div class="header-right">
          <div class="status-pill" :class="{ online: backendHealth }">
            <span class="pill-dot"></span>
            <span>{{ backendHealth ? $t('header.online') : $t('header.offline') }}</span>
          </div>

          <!-- V2.6.0 i18n：语言切换器 -->
          <div class="locale-switch">
            <button
              class="locale-btn"
              :class="{ active: currentLocale === 'zh-CN' }"
              @click="switchLocale('zh-CN')"
            >中</button>
            <span class="locale-sep">/</span>
            <button
              class="locale-btn"
              :class="{ active: currentLocale === 'en-US' }"
              @click="switchLocale('en-US')"
            >EN</button>
          </div>

          <!-- P18 暗色模式：主题切换（浅色/深色/跟随系统 循环） -->
          <button class="theme-btn" :title="$t('header.theme.' + theme)" @click="cycleTheme" aria-label="theme">
            <svg aria-hidden="true" v-if="theme === 'light'" class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
            <svg aria-hidden="true" v-else-if="theme === 'dark'" class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            <svg aria-hidden="true" v-else class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          </button>

          <!-- 用户信息 -->
          <div v-if="authStore.isLoggedIn" class="user-area">
            <div class="user-profile-dropdown">
              <button
                class="user-trigger"
                aria-haspopup="menu"
                :aria-expanded="showDropdown"
                :aria-label="$t('header.userMenu')"
                @click="toggleDropdown"
              >
                <div class="user-avatar">
                  {{ (authStore.currentUser?.nickname || authStore.currentUser?.username || 'U').charAt(0).toUpperCase() }}
                </div>
              </button>

              <div v-show="showDropdown" class="dropdown-menu" ref="dropdownRef" role="menu">
                <div class="dropdown-header">
                  <div class="user-avatar-large">
                    {{ (authStore.currentUser?.nickname || authStore.currentUser?.username || 'U').charAt(0).toUpperCase() }}
                  </div>
                  <div class="user-info">
                    <div class="user-name">{{ authStore.currentUser?.nickname || authStore.currentUser?.username }}</div>
                    <div class="user-email">{{ authStore.currentUser?.email }}</div>
                  </div>
                </div>

                <div class="dropdown-divider"></div>

                <a href="#" class="dropdown-item" role="menuitem" @click.prevent="goToProfile">
                  <svg aria-hidden="true" class="dropdown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  <span>{{ $t('nav.profile') }}</span>
                </a>

                <a href="#" class="dropdown-item" role="menuitem" @click.prevent="goToSettings">
                  <svg aria-hidden="true" class="dropdown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1m6 6l-3 3m3-3l3 3m-3-3l-3-3m3 3l3-3"/>
                  </svg>
                  <span>{{ $t('nav.settings') }}</span>
                </a>

                <div class="dropdown-divider"></div>

                <a href="#" class="dropdown-item logout-item" role="menuitem" @click.prevent="authStore.logout">
                  <svg aria-hidden="true" class="dropdown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="10 17 15 12 10 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  <span>{{ $t('header.logout') }}</span>
                </a>
              </div>
            </div>
          </div>

          <!-- 未登录时显示登录按钮 -->
          <button v-else type="button" @click="authStore.showLogin" class="login-btn">
            <svg aria-hidden="true" class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
              <polyline points="10 17 15 12 10 7"/>
              <line x1="15" y1="12" x2="3" y2="12"/>
            </svg>
            <span>{{ $t('header.signIn') }}</span>
          </button>
        </div>
      </div>
    </header>

    <!-- 主体内容区 -->
    <main class="main-container">
      <router-view />
    </main>

    <!-- 认证弹窗 -->
    <AuthModal
      v-model="authStore.showModal"
      :initial-view="authStore.authMode"
      @login="handleLogin"
      @register="handleRegister"
    />

    <!-- V3.0.1 B2.2：全局 ⌘K 命令面板（导航/跳转级，只读不落库） -->
    <CommandPalette ref="commandPaletteRef" />
  </div>
  </a-config-provider>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { healthCheck } from '@/api/chat'
import { useI18n } from 'vue-i18n'
import DocIcon from '@/components/icons/DocIcon.vue'
import { setLocale, currentLocale as getLocale } from '@/i18n'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import enUS from 'ant-design-vue/es/locale/en_US'
import { computed } from 'vue'
import CommandPalette from '@/components/CommandPalette.vue'
import AuthModal from '@/components/AuthModal.vue'
import { message, theme as antdTheme } from 'ant-design-vue'
import { useTheme } from '@/composables/useTheme'
import { ADMIN_MODULES, isEntryVisible } from '@/design/modules'

const authStore = useAuthStore()
// Phase 1：管理控制台入口——任一控制台模块可见即显示（权限点 × 模块开通）
const { refreshProfile } = authStore
const canConsole = computed(() =>
  ADMIN_MODULES.some(e => e.code !== 'overview' && isEntryVisible(e, authStore)))
const { t: tFn } = useI18n()
const currentLocale = ref(getLocale())
const antdLocale = computed(() => currentLocale.value === 'zh-CN' ? zhCN : enUS)
function switchLocale(loc) {
  setLocale(loc)
  currentLocale.value = loc
}
const router = useRouter()
// P18 暗色模式：三态主题（light/dark/system），详见 composables/useTheme.js
const { theme, applied: appliedTheme, cycle: cycleTheme } = useTheme()
// V2.22.1 P1：antd v4 CSS-in-JS 主题化——令牌与 :root 设计令牌同源，
// 暗色走官方 darkAlgorithm，替代 V2.13.2 的手写 .ant-* 暗色覆盖
// V3.0.1 B2.1：暗色补弹层/边框 token——消除 AntD darkAlgorithm 默认值与自绘体系的
// 三类离群色（bench3/bench3b 实证：rgb(31,31,31) 弹层底 / rgb(66,66,66) 默认边框 /
// rgb(46,98,220) focus 波纹），弹层与面板色温一致（#1A2332/#121926 蓝黑同源）
const DARK_TOKENS = {
  colorBgContainer: '#1A2332',   // = 暗色 --bg-secondary（AntD 组件容器底）
  colorBgElevated: '#121926',    // = 暗色 --bg-primary（modal/dropdown 等浮层底）
  colorBorder: '#2C3850',        // = 暗色 --border-base
  colorBorderSecondary: '#232D3E', // = 暗色 --border-low
  colorPrimary: '#3370FF'        // = --accent-600（统一 focus 波纹色相）
}
const antdThemeConfig = computed(() => ({
  algorithm: appliedTheme.value === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
  token: {
    colorPrimary: '#3370FF',   // = --accent-600
    colorInfo: '#3370FF',
    colorSuccess: '#12B76A',   // = --success
    colorWarning: '#F79009',   // = --warning
    colorError: '#D92D20',     // = --danger
    borderRadius: 8,           // = --radius-md
    fontFamily: 'inherit',     // 随 body 的 --font-sans
    // B2.1：暗色下注入自绘体系同源令牌（亮色保持 AntD 默认，与白底面板不冲突）
    ...(appliedTheme.value === 'dark' ? DARK_TOKENS : {})
  }
}))
const backendHealth = ref(false)
const showDropdown = ref(false)
const dropdownRef = ref(null)

// 点击外部关闭下拉菜单
const handleClickOutside = (event) => {
  const isInsideDropdown = dropdownRef.value && dropdownRef.value.contains(event.target);
  const isTriggerButton = event.target.closest('.user-trigger') !== null;

  if (!isInsideDropdown && !isTriggerButton) {
    showDropdown.value = false;
  }
}

// P1 a11y：Esc 关闭下拉，焦点回到触发钮
// V3.0.1 B2.2：Ctrl/Cmd+K 全局唤起命令面板（对齐 LobeChat 习惯）
const commandPaletteRef = ref(null)
const handleKeydown = (event) => {
  if ((event.ctrlKey || event.metaKey) && (event.key === 'k' || event.key === 'K')) {
    event.preventDefault()
    commandPaletteRef.value?.open()
    return
  }
  if (event.key === 'Escape' && showDropdown.value) {
    showDropdown.value = false;
    document.querySelector('.user-trigger')?.focus();
  }
}

async function checkBackend() {
  try {
    await healthCheck()
    backendHealth.value = true
  } catch {
    backendHealth.value = false
  }
}

const handleLogin = () => {
  authStore.hideModal()
}

const handleRegister = async (credentials) => {
  const result = await authStore.register(credentials)
  if (result.success) {
    authStore.hideModal()
    message.success(tFn('common.registerSuccess'))
  }
}

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value
}

const goToProfile = () => {
  router.push('/profile')
  showDropdown.value = false
}

const goToSettings = () => {
  router.push('/settings')
  showDropdown.value = false
}

const handleAuthExpired = () => {
  // T2 方案A：auth-expired 现仅由「已登录会话过期」（有 token 的 401）派发；
  // 匿名首屏 401 不再进入此链路（派发侧已在 api/chat.js、api/agent.js 按有无 token 静默）。
  // 强制清除登录态（即使 localStorage 里还有 token）
  authStore.clearSession()

  // 强制显示登录框
  authStore.authMode = 'login'
  authStore.showModal = true
}

// 立即注册事件监听器（不能放在 onMounted 中，因为 401 可能在挂载完成前发生）
if (typeof window !== 'undefined') {
  window.addEventListener('auth-expired', handleAuthExpired)
}

onMounted(async () => {
  await checkBackend()
  refreshProfile()
setInterval(checkBackend, 30000)
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('auth-expired', handleAuthExpired)
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style>
/* 设计令牌已迁至 src/design/tokens.css（Phase 0 单源化，main.js 引入）；本文件只保留壳层样式 */
/* V2.13.2 暗色 parity 根修复：html/body 此前无 color，UA 默认黑色兜底到所有未钉色容器 */
html, body {
  color: var(--text-800);
  background: var(--bg-primary);
}
/* ===== V2.13.2 全站滚动条：亮暗主题 token 化（此前 UA 默认，暗色刺眼） ===== */
html { scrollbar-width: thin; scrollbar-color: var(--scrollbar-thumb) transparent; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb {
  background: var(--scrollbar-thumb);
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: padding-box;
}
::-webkit-scrollbar-thumb:hover { background: var(--scrollbar-thumb-hover); }
::-webkit-scrollbar-corner { background: transparent; }
/* ===== V2.13.1 UI 修复轮 P0：键盘可达性与动效兜底（全局） ===== */
/* 键盘焦点环：3:1 可见、即时出现；仅键盘导航触发 */
:focus-visible {
  outline: 2px solid var(--accent-500, var(--accent-500));
  outline-offset: 2px;
}

/* 动效兜底：偏好减弱动效时关闭过渡与动画 */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

</style>

<style scoped>
.app-root {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-tertiary);
  font-family: var(--font-sans);
  width: 100%;
  overflow: hidden;
}

/* ===== P1 a11y：小触控目标命中区扩展（视觉不变，伪元素扩到 ≥44px） ===== */
.locale-btn,
.theme-btn,
.user-trigger {
  position: relative;
}
.locale-btn::after,
.theme-btn::after,
.user-trigger::after {
  content: '';
  position: absolute;
  inset: -10px;
}

/* ===== 顶部导航栏 ===== */
.header {
  height: 56px;
  background: var(--header-bg);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid rgba(var(--text-400-rgb), 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 1px 3px var(--shadow-color-soft, rgba(0, 0, 0, 0.04)), 0 1px 2px var(--shadow-color-softer, rgba(0, 0, 0, 0.02));
}

.header-inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  max-width: 1920px;
  margin: 0 auto;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo-link {
  display: flex;
  align-items: center;
  gap: 14px;
  text-decoration: none;
  cursor: pointer;
  position: relative;
  padding: 4px 0;
}
/* ===== 品牌标：观察熊猫（Panda v5，格物致知） ===== */
.brand-mark {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.brand-mark svg {
  width: 100%;
  height: 100%;
  display: block;
}

.logo-link:hover .brand-mark {
  transform: scale(1.06);
}

.brand-name {
  display: flex;
  flex-direction: column;
  z-index: 0;
}

.brand-primary {
  font-size: var(--text-2xl);
  font-weight: 700;
  letter-spacing: 0.5px;
  color: var(--text-800);
  font-family: var(--font-sans);
  position: relative;
  display: inline-block;
}

/* 柔和的文字装饰 */
.brand-primary::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: linear-gradient(90deg, var(--accent-600) 0%, var(--accent-500) 100%);
  border-radius: 2px;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.logo-link:hover .brand-primary::after {
  transform: scaleX(1);
}






.header-center {
  display: flex;
  align-items: center;
}

.nav-tabs {
  display: flex;
  align-items: center;
  gap: 2px;
  background: rgba(var(--text-400-rgb), 0.08);
  padding: 3px;
  border-radius: var(--radius-semilg);
}

.nav-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: none;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  cursor: pointer;
}

.nav-tab:hover {
  color: var(--text-800);
}

.nav-tab.active {
  background: var(--bg-secondary);
  color: var(--accent-text);
  box-shadow: 0 1px 3px var(--shadow-color, rgba(0, 0, 0, 0.08)), 0 1px 2px var(--shadow-color-soft, rgba(0, 0, 0, 0.04));
}

.nav-icon {
  width: 16px;
  height: 16px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* V2.6.0 i18n：语言切换器 */
.locale-switch {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-right: 10px;
  padding: 2px 6px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-semilg);
  background: transparent;
}
.locale-btn {
  border: none;
  background: transparent;
  padding: 2px 8px;
  border-radius: var(--radius-md);
  font-size: var(--text-xs);
  color: var(--text-secondary, var(--text-secondary));
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  &:hover { color: var(--accent-text); }
  &.active {
    background: var(--accent-700);
    color: var(--paper, #FFFFFF);
  }
}
.locale-sep {
  /* V2.13.2 暗色对比度：此前用边框色当文字色（1.34:1 不可见） */
  color: var(--text-500);
  font-size: var(--text-2xs);
}

.theme-btn {
  border: none;
  background: transparent;
  padding: 4px 8px;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  display: flex;
  align-items: center;
  &:hover { color: var(--accent-text); }
}
.theme-icon { width: 16px; height: 16px; display: block; }

.status-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--radius-2xl);
  background: rgba(var(--danger-rgb), 0.08);
  transition: color 0.3s ease, background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease;
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--danger-text);
}

.status-pill.online {
  background: rgba(var(--success-rgb), 0.08);
  color: var(--success-text);
}

.pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--danger);
  transition: background 0.3s ease;
}

.status-pill.online .pill-dot {
  background: var(--success);
  animation: pill-pulse 2s ease-in-out infinite;
}

@keyframes pill-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.main-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  background: var(--bg-tertiary);
  width: 100%;
}

/* 用户下拉菜单样式 */
.user-profile-dropdown {
  position: relative;
  display: inline-block;
}

.user-trigger {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  outline: none;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-trigger:hover {
  background-color: rgba(var(--text-400-rgb), 0.15);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  box-shadow: 0 10px 40px var(--shadow-color-strong, rgba(0, 0, 0, 0.15));
  min-width: 260px;
  z-index: 1000;
  overflow: hidden;
  transform-origin: top right;
  animation: dropdownSlideIn 0.2s ease-out forwards;
}

@keyframes dropdownSlideIn {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.dropdown-header {
  display: flex;
  align-items: center;
  padding: 16px;
  background: var(--accent-soft);
  border-bottom: 1px solid var(--border-base);
}

.user-avatar-large {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-600), var(--accent-700));
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--paper, #FFFFFF);
  font-weight: 600;
  font-size: var(--text-lg);
  margin-right: 12px;
}

.user-info {
  flex: 1;
}

.user-name {
  font-weight: 600;
  color: var(--text-800);
  font-size: var(--text-base);
  margin-bottom: 2px;
}

.user-email {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.dropdown-divider {
  height: 1px;
  background: var(--bg-tertiary);
  margin: 8px 0;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  text-decoration: none;
  color: var(--text-700);
  font-size: var(--text-base);
  font-weight: 500;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
}

.dropdown-item:hover {
  background: var(--surface-hover);
  color: var(--text-800);
}

.dropdown-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.logout-item {
  color: var(--danger-text) !important;
}

.logout-item:hover {
  background-color: var(--danger-soft, #FEE2E2) !important;
  color: var(--danger-text) !important;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-600), var(--accent-700));
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--paper, #FFFFFF);
  font-weight: 600;
  font-size: var(--text-base);
}

.login-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--accent-600);
  color: var(--paper, #FFFFFF);
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: var(--text-base);
  font-weight: 500;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.login-btn:hover {
  background: var(--accent-hover);
  transform: translateY(-1px);
}

.btn-icon {
  width: 16px;
  height: 16px;
}

@media (max-width: 1024px) {
  .header-inner { padding: 0 12px; }
  .nav-tab span { display: none; }
}
</style>
