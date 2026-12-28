/**
 * 模型/附件通用纯函数（V2.24.0 从视图层提出，便于测试）
 */

/**
 * 从预签名 URL 提取 object key（去桶名第一段）。
 * 非法 URL 原样返回（调用方降级）。
 */
export function extractObjectKey(url) {
  try {
    const u = new URL(url)
    const parts = u.pathname.split('/').filter(Boolean)
    return parts.slice(1).join('/')
  } catch (e) {
    return url
  }
}

/**
 * V2.24.0 R4：fallback 链顺序调整（纯函数版；组件内 moveChain 委托此函数）
 */
export function moveChainItem(arr, idx, delta) {
  const target = idx + delta
  if (target < 0 || target >= arr.length) return arr
  const next = [...arr]
  ;[next[idx], next[target]] = [next[target], next[idx]]
  return next
}

/**
 * V2.24.0 R4：fallback 链成员校验前端侧（与后端 LlmProviderService 同规则，提交前给即时反馈）
 * existingChat: 已存在的 chat 模型 name 集合；self: 当前编辑行 name
 * 返回 null = 合法；否则错误消息
 */
export function validateFallbackChain(names, existingChat, self) {
  const seen = new Set()
  for (const n of names || []) {
    if (!n || !n.trim()) continue
    if (n === self) return `回退链不能包含自身: ${n}`
    if (!existingChat.has(n)) return `回退链成员不存在或非 chat 模型: ${n}`
    if (seen.has(n)) return `回退链成员重复: ${n}`
    seen.add(n)
  }
  return null
}

/**
 * V2.24.0 M2：catalog 预填条件判断（新增模式 + 未手改能力时才预填）
 */
export function shouldPrefillCapabilities({ isEdit, providerType, currentCaps }) {
  if (isEdit) return false
  if (providerType !== 'chat') return false
  const caps = currentCaps || []
  return caps.length === 1 && caps[0] === 'text'
}
