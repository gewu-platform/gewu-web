import api from './chat'

/**
 * 获取监控统计（今日）
 */
export function getMonitorStats() {
  return api.get('/monitor/stats')
}

/**
 * 分页查询调用日志
 * @param {Object} data - { page, size, modelName?, status?, startDate?, endDate? }
 */
export function getCallLogs(data) {
  return api.get('/monitor/logs', { params: data })
}

/**
 * 模型使用排行（今日）
 */
export function getModelRanking() {
  return api.get('/monitor/models')
}

/**
 * T6 用量报表（view=day|user|agent，days 近 N 天）
 */
export function getUsageReport(params) {
  return api.get('/monitor/usage/report', { params })
}

/**
 * V2.22.0 TC1：个人中心本人口径用量（按日 + 当日配额快照；服务端强制 userId=自己）
 */
export function getSelfUsage(days) {
  return api.get('/monitor/usage/self', { params: { days } })
}
