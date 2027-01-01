import axios from 'axios'

// 用于避免重复弹出登录框的标志（对齐 native）
let loginModalShown = false

const api = axios.create({
  baseURL: '/api',
  timeout: 180000, // 3分钟（AI 流式响应可能较慢）
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器 - 添加认证 token（对齐 native）
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('auth-token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    // V3.0.0：超管“进入租户”视角——全局代访头（后端仅 AdminAccounts 名单内生效）
    const tenantOverride = sessionStorage.getItem('admin-tenant-override')
    if (tenantOverride && config.headers['X-Tenant-Id'] === undefined) {
      config.headers['X-Tenant-Id'] = tenantOverride
    }
    // 租户视角只读（包含租户管理员进入自身租户）：非 GET/HEAD 请求前端直接拦下。
    // 冒烟实证修复：豁免认证类端点——sessionStorage 标记在会话过期/登出后残留时，
    // 登录 POST 也被拦（"Gewu 连接失败"假象），用户被永久锁在登录框外。
    const readonly = sessionStorage.getItem('tenant-console-readonly')
    const isAuthEndpoint = config.url && (
      config.url.startsWith('/auth/') ||
      config.url.startsWith('/chat/health') ||
      config.url === '/health'
    )
    if (readonly && !isAuthEndpoint && config.method && !['get', 'head', 'options'].includes(String(config.method).toLowerCase())) {
      return Promise.reject(new Error('租户视角仅支持查询/导出，不可新增或编辑'))
    }
    return config
  },
  error => {
    console.error('[Gewu] 请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器 - 处理认证相关错误（对齐 native）
api.interceptors.response.use(
  response => response.data,
  error => {
    console.error('[Gewu] 响应错误:', error.response?.status, error.message)

    // 优先处理 401 认证错误
    if (error.response?.status === 401) {
      const message = error.response?.data?.message || '登录已过期，请重新登录'

      // T2 方案A：匿名浏览策略——仅「已登录会话过期」（本地仍有 token）才广播 auth-expired
      // 弹登录框；匿名首屏的数据请求 401 一律静默（isAuthError 由各视图吞掉），不自动弹窗。
      const hadToken = !!localStorage.getItem('auth-token')
      if (hadToken && !loginModalShown) {
        loginModalShown = true
        setTimeout(() => {
          loginModalShown = false
        }, 3000)

        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth-expired'))
        }
      }

      const authError = new Error(message)
      authError.isAuthError = true
      return Promise.reject(authError)
    }

    let message = 'Gewu 连接失败'
    if (error.response?.data?.message) {
      message = error.response.data.message
    } else if (error.code === 'ECONNABORTED') {
      message = '请求超时，AI 响应较慢'
    } else if (error.code === 'ERR_NETWORK') {
      message = '网络连接中断，请检查后端服务'
    }

    return Promise.reject(new Error(message))
  }
)

// ==================== 认证 API（对齐 native /api/auth/*） ====================

/**
 * P19：设备标识（localStorage 持久化 UUID；用于单账号多设备并行在线）
 */
function getOrCreateDeviceId() {
  try {
    let id = localStorage.getItem('device-id')
    if (!id) {
      id = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : 'dev-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
      localStorage.setItem('device-id', id)
    }
    return id
  } catch (e) {
    return 'dev-' + Date.now().toString(36)
  }
}

export function login(username, password) {
  return api.post('/auth/login', { username, password, deviceId: getOrCreateDeviceId() })
}

export function register(username, email, password) {
  return api.post('/auth/register', { username, email, password, deviceId: getOrCreateDeviceId() })
}

export function refreshToken(refreshToken) {
  return api.post('/auth/refresh', { refreshToken })
}

export function getCurrentUser() {
  return api.get('/auth/me')
}

export function logout() {
  return api.post('/auth/logout')
}

// ==================== 健康检查 ====================

export function healthCheck() {
  return api.get('/chat/health', { timeout: 5000 })
}

// ==================== 会话 API（对齐 native /api/chat/*） ====================

/**
 * 创建新会话
 */
export function createSession() {
  return api.post('/chat/session')
}

/**
 * 获取或创建会话（会话复用）
 */
export function getOrCreateSession() {
  return api.post('/chat/session/active')
}

/**
 * 清除会话历史
 */
export function clearSession(sessionId) {
  return api.post(`/chat/session/${sessionId}/clear`)
}

/**
 * 删除会话
 */
export function deleteSession(sessionId) {
  return api.delete(`/chat/session/${sessionId}`)
}

/**
 * 获取会话列表
 */
export function getSessions() {
  return api.get('/chat/sessions')
}
export function deriveSession(sessionId) {
  return api.post(`/chat/session/${sessionId}/derive`)
}


/**
 * T2.1 会话重命名（remark 即标题）
 */
export function renameSession(sessionId, remark) {
  return api.patch(`/chat/session/${sessionId}/title`, { remark })
}

/**
 * T2.2 会话归组 / 移组
 */
export function setSessionGroup(sessionId, groupName) {
  return api.patch(`/chat/session/${sessionId}/group`, { groupName })
}

/**
 * T2.2 当前用户分组清单
 */
export function listGroups() {
  return api.get('/chat/groups')
}

/**
 * T2.3 删除分组（会话回落默认）
 */
export function dissolveGroup(groupName) {
  return api.delete(`/chat/groups/${encodeURIComponent(groupName)}`)
}

// ==================== T3 上下文压缩（v1.0.1 B3） ====================
/**
 * T3.2 读当前用户压缩配置
 */
export function getCompactSettings() {
  return api.get('/chat/settings/compact')
}

/**
 * T3.3 写当前用户压缩配置（部分更新）
 */
export function saveCompactSettings(patch) {
  return api.post('/chat/settings/compact', patch)
}

/**
 * T3.1 手动压缩会话（可选保留最近条数）
 */
export function compactSession(sessionId, keepRecent) {
  return api.post(`/chat/session/${sessionId}/compact`, null, {
    params: keepRecent ? { keepRecent } : {}
  })
}

/**
 * U2 上下文用量（环形指示）：used/threshold/percent/autoCompact
 */
export function getSessionContextUsage(sessionId) {
  return api.get(`/chat/session/${sessionId}/context-usage`)
}

// ==================== T3.1 斜杠命令（v1.0.1 B4） ====================
/**
 * 命令清单（输入 / 时补全提示用）
 */
export function getCommands() {
  return api.get('/chat/commands')
}

let cmdLoginModalShown = false
/**
 * 流式执行斜杠命令（SSE：后端 Flux<String> 形态，纯 data 行；事件 type=chunk/done/error）
 * @param {Object} data - { sessionId, message }
 * @param {Function} onEvent - 每个事件回调 (jsonData)
 */
export async function sendCommandStream(data, onEvent) {
  const token = localStorage.getItem('auth-token')
  const response = await fetch('/api/chat/command/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(data)
  })
  if (!response.ok) {
    if (response.status === 401) {
      const errorMessage = '登录已过期，请重新登录'
      // T2 方案A：同拦截器——仅已登录会话过期（有 token）才广播 auth-expired；匿名静默
      const hadToken = !!localStorage.getItem('auth-token')
      if (hadToken && !cmdLoginModalShown) {
        cmdLoginModalShown = true
        setTimeout(() => { cmdLoginModalShown = false }, 3000)
        if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('auth-expired'))
      }
      const err = new Error(errorMessage)
      err.isAuthError = true
      throw err
    }
    throw new Error(`请求失败 (${response.status})`)
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop()
    for (const line of lines) {
      if (line.startsWith('data:')) {
        try {
          const jsonData = JSON.parse(line.slice(5).trim())
          onEvent?.(jsonData)
        } catch (e) {
          console.warn('[命令SSE] 解析失败:', line, e)
        }
      }
    }
  }
}

/**
 * 获取会话详情
 */
export function getSession(sessionId) {
  return api.get(`/chat/session/${sessionId}`)
}

/**
 * 查询流式生成状态（V2.13.1）：刷新后检测尾部 user 无 assistant 时调用
 */
export function getStreamStatus(sessionId) {
  return api.get('/chat/stream-status', { params: { sessionId } })
}

/**
 * 获取会话消息列表
 */
export function getSessionMessages(sessionId) {
  return api.get(`/chat/session/${sessionId}/messages`)
}

/**
 * 获取会话 Token 统计
 */
export function getSessionStats(sessionId) {
  return api.get(`/chat/session/${sessionId}/stats`)
}

/**
 * 切换模式（文本/多模态）
 */
export function switchMode(multimodal) {
  return api.post('/chat/mode', { multimodal })
}

/**
 * 获取当前模式
 */
export function getMode() {
  return api.get('/chat/mode')
}

// ==================== 消息发送 ====================

/**
 * V2.5.0 M1.4：上传对话图片附件
 * @param {File} file - 图片文件（jpg/jpeg/png/webp/gif，≤10MB）
 * @returns {Promise<{url: string, maxSizeBytes: number}>}
 */
export async function uploadChatImage(file) {
  const form = new FormData()
  form.append('file', file)
  // 不手动设 Content-Type：浏览器需自动带 multipart boundary
  // V2.22.1：显式覆盖 axios 全局默认的 application/json（否则后端 multipart 端点拒收）
  return api.post('/chat/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

/**
 * 发送聊天消息（同步）
 */
export function sendMessage(data) {
  return api.post('/chat/message', data)
}

/**
 * 流式发送聊天消息（SSE，对齐 native：POST + fetch + 事件解析）
 * @param {Object} data - { sessionId, message, model, systemPrompt, useMultimodal, imageUrls }
 * @param {Function} onChunk - 增量内容回调
 * @param {Function} onDone - 完成回调 (fullReply, model)
 * @param {Function} onError - 错误回调 (errMsg)
 */
export async function sendMessageStream(data, onChunk, onDone, onError, signal) {
  const token = localStorage.getItem('auth-token')
  const baseUrl = '/api/chat/message/stream'

  // V2.13.2 配套：每次发送生成唯一 clientMsgId 供后端幂等去重——
  // 实测外部来源（浏览器扩展/代理层）真实重复 POST 同一消息且 request_id 各异，
  // 前端无重发逻辑；后端按此 ID 短窗拒收重复请求，双写 user 消息无从发生
  const requestData = { clientMsgId: (crypto?.randomUUID?.() || `c-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`), ...data }

  try {
    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify(requestData),
      // V2.17.2/C11：停止生成——外部传入 AbortController.signal，中断即取消模型调用（后端 disposable.dispose() 同步停止计费）
      signal
    })

    if (!response.ok) {
      // 处理 401 认证错误
      if (response.status === 401) {
        const errorMessage = '登录已过期，请重新登录'
        // T2 方案A：同拦截器——仅已登录会话过期（有 token）才广播 auth-expired；匿名静默
        const hadToken = !!localStorage.getItem('auth-token')
        if (hadToken && !loginModalShown) {
          loginModalShown = true
          setTimeout(() => {
            loginModalShown = false
          }, 3000)
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('auth-expired'))
          }
        }
        const authError = new Error(errorMessage)
        authError.isAuthError = true
        onError?.(errorMessage)
        return
      }

      const errorText = await response.text()
      onError?.(`请求失败 (${response.status}): ${errorText}`)
      return
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let fullReply = ''
    let model = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      // 按行处理 SSE 数据
      const lines = buffer.split('\n')
      buffer = lines.pop() // 保留不完整的最后一行
      for (const line of lines) {
        if (line.startsWith('data:')) {
          try {
            const jsonData = JSON.parse(line.slice(5).trim())

            if (jsonData.type === 'chunk') {
              // 后端 chunk 事件字段名是 chunk（非 content），对齐 ChatStreamResponse
              fullReply += (jsonData.chunk || '')
              onChunk?.(jsonData.chunk || '')
            } else if (jsonData.type === 'done') {
              model = jsonData.model || ''
              // 后端 done 事件带完整 reply，优先用（防丢 chunk）
              if (jsonData.reply && jsonData.reply.length >= fullReply.length) {
                fullReply = jsonData.reply
              }
              onDone?.(fullReply, model)
            } else if (jsonData.type === 'error') {
              onError?.(jsonData.error || '未知错误')
            }
          } catch (e) {
            console.warn('[SSE] 解析数据失败:', line, e)
          }
        }
      }
    }
  } catch (error) {
    // V2.17.2/C11：用户主动停止（AbortError）不是错误——静默返回，由调用方处理 UI 终态
    if (error?.name === 'AbortError') {
      return
    }
    console.error('[SSE] 流式请求失败:', error)
    onError?.(error.message || '网络连接失败')
  }
}

// ==================== 模型管理 API ====================

export function getModelList() {
  return api.get('/chat/models')
}

export function switchModel(modelId) {
  return api.post('/chat/model', { modelId })
}

/**
 * V2.24.0 R5：会话模型 pin（严格性分级：手选=严格失败不回退；default=清除 pin 走 fallback 链）
 */
export function pinSessionModel(sessionId, modelId) {
  return api.post(`/chat/session/${sessionId}/model-pin`, { modelId: modelId || 'default' })
}

export function getCurrentModel() {
  return api.get('/chat/model')
}

// ==================== Service 层 API ====================




// 导出 api 实例供其他 API 模块复用（对齐 native）
export default api
