import { defineStore } from 'pinia'
import { ref, computed, reactive } from 'vue'
import {
  createSession,
  getOrCreateSession,
  sendMessageStream,
  clearSession,
  deleteSession,
  getSessions,
  getSessionMessages,
  getStreamStatus,
  switchModel
} from '@/api/chat'

// localStorage 键名（对齐 native）
const STORAGE_KEY_SESSION = 'lc4j_session_id'

/**
 * 统一解包后端响应（Result<T> 格式：{ code: 200, message: "xxx", data: {...} }）
 */
function unwrap(response) {
  if (response?.data !== undefined) {
    return response.data
  }
  return response
}

export const useChatStore = defineStore('chat', () => {
  // ==================== 状态 ====================
  const sessionId = ref(null)
  const pendingNew = ref(false)
  const messages = ref([])
  const sessions = ref([])
  const isLoading = ref(false)
// V2.17.2/C11：当前流式请求的中断控制器（停止生成）
let activeAbort = null
  const error = ref(null)
  const currentModel = ref('')

  // ==================== 计算属性 ====================
  const hasError = computed(() => error.value !== null)

  // ==================== 会话管理 ====================

  /**
   * 初始化会话（优先复用活跃会话）
   */
  async function initSession() {
    try {
      error.value = null
      const result = await getOrCreateSession()
      const data = unwrap(result)
      sessionId.value = data.sessionId
      messages.value.splice(0, messages.value.length)

      // 保存会话 ID 到 localStorage
      localStorage.setItem(STORAGE_KEY_SESSION, sessionId.value)

      if (data.model) {
        currentModel.value = data.model
      }

      // 刷新会话列表，确保当前会话显示在侧边栏
      await loadSessions({ force: true })
      return result
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  /**
   * 从 localStorage 恢复会话（页面刷新后）
   */
  async function restoreSession() {
    const savedSessionId = localStorage.getItem(STORAGE_KEY_SESSION)
    if (savedSessionId) {
      try {
        // 用保存的 sessionId 加载历史消息
        await loadSessionMessages(savedSessionId)
        sessionId.value = savedSessionId

        // 刷新会话列表
        await loadSessions()
        return true
      } catch (err) {
        console.warn('[chatStore] 恢复会话失败，清除 localStorage', err)
        localStorage.removeItem(STORAGE_KEY_SESSION)
      }
    }
    // 无保存会话或恢复失败：也要加载会话列表（修复重新登录/首次进入左侧列表为空）
    try {
      await loadSessions()
    } catch (err) {
      console.warn('[chatStore] 加载会话列表失败', err)
    }
    return false
  }

  /**
   * 加载指定会话的历史消息
   */
  async function loadSessionMessages(targetSessionId) {
    try {
      const result = await getSessionMessages(targetSessionId)
      const data = unwrap(result)
      const rawMessages = data.messages || []
      // 后端 createTime 映射为前端 timestamp；V2.13.2 evidence 为 JSONB 字符串，解析为数组供溯源面板消费
      messages.value = rawMessages.map(normalizeHistoryMessage)
      // V2.13.1：尾部 user 无 assistant + 后端登记在途 → 显示“正在生成”占位并轮询补全，
      // 替代误导性的永久 typing 点（流式内容完成才落库，刷新时可能仍在生成）
      scheduleGeneratingWatch(targetSessionId)
      return result
    } catch (err) {
      messages.value = []
      throw err
    }
  }

  /**
   * V2.13.1：生成中侦测——尾部 user 无 assistant 时查后端在途登记；
   * 在途则插占位并轮询（3s），落库后重载消息自动补全；不在途则清占位。
   */
  let generatingTimer = null
  function scheduleGeneratingWatch(targetSessionId) {
    if (generatingTimer) { clearInterval(generatingTimer); generatingTimer = null }
    generatingWatchSession = targetSessionId
    const msgs = messages.value
    const tail = msgs[msgs.length - 1]
    if (!tail || tail.role !== 'user') return
    // 插入生成中占位（不阻塞渲染；后端确认不在途时移除）
    const placeholder = reactive({ role: 'assistant', content: '', model: '', timestamp: Date.now(), streaming: true, generating: true })
    if (!msgs.some(m => m.generating)) msgs.push(placeholder)
    const poll = async () => {
      if (generatingWatchSession !== targetSessionId) { clearInterval(generatingTimer); generatingTimer = null; return }
      try {
        const st = await getStreamStatus(targetSessionId)
        const inFlight = !!(st.data && st.data.inFlight)
        if (!inFlight) {
          clearInterval(generatingTimer); generatingTimer = null
          // 流已结束：重载消息拿到最终回答（替换占位）
          const res = await getSessionMessages(targetSessionId)
          const d = unwrap(res)
          const fresh = (d.messages || []).map(normalizeHistoryMessage)
          if (generatingWatchSession === targetSessionId && fresh.length) {
            messages.value.splice(0, messages.value.length, ...fresh)
          } else {
            const idx = messages.value.indexOf(placeholder)
            if (idx >= 0) messages.value.splice(idx, 1)
          }
        }
      } catch (e) { /* 轮询失败静默，下轮重试 */ }
    }
    generatingTimer = setInterval(poll, 3000)
    poll()
  }

  /**
   * V2.13.2：历史消息归一化——createTime → timestamp，evidence JSONB 字符串 → 数组。
   */
  function normalizeHistoryMessage(msg) {
    let evidence = msg.evidence
    if (typeof evidence === 'string' && evidence.trim()) {
      try {
        const parsed = JSON.parse(evidence)
        if (Array.isArray(parsed)) evidence = parsed
      } catch (e) { /* 非法 JSON 保留原值，条件渲染不造假 */ }
    }
    // V2.22.2：docNames jsonb 读取路径为 JSON 字符串（同 evidence），解析为数组供气泡渲染
    let docNames = msg.docNames
    if (typeof docNames === 'string' && docNames.trim()) {
      try {
        const parsed = JSON.parse(docNames)
        if (Array.isArray(parsed)) docNames = parsed
      } catch (e) { /* 非法 JSON 保留原值 */ }
    }
    return {
      ...msg,
      evidence,
      docNames,
      timestamp: msg.timestamp || parseCreateTime(msg.createTime)
    }
  }

  /**
   * 解析后端 LocalDateTime 为毫秒时间戳
   */
  let generatingWatchSession = null
  function parseCreateTime(createTime) {
    if (!createTime) return Date.now()
    if (typeof createTime === 'number') return createTime
    const parsed = new Date(createTime).getTime()
    return isNaN(parsed) ? Date.now() : parsed
  }

  /**
   * 加载会话列表
   */
  // P11：页面加载期 loadSessions 会被并发触发 3 次（restoreSession + onMounted + watch），
  // 合并为一次请求：并发调用共享同一个 in-flight Promise；窗口期内重复调用直接跳过
  let loadSessionsInFlight = null
  let loadSessionsLastAt = 0
  async function loadSessions(opts) {
    const force = !!(opts && opts.force)
    if (loadSessionsInFlight) return loadSessionsInFlight
    if (!force && Date.now() - loadSessionsLastAt < 1500 && sessions.value.length) {
      return Promise.resolve()
    }
    loadSessionsInFlight = (async () => {
      try {
        const result = await getSessions()
        const data = unwrap(result)
        sessions.value = data.sessions || []
        loadSessionsLastAt = Date.now()
        return result
      } catch (err) {
        error.value = err.message
        throw err
      } finally {
        loadSessionsInFlight = null
      }
    })()
    return loadSessionsInFlight
  }

  /**
   * 新建会话（不复用活跃会话）
   */
  async function createNewSession() {
    try {
      error.value = null
      const result = await createSession()
      const data = unwrap(result)
      sessionId.value = data.sessionId
      messages.value.splice(0, messages.value.length)
      localStorage.setItem(STORAGE_KEY_SESSION, sessionId.value)
      await loadSessions({ force: true })
      return data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  /**
   * V2.8.1 ④：OpenClaw 式新建会话——本地 pending 状态，不调创建接口、不入库、不出现在会话列表。
   * 收敛时机：首条消息发送时真实创建（ensureSessionForSend），或切换到其他会话时静默丢弃。
   */
  function startNewSession() {
    pendingNew.value = true
    sessionId.value = null
    messages.value.splice(0, messages.value.length)
    localStorage.removeItem(STORAGE_KEY_SESSION)
    error.value = null
  }

  /**
   * V2.8.1 ④：发送前确保会话就绪——pending 态则真实创建全新会话（不复用已有活跃会话）；
   * 非 pending 态走原 initSession（getOrCreate 语义）。
   * V2.16.0：默认名（占位名）改由后端在首条 exchange 时写入（首条消息前 12 字符），
   * 前端不再 PATCH 硬编码 'New Session'。
   */
  async function ensureSessionForSend() {
    if (sessionId.value) return
    if (pendingNew.value) {
      const created = await createNewSession()
      pendingNew.value = false
      return
    }
    await initSession()
  }

  /**
   * V2.16.0 T4：首条回复后的标题升级延迟刷新——后端在 done 事件之后异步生成 LLM 标题
   * （1~5s），此处约 6s 后单次 force 刷新会话列表；复用 loadSessions 去重闸门。
   * 刷新有现成兜底（切会话/发下一条/重进页面都 loadSessions），漏了无损。
   */
  let titleRefreshTimer = null
  function scheduleSessionListRefresh(delayMs = 6000) {
    if (titleRefreshTimer) clearTimeout(titleRefreshTimer)
    titleRefreshTimer = setTimeout(() => {
      titleRefreshTimer = null
      loadSessions({ force: true }).catch(() => {})
    }, delayMs)
  }
  function cancelSessionListRefresh() {
    if (titleRefreshTimer) { clearTimeout(titleRefreshTimer); titleRefreshTimer = null }
  }

  /**
   * 切换会话（加载历史）
   */
  async function selectSession(targetSessionId) {
    pendingNew.value = false // V2.8.1 ④：切换会话即丢弃未对话的 pending 新会话
    sessionId.value = targetSessionId
    localStorage.setItem(STORAGE_KEY_SESSION, targetSessionId)
    await loadSessionMessages(targetSessionId)
    await loadSessions()
  }

  // ==================== 消息发送 ====================

  /**
   * 发送用户消息（SSE 流式）
   */
  async function sendUserMessage(content, imageKeys, imageUrls, fileKeys, docNames) {
    // V2.5.0 M1.4：允许“仅图片无文字”发送（内容为空但带图时应放行）
    // V2.22.1 P0：文档附件同理（fileKeys → 后端 buildDocumentContext 注入）
    const hasImages = Array.isArray(imageKeys) && imageKeys.length > 0
    const hasDocs = Array.isArray(fileKeys) && fileKeys.length > 0
    if (!content.trim() && !hasImages && !hasDocs) return null

    try {
      isLoading.value = true
      error.value = null

      // 没有会话则先创建
      if (!sessionId.value) {
        await ensureSessionForSend()
      }

      // 用户消息入列。注意：imageUrls 存的是可访问 URL（供气泡渲染缩略图），
      // imageKeys 存 object key（供后端从 MinIO 取图），两者不能混用
      messages.value.push({
        role: 'user',
        content: content,
        imageUrls: hasImages ? (Array.isArray(imageUrls) && imageUrls.length ? imageUrls : imageKeys) : undefined,
        docNames: hasDocs ? (Array.isArray(docNames) && docNames.length ? docNames : undefined) : undefined,
        timestamp: Date.now()
      })

      // AI 消息占位（流式更新）
      const aiMessageIndex = messages.value.length
      messages.value.push({
        role: 'assistant',
        content: '',
        model: currentModel.value,
        timestamp: Date.now(),
        streaming: true
      })

      const requestData = {
        sessionId: sessionId.value,
        message: content,
        model: currentModel.value || undefined
      }
      // V2.5.0 M1.4：图片 object key 列表（后端据此从 MinIO 读出字节转 base64）
      if (hasImages) {
        requestData.imageKeys = imageKeys
      }
      // V2.22.1 P0：文档 object key 列表（后端解析后注入上下文）
      if (hasDocs) {
        requestData.fileKeys = fileKeys
      }

      // V2.16.0 T4：是否首条回复（本会话历史 assistant 消息 ≤1，即当前这条占位）
      const isFirstReply = messages.value.filter(m =>
        m.role === 'assistant' && m !== messages.value[aiMessageIndex]).length === 0

      // V2.17.2/C11：停止生成——AbortController 传给 fetch，中断即取消模型调用
      activeAbort = new AbortController()

      // Promise 包装流式回调
      await new Promise((resolve, reject) => {
        sendMessageStream(
          requestData,
          // onChunk 逐块更新
          (chunk) => {
            messages.value[aiMessageIndex].content += chunk
          },
          // onDone 完成
          (fullReply, model) => {
            messages.value[aiMessageIndex].content = fullReply
            messages.value[aiMessageIndex].model = model
            messages.value[aiMessageIndex].streaming = false
            // V2.16.0 T4：首条回复完成后后端异步升级标题（LLM 约 1~5s），延迟单次刷新
            // 会话列表让停留本页的用户看到升级结果；漏刷无损（切会话/下一条都 loadSessions）
            if (isFirstReply) {
              scheduleSessionListRefresh()
            }
            resolve()
          },
          // onError 错误
          (errMsg) => {
            messages.value[aiMessageIndex].content = `[错误] ${errMsg}`
            messages.value[aiMessageIndex].streaming = false
            const err = new Error(errMsg)
            if (errMsg && errMsg.includes('登录已过期')) {
              err.isAuthError = true
            }
            reject(err)
          },
          activeAbort.signal
        )
      })

      return messages.value[aiMessageIndex]
    } catch (err) {
      // V2.17.2/C11：用户主动停止不是错误——保留已生成部分，标记终态，不回滚不报错
      if (err?.name === 'AbortError') {
        const aiMsg = messages.value[aiMessageIndex]
        if (aiMsg) {
          aiMsg.streaming = false
          if (!aiMsg.content) aiMsg.content = '（已停止生成）'
        }
        return null
      }
      error.value = err.message
      // 回滚失败的用户消息和 AI 占位消息
      messages.value.pop()
      messages.value.pop()
      throw err
    } finally {
      isLoading.value = false
      activeAbort = null
    }
  }

  /**
   * V2.17.2/C11：停止生成——中断当前 fetch 流式请求。
   * 后端 emitter.onCompletion/onTimeout 挂接 disposable.dispose()，断开即停模型调用计费。
   */
  function stopGeneration() {
    if (activeAbort) {
      activeAbort.abort()
      activeAbort = null
    }
  }

  // ==================== 会话操作 ====================

  /**
   * 清除当前会话历史（保留会话本身）
   */
  async function clearHistory() {
    if (!sessionId.value) {
      throw new Error('当前没有活跃的会话')
    }
    try {
      await clearSession(sessionId.value)
      messages.value.splice(0, messages.value.length)
    } catch (err) {
      error.value = err.message
      throw new Error(err.message || '清除历史失败，请稍后重试')
    }
  }

  /**
   * 删除会话
   */
  async function removeSession(id) {
    try {
      await deleteSession(id)
      if (id === sessionId.value) {
        sessionId.value = null
        messages.value.splice(0, messages.value.length)
        localStorage.removeItem(STORAGE_KEY_SESSION)
      }
      await loadSessions({ force: true })
    } catch (err) {
      error.value = err.message
      throw new Error(err.message || '删除会话失败，请稍后重试')
    }
  }

  // ==================== 模型管理 ====================

  /**
   * 切换模型
   */
  async function setModel(modelId) {
    try {
      const result = await switchModel(modelId)
      const data = unwrap(result)
      currentModel.value = data.currentModel || modelId
      return result
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  // ==================== 工具方法 ====================

  function setSessionId(id) {
    sessionId.value = id
    if (id) {
      localStorage.setItem(STORAGE_KEY_SESSION, id)
    } else {
      localStorage.removeItem(STORAGE_KEY_SESSION)
    }
  }

  function clearMessages() {
    messages.value.splice(0, messages.value.length)
  }

  function reset() {
    sessionId.value = null
    messages.value.splice(0, messages.value.length)
    error.value = null
    isLoading.value = false
  }

  function clearError() {
    error.value = null
  }

  return {
    // 状态
    sessionId,
    messages,
    sessions,
    isLoading,
    error,
    currentModel,
    // 计算属性
    hasError,
    // 会话管理
    initSession,
    restoreSession,
    loadSessionMessages,
    loadSessions,
    createNewSession,
    startNewSession,
    selectSession,
    // V2.16.0 T4：标题升级延迟刷新
    scheduleSessionListRefresh,
    cancelSessionListRefresh,
    // 消息
    sendUserMessage,
    // V2.17.2/C11：停止生成
    stopGeneration,
    // 会话操作
    clearHistory,
    removeSession,
    // 模型
    setModel,
    // 工具
    setSessionId,
    clearMessages,
    reset,
    clearError
  }
})
