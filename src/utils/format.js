/**
 * V3.0.1 B3.2：数字缩写单源工具（tokens / 金额）
 *
 * 规则（docs/plan/V3.0.1-PLAN.md B3.2，跟随 locale）：
 * - tokens：≥1000 → 1.2k；≥1e6 → 1.2M（千分位以下原样）
 * - 金额：≥10000 → zh「1.2 万」/ en「12k」；以下保留 4 位小数
 */
import { i18n } from '@/i18n'

function isZh() {
  return String(i18n.global.locale.value || 'zh-CN').startsWith('zh')
}

/**
 * tokens 缩写。null/undefined/非数字 → '-'
 * @param {number|string|null} n
 */
export function formatTokens(n) {
  if (n == null || n === '') return '-'
  const num = Number(n)
  if (!isFinite(num)) return '-'
  if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M'
  if (num >= 1e3) return (num / 1e3).toFixed(1) + 'k'
  return String(num)
}

/**
 * 金额缩写（货币符号由调用方拼，如 '¥'）。null/undefined/非数字 → '-'
 * @param {number|string|null} n
 */
export function formatCost(n) {
  if (n == null || n === '') return '-'
  const num = Number(n)
  if (!isFinite(num)) return '-'
  if (num >= 1e8) return isZh() ? (num / 1e8).toFixed(1) + '亿' : (num / 1e6).toFixed(1) + 'M'
  if (num >= 1e4) return isZh() ? (num / 1e4).toFixed(1) + '万' : (num / 1e3).toFixed(1) + 'k'
  return num.toFixed(4)
}
