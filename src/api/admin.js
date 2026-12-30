// V3.0.0 UI 重构 Phase 1：管理控制台 API（调度等）
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('auth-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
api.interceptors.response.use(r => r.data, e => Promise.reject(e))

// ===== 定时调度（schedules:manage）=====
export const listSchedules = () => api.get('/schedules')
export const createSchedule = (payload) => api.post('/schedules', payload)
export const updateSchedule = (id, payload) => api.put(`/schedules/${id}`, payload)
export const scheduleRuns = (id) => api.get(`/schedules/${id}/runs`)

// ===== 自主 Bot（R10）：触发器/触发/收件箱 =====
export const listBotTriggers = (botId) => api.get(`/agent/bots/${botId}/triggers`)
export const createBotTrigger = (botId, payload) => api.post(`/agent/bots/${botId}/triggers`, payload)
export const deleteBotTrigger = (triggerId) => api.delete(`/agent/bots/triggers/${triggerId}`)
export const toggleBotTrigger = (triggerId, action) => api.post(`/agent/bots/triggers/${triggerId}/${action}`)
export const invokeBot = (botId, task) => api.post(`/agent/bots/${botId}/invoke`, { task })
export const listBotInbox = (agentId, status) => api.get(`/agent/bots/${agentId}/inbox`, { params: status ? { status } : {} })
export const deliverBotInbox = (agentId, content) => api.post(`/agent/bots/${agentId}/inbox`, { content })
// Agent 定义列表（Bot 管理页筛 role='bot'）
export const listAgentDefinitions = () => api.get('/agent/definitions')
