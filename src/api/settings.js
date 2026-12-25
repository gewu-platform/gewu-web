// T3 前端：api/settings.js（模型配置中心 API 封装，对齐既有 api 文件风格）
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器 - 添加认证 token（对齐 chat.js）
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

// 响应拦截器 - 统一错误提示（对齐 chat.js）
api.interceptors.response.use(
  response => response.data,
  error => {
    const msg = error.response?.data?.message || error.message || '请求失败'
    console.error('[Gewu] 响应错误:', msg)
    return Promise.reject(new Error(msg))
  }
)

/**
 * 模型配置中心 API（T3）
 */
export function listProviders() {
  return api.get('/settings/providers')
}

export function createProvider(data) {
  return api.post('/settings/providers', data)
}

export function updateProvider(id, data) {
  return api.post(`/settings/providers/${id}`, data)
}

export function deleteProvider(id) {
  return api.delete(`/settings/providers/${id}`)
}

export function activateProvider(id) {
  return api.post(`/settings/providers/${id}/activate`)
}

export function testProvider(id) {
  return api.post(`/settings/providers/${id}/test`, {})
}

/**
 * V2.24.0：内置目录预填——按模型 ref 匹配 capabilities 预填值
 */
export function resolveModelCatalog(ref) {
  return api.get('/settings/catalog/resolve', { params: { ref } })
}

/**
 * V2.24.0：供应商 /v1/models 目录同步（返回逐条预填视图）
 */
export function syncProviderCatalog(id) {
  return api.post(`/settings/providers/${id}/sync-catalog`, {})
}


// ==================== V2.0.0 R2 公共 Skill 库 ====================

/** Skill 库列表（目录扫描产物，只读展示） */
export function listSkills() {
  return api.get('/settings/skills')
}

/** 手动重扫目录（增删 SKILL.md 后生效） */
export function rescanSkills() {
  return api.post('/settings/skills/rescan', {})
}


// ==================== V2.0.0 R3 插件仓库 ====================

/** 插件清单（内置样例自动灌入） */
export function listPlugins() {
  return api.get('/settings/plugins')
}

/** 新增自定义插件条目 */
export function createPlugin(data) {
  return api.post('/settings/plugins', data)
}

/** 一键安装（登记进 mcp_server 并桥接工具） */
export function installPlugin(id) {
  return api.post(`/settings/plugins/${id}/install`, {})
}

/** 卸载（删除登记并断开桥接） */
export function uninstallPlugin(id) {
  return api.post(`/settings/plugins/${id}/uninstall`, {})
}

/** V2.8.0 R3/T3.2：运行时重连（enable 桥接 + 工具刷新） */
export function reconnectPlugin(id) {
  return api.post(`/settings/plugins/${id}/reconnect`, {})
}

/** 删除条目（内置不可删，已安装需先卸载） */
export function deletePlugin(id) {
  return api.delete(`/settings/plugins/${id}`)
}


/** 查看当前生效的 Skill 目录（含是否可读） */
export function getSkillsDir() {
  return api.get('/settings/skills/dir')
}

/** 运行时切换 Skill 目录并立即重扫（仅内存态，重启回退到配置值） */
export function setSkillsDir(dir) {
  return api.post('/settings/skills/dir', { dir })
}


/** V2.21.0/C2.3：审计日志查询（ADMIN；支持 actor/action/targetType/时间区间筛选） */
export function listAuditLogs(params = {}) {
  return api.get('/settings/audit-logs', { params })
}
