/**
 * i18n 入口（V2.6.0 国际化批次 2）
 *
 * - 全局模式（globalInjection），模板内可直接用 $t()
 * - 语言持久化到 localStorage（key: gewu.locale），默认 zh-CN
 * - 语言包按模块拆分：locales/zh-CN.js、locales/en-US.js
 * - AntD ConfigProvider 的 locale 在 App.vue 中根据当前语言切换
 */
import { createI18n } from 'vue-i18n'
import { watchEffect } from 'vue'
import zhCN from './locales/zh-CN'
import enUS from './locales/en-US'

// V3.0.1 B3.4：dayjs 非本仓依赖（红线：不动锁文件），原计划的 dayjs.locale 同步
// 由 src/utils/datetime.js 的 Intl.DateTimeFormat(currentLocale) 等价实现。

export const SUPPORTED_LOCALES = ['zh-CN', 'en-US']
export const LOCALE_STORAGE_KEY = 'gewu.locale'

function initialLocale() {
  const saved = localStorage.getItem(LOCALE_STORAGE_KEY)
  if (saved && SUPPORTED_LOCALES.includes(saved)) {
    return saved
  }
  // 浏览器语言以 zh 开头 → 中文，否则英文
  const nav = (navigator.language || 'zh-CN').toLowerCase()
  return nav.startsWith('zh') ? 'zh-CN' : 'en-US'
}

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: initialLocale(),
  fallbackLocale: 'zh-CN',
  messages: {
    'zh-CN': zhCN,
    'en-US': enUS
  }
})

/** 切换语言并持久化（App.vue 语言切换器调用） */
export function setLocale(locale) {
  if (!SUPPORTED_LOCALES.includes(locale)) return
  i18n.global.locale.value = locale
  localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  document.documentElement.setAttribute('lang', locale)
}

/** 当前语言 */
export function currentLocale() {
  return i18n.global.locale.value
}

// V3.0.1 B3.4：locale 单源同步——watchEffect 跟随 locale 更新 <html lang>，
// 使 EN 切换后 document lang、字体渲染与辅助技术同步；setLocale 里的显式
// setAttribute 保留为切换瞬间即时生效（本 effect 覆盖首屏直链未走 setLocale 的路径）。
watchEffect(() => {
  const locale = i18n.global.locale.value
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', locale)
  }
})

export default i18n
// V3.0.1 B3.1：utils/datetime.js、utils/format.js 从此具名导入（单例，非 default）
export { i18n }
