// V3.0.0 企业化（enterprise 分支）：租户/计费/工具配额/Agent 授权管理 API 封装
// 后端：/api/billing/*（R1/R4/R5）+ /api/agent/grants/*（R9）
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('auth-token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  // V3.0.0：租户视角代访头 + 只读拦截（同 api/chat.js）
  const tenantOverride = sessionStorage.getItem('admin-tenant-override')
  if (tenantOverride && config.headers['X-Tenant-Id'] === undefined) {
    config.headers['X-Tenant-Id'] = tenantOverride
  }
  const readonly = sessionStorage.getItem('tenant-console-readonly')
  if (readonly && config.method && !['get', 'head', 'options'].includes(String(config.method).toLowerCase())) {
    return Promise.reject(new Error('租户视角仅支持查询/导出，不可新增或编辑'))
  }
  return config
})

api.interceptors.response.use(response => response.data, error => Promise.reject(error))

// ===== 计量计费（R1）=====
export const getBillingBalance = () => api.get('/billing/balance')
export const getBillingRecords = (params = {}) => api.get('/billing/records', { params })

// ===== 企业管理面（R4）=====
export const listTenants = () => api.get('/billing/tenants')
export const createTenant = (payload) => api.post('/billing/tenants', payload)
export const setTenantStatus = (id, action) => api.post(`/billing/tenants/${id}/${action}`)
export const rechargeTenant = (id, amount) => api.post(`/billing/tenants/${id}/recharge`, { amount })
export const statsByModel = (params = {}) => api.get('/billing/stats/by-model', { params })
export const statsByDay = (params = {}) => api.get('/billing/stats/by-day', { params })
export const pricingAlerts = () => api.get('/billing/pricing-alerts')

// ===== 租户级工具配额（R5/T5.4）=====
export const listToolQuotas = (tenantId) => api.get('/billing/tool-quotas', { params: tenantId ? { tenantId } : {} })
export const upsertToolQuota = (payload) => api.put('/billing/tool-quotas', payload)

// ===== Agent 授权治理（R9）=====
export const getGrantState = (agentId) => api.get(`/agent/grants/state/${agentId}`)
export const requestGrant = (agentId, note) => api.post(`/agent/grants/request/${agentId}`, { note })
export const listPendingGrants = () => api.get('/agent/grants/pending')
export const listGrantsByAgent = (agentId) => api.get(`/agent/grants/agent/${agentId}`)
export const approveGrant = (id) => api.post(`/agent/grants/${id}/approve`, {})
export const rejectGrant = (id, reason) => api.post(`/agent/grants/${id}/reject`, { reason })
export const revokeGrant = (id) => api.post(`/agent/grants/${id}/revoke`, {})

// ===== 治理面（R4.5）：成员管理 / 角色与权限配置 =====
export const listMembers = (tenantId) => api.get('/user/members', { params: tenantId ? { tenantId } : {} })
export const createMember = (payload) => api.post('/user/members', payload)
export const setMemberStatus = (id, action) => api.post(`/user/members/${id}/${action}`)
export const resetMemberPassword = (id, password) => api.post(`/user/members/${id}/reset-password`, { password })
export const assignMemberRoles = (id, roleIds) => api.put(`/user/members/${id}/roles`, { roleIds })
export const listRoles = () => api.get('/roles')
export const listPermissionPoints = () => api.get('/roles/permissions')
export const createRole = (payload) => api.post('/roles', payload)
export const updateRole = (id, payload) => api.put(`/roles/${id}`, payload)
export const deleteRole = (id) => api.delete(`/roles/${id}`)
// ===== 租户模块开通（R4.6）=====
export const listTenantModules = (tenantId) => api.get('/tenant-modules', { params: tenantId ? { tenantId } : {} })
export const toggleTenantModule = (code, action, tenantId) => api.post(`/tenant-modules/${code}/${action}`, null, { params: tenantId ? { tenantId } : {} })