// V2.11.0 R4 T4.4 前端：长期记忆管理 API（对齐既有 api 文件风格）
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器 - 添加认证 token（对齐 settings.js）
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('auth-token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    console.error('[Gewu] 请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器 - 统一错误提示（对齐 settings.js）
api.interceptors.response.use(
  response => response.data,
  error => {
    const msg = error.response?.data?.message || error.message || '请求失败'
    console.error('[Gewu] 响应错误:', msg)
    return Promise.reject(new Error(msg))
  }
)

/**
 * 本人记忆条目列表（category/enabled 可选过滤，按 createTime 倒序）
 * @param {Object} params - { category?, enabled? }
 */
export function listMemoryEntries(params) {
  return api.get('/memory/entries', { params })
}

/**
 * 手动新增记忆条目（source 服务端固定 manual）
 * @param {Object} data - { content, category: 'fact'|'preference'|'decision', agentId?, sessionId? }
 */
export function createMemoryEntry(data) {
  return api.post('/memory/entries', data)
}

/**
 * 删除本人记忆条目（非本人 id 返回 404）
 * @param {number|string} id
 */
export function deleteMemoryEntry(id) {
  return api.delete(`/memory/entries/${id}`)
}
