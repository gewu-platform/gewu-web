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
