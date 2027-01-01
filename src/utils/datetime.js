/**
 * V3.0.1 B3.1：时间双格式单源工具（zh-CN / en-US）
 *
 * 规则（docs/plan/V3.0.1-PLAN.md B3.1）：
 * - 24h 内 → 相对时间（"3 分钟前" / "3 min ago"，走 i18n 词典）
 * - 超出 24h → 绝对格式（Intl.DateTimeFormat 按 locale 输出，EN 切换后即英式格式）
 *
 * 全站表格时间列统一走本文件，禁止散落 toLocaleString('zh-CN') / substring 截断等手拼实现。
 * 注：Intl.DateTimeFormat 原生按 locale 输出，无需 dayjs（dayjs 非本仓依赖，不引新包）。
 */
import { i18n } from '@/i18n'

const DAY_MS = 24 * 60 * 60 * 1000

function currentLocale() {
  return i18n.global.locale.value || 'zh-CN'
}

/** 归一化输入：Date / epoch 毫秒 / ISO 字符串（含后端 LocalDateTime "2026-01-02T10:00:00"） */
function toDate(v) {
  if (v == null || v === '') return null
  const d = v instanceof Date ? v : new Date(v)
  return isNaN(d.getTime()) ? null : d
}

function relativeText(d) {
  const diff = Date.now() - d.getTime()
  const t = i18n.global.t
  if (diff < 60 * 1000) return t('common.time.justNow')
  if (diff < 60 * 60 * 1000) return t('common.time.minutesAgo', { n: Math.max(1, Math.floor(diff / 60000)) })
  return t('common.time.hoursAgo', { n: Math.max(1, Math.floor(diff / 3600000)) })
}

/**
 * 日期时间双格式：24h 内相对（{relative:true} 默认），超出按 locale 绝对格式。
 * @param {Date|number|string} v
 * @param {{relative?: boolean}} [opts]
 */
export function formatTime(v, { relative = true } = {}) {
  const d = toDate(v)
  if (!d) return '-'
  if (relative && Date.now() - d.getTime() < DAY_MS) return relativeText(d)
  return new Intl.DateTimeFormat(currentLocale(), {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).format(d)
}

/**
 * 日期双格式：同 formatTime，默认绝对（日期列通常要保住具体日期，调用方可显式开 relative）。
 * @param {Date|number|string} v
 * @param {{relative?: boolean}} [opts]
 */
export function formatDate(v, { relative = false } = {}) {
  const d = toDate(v)
  if (!d) return '-'
  if (relative && Date.now() - d.getTime() < DAY_MS) return relativeText(d)
  return new Intl.DateTimeFormat(currentLocale(), {
    year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(d)
}
