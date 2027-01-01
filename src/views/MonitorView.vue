<template>
  <div class="monitor-view">
    <div class="monitor-shell">
      <div class="monitor-scroll" ref="scrollRef">

        <!-- 顶部统计卡片：V2.22.0 TC3——仅 ADMIN（数据源 /monitor/stats 管理员口径） -->
        <div class="stats-row" v-if="authStore.isAdmin">
          <div class="stat-card" v-for="stat in statsCards" :key="stat.label">
            <div class="stat-icon" :style="`background: ${stat.color}15; color: ${stat.color}`">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" v-html="stat.icon" />
            </div>
            <div class="stat-info">
              <span class="stat-label">{{ stat.label }}</span>
              <span class="stat-value">{{ getStatValue(stat) }}</span>
            </div>
          </div>
        </div>

        <!-- 24 小时调用分布：TC3 仅 ADMIN（数据源自 stats） -->
        <section class="monitor-section" v-if="authStore.isAdmin">
          <div class="section-heading">
            <div class="section-icon tone-accent">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
            </div>
            <div>
              <h2 class="section-title">{{ $t('monitor.hours.title') }}</h2>
              <p class="section-desc">{{ $t('monitor.hours.desc') }}</p>
            </div>
          </div>

          <div class="hourly-chart">
            <div class="bar-area">
              <div
                v-for="h in hourlyDistribution"
                :key="h.hour"
                class="bar-col"
                :title="$t('monitor.hours.tip', { h: h.hour, n: h.callCount })"
              >
                <div class="bar-track" role="img" :aria-label="$t('monitor.hours.tip', { h: h.hour, n: h.callCount })">
                  <div
                    class="bar-fill"
                    :style="{ height: barHeight(h.callCount) }"
                  ></div>
                </div>
                <span class="bar-label">{{ h.hour }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 模型排行：TC3 仅 ADMIN（数据源 /monitor/models） -->
        <section class="monitor-section" v-if="authStore.isAdmin">
          <div class="section-heading">
            <div class="section-icon tone-accent">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>
              </svg>
            </div>
            <div>
              <h2 class="section-title">{{ $t('monitor.ranking.title') }}</h2>
              <p class="section-desc">{{ $t('monitor.ranking.desc') }}</p>
            </div>
          </div>

          <div class="ranking-table">
            <div class="ranking-header">
              <span class="rank-col">#</span>
              <span class="name-col">{{ $t('monitor.ranking.colModel') }}</span>
              <span class="count-col">{{ $t('monitor.ranking.colCalls') }}</span>
              <span class="token-col">{{ $t('monitor.ranking.colTokens') }}</span>
              <span class="cost-col">{{ $t('monitor.ranking.colCost') }}</span>
            </div>
            <div
              v-for="(item, index) in modelRanking"
              :key="item.modelName"
              class="ranking-row"
            >
              <span class="rank-col">
                <span class="rank-badge" :class="`rank-${index + 1}`">{{ index + 1 }}</span>
              </span>
              <span class="name-col">{{ item.modelName }}</span>
              <span class="count-col">{{ item.callCount }}</span>
              <span class="token-col">{{ formatTokens(item.totalTokens) }}</span>
              <span class="cost-col">{{ item.totalCost?.toFixed(4) || '0.0000' }}</span>
            </div>
            <EmptyState
              v-if="modelRanking.length === 0"
              icon="chart"
              :title="$t('empty.title')"
              :desc="$t('monitor.ranking.empty')"
            />
          </div>
        </section>

        <!-- T6 用量报表 -->
      <div class="monitor-section">
        <div class="section-heading">
          <div class="section-icon tone-accent"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg></div>
          <div>
            <h2 class="section-title">{{ $t('monitor.usage.title') }}</h2>
            <p class="section-desc">{{ $t('monitor.usage.desc', { n: usageDays }) }}</p>
          </div>
          <div class="usage-controls">
            <select v-model="usageView" class="usage-select" @change="loadUsageReport">
              <option value="day">{{ $t('monitor.usage.byDay') }}</option>
              <option value="user">{{ $t('monitor.usage.byUser') }}</option>
              <option value="agent">{{ $t('monitor.usage.byAgent') }}</option>
            </select>
            <select v-model.number="usageDays" class="usage-select" @change="loadUsageReport">
              <option :value="7">{{ $t('monitor.usage.d7') }}</option>
              <option :value="14">{{ $t('monitor.usage.d14') }}</option>
              <option :value="30">{{ $t('monitor.usage.d30') }}</option>
            </select>
          </div>
        </div>
        <table class="usage-table">
          <thead>
            <tr>
              <th>{{ usageView === 'day' ? $t('monitor.usage.colDate') : (usageView === 'user' ? $t('monitor.usage.colUser') : $t('monitor.usage.colAgent')) }}</th>
              <th>{{ $t('monitor.usage.colCalls') }}</th>
              <th>{{ $t('monitor.usage.colIn') }}</th>
              <th>{{ $t('monitor.usage.colOut') }}</th>
              <th>{{ $t('monitor.usage.colTotal') }}</th>
              <th>{{ $t('monitor.usage.colCost') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in usageRows" :key="row.groupKey">
              <td>{{ row.label || row.groupKey }}</td>
              <td>{{ row.callCount }}</td>
              <td>{{ fmt(row.inputTokens) }}</td>
              <td>{{ fmt(row.outputTokens) }}</td>
              <td class="usage-strong">{{ fmt(row.totalTokens) }}</td>
              <td>{{ row.totalCost != null ? Number(row.totalCost).toFixed(4) : '-' }}</td>
            </tr>
            <tr v-if="usageRows.length === 0">
              <td colspan="6">
                <EmptyState
                  icon="chart"
                  :title="$t('empty.title')"
                  :desc="$t('monitor.usage.empty')"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 调用日志 -->
        <section class="monitor-section">
          <div class="section-heading">
            <div class="section-icon tone-success">
              <DocIcon variant="lines" />
            </div>
            <div>
              <h2 class="section-title">{{ $t('monitor.logs.title') }}</h2>
              <p class="section-desc">{{ $t('monitor.logs.desc') }}</p>
            </div>
          </div>

          <!-- 筛选栏 -->
          <div class="filter-bar">
            <select v-model="query.modelName" class="filter-select" @change="loadLogs">
              <option :value="null">{{ $t('monitor.logs.allModels') }}</option>
              <option v-for="m in modelNames" :key="m" :value="m">{{ m }}</option>
            </select>
            <select v-model="query.status" class="filter-select" @change="loadLogs">
              <option :value="null">{{ $t('monitor.logs.allStatus') }}</option>
              <option value="success">{{ $t('monitor.logs.success') }}</option>
              <option value="error">{{ $t('monitor.logs.failed') }}</option>
              <option value="timeout">{{ $t('monitor.logs.timeout') }}</option>
            </select>
            <a-date-picker
              v-model:value="query.startDate"
              value-format="YYYY-MM-DD"
              class="filter-date"
              :placeholder="$t('monitor.logs.startDate')"
              @change="loadLogs"
            />
            <a-date-picker
              v-model:value="query.endDate"
              value-format="YYYY-MM-DD"
              class="filter-date"
              :placeholder="$t('monitor.logs.endDate')"
              @change="loadLogs"
            />
          </div>

          <div class="log-table">
            <div class="log-header">
              <span class="log-col col-time">{{ $t('monitor.logs.colTime') }}</span>
              <span class="log-col col-model">{{ $t('monitor.logs.colModel') }}</span>
              <span class="log-col col-status">{{ $t('monitor.logs.colStatus') }}</span>
              <span class="log-col col-tokens">Tokens</span>
              <span class="log-col col-latency">{{ $t('monitor.logs.colLatency') }}</span>
              <span class="log-col col-cost">{{ $t('monitor.logs.colCost') }}</span>
            </div>
            <div
              v-for="log in logs"
              :key="log.id"
              class="log-row"
              :class="log.status"
            >
              <span class="log-col col-time">{{ formatTime(log.createTime) }}</span>
              <span class="log-col col-model">{{ log.modelName }}</span>
              <span class="log-col col-status">
                <span class="status-badge" :class="log.status">
                  {{ statusLabel(log.status) }}
                </span>
              </span>
              <span class="log-col col-tokens">{{ log.totalTokens ? formatTokens(log.totalTokens) : '-' }}</span>
              <span class="log-col col-latency">{{ log.latency != null ? log.latency + 'ms' : '-' }}</span>
              <span class="log-col col-cost">{{ log.cost != null ? formatCost(log.cost) : '-' }}</span>
            </div>
            <GEmpty v-if="logs.length === 0" :title="$t('monitor.logs.empty')" />
          </div>

          <!-- 分页 -->
          <div class="pagination-bar">
            <GButton variant="secondary" size="sm" :disabled="query.page <= 1" @click="query.page--; loadLogs()">{{ $t('monitor.logs.prev') }}</GButton>
            <span class="page-info">{{ $t('monitor.logs.pageInfo', { p: query.page, m: totalPages, t: total }) }}</span>
            <GButton variant="secondary" size="sm" :disabled="query.page >= totalPages" @click="query.page++; loadLogs()">{{ $t('monitor.logs.next') }}</GButton>
          </div>
        </section>

      </div>
    </div>
  </div>
</template>

<script setup>

const { t } = useI18n()
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { MODULE_COLORS } from '@/design/palette'
import DocIcon from '@/components/icons/DocIcon.vue'
import GButton from '@/components/ui/GButton.vue'
import EmptyState from '@/components/EmptyState.vue'
import { message } from 'ant-design-vue'
import { getMonitorStats, getCallLogs, getUsageReport } from '@/api/monitor'
import { useAuthStore } from '@/stores/auth'
// V3.0.1 B3.1/B3.2：时间双格式 + 数字缩写单源（本页不再手拼 substring/toFixed）
import { formatTime } from '@/utils/datetime'
import { formatTokens, formatCost } from '@/utils/format'

const authStore = useAuthStore()

const loading = ref(false)
const stats = ref(null)
const logs = ref([])
const total = ref(0)

const query = reactive({
  page: 1,
  size: 20,
  modelName: null,
  status: null,
  startDate: null,
  endDate: null
})

const statsCards = computed(() => [
  { label: t('monitor.stats.todayCalls'), icon: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', color: MODULE_COLORS.statCalls, key: 'todayCalls' },
  { label: t('monitor.stats.todayTokens'), icon: '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>', color: MODULE_COLORS.statTokens, key: 'todayTokens' },
  { label: t('monitor.stats.todayCost'), icon: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', color: MODULE_COLORS.statCost, key: 'todayCost' },
  { label: t('monitor.stats.avgLatency'), icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', color: MODULE_COLORS.statLatency, key: 'avgLatency' }
])

const modelRanking = computed(() => stats.value?.topModels || [])
const hourlyDistribution = computed(() => stats.value?.hourlyDistribution || [])
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / query.size)))

// 日志里出现过的模型名（筛选用）
const modelNames = computed(() => {
  const names = new Set()
  for (const m of modelRanking.value) {
    if (m.modelName) names.add(m.modelName)
  }
  return [...names]
})

// V3.0.1 B3.2：formatTokens/formatCost 迁至 utils/format.js 单源（本页 import）

function getStatValue(card) {
  if (!stats.value) return '-'
  const raw = stats.value[card.key]
  if (raw == null) return '-'
  if (card.key === 'todayCost') return '¥' + formatCost(raw)
  if (card.key === 'avgLatency') return Math.round(raw) + 'ms'
  if (card.key === 'todayTokens') return formatTokens(raw)
  return raw
}

function barHeight(count) {
  if (!count) return '0%'
  const max = Math.max(...hourlyDistribution.value.map(h => h.callCount || 0), 1)
  return Math.max(4, Math.round((count / max) * 100)) + '%'
}

// V3.0.1 B3.1：时间列迁至 utils/datetime.js 单源（原 T 截断手拼已删）

function statusLabel(s) {
  return { success: t('monitor.logs.success'), error: t('monitor.logs.failed'), timeout: t('monitor.logs.timeout') }[s] || s
}

async function loadStats() {
  try {
    const res = await getMonitorStats()
    if (res.code === 200 && res.data) {
      stats.value = res.data
    }
  } catch (err) {
    if (!err.isAuthError) message.error(t('monitor.msgs.loadFailed') + err.message)
  }
}

async function loadLogs() {
  try {
    const params = {
      page: query.page,
      size: query.size
    }
    if (query.modelName) params.modelName = query.modelName
    if (query.status) params.status = query.status
    if (query.startDate) params.startDate = query.startDate
    if (query.endDate) params.endDate = query.endDate

    const res = await getCallLogs(params)
    if (res.code === 200 && res.data) {
      logs.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (err) {
    if (!err.isAuthError) message.error(t('monitor.logs.loadFailed') + err.message)
  }
}

// T6 用量报表
const usageView = ref('day')
const usageDays = ref(7)
const usageRows = ref([])
const fmt = (n) => (n == null ? '-' : Number(n).toLocaleString())

async function loadUsageReport() {
  try {
    const res = await getUsageReport({ view: usageView.value, days: usageDays.value })
    const data = res?.data !== undefined ? res.data : res
    usageRows.value = Array.isArray(data) ? data : []
  } catch (e) {
    console.error('[Gewu] 用量报表加载失败:', e)
  }
}

onMounted(async () => {
  loadUsageReport()
  loading.value = true
  try {
    // TC3：stats 为管理员口径，普通用户不请求（403 语义已由前端隐藏入口承担）
    if (authStore.isAdmin) {
      await Promise.all([loadStats(), loadLogs()])
    } else {
      await loadLogs()
    }
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>

/* ---- T6 用量报表 ---- */
.usage-controls { margin-left: auto; display: flex; gap: 8px; }
.usage-select {
  background: var(--bg-secondary, #fff);
  border: 1px solid var(--border-color, var(--border-base));
  border-radius: var(--radius-md); padding: 4px 8px; font-size: var(--text-xs); color: var(--text-primary, var(--text-800));
}
.usage-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.usage-table th { text-align: left; padding: 8px 10px; color: var(--text-secondary, var(--text-secondary)); font-weight: 600; border-bottom: 1px solid var(--border-color, var(--border-base)); }
.usage-table td { padding: 8px 10px; border-bottom: 1px solid var(--border-color, var(--border-low)); color: var(--text-primary, var(--text-800)); }
.usage-strong { font-weight: 600; }

/* ===== 整体 ===== */
.monitor-view {
  height: 100%;
  width: 100%;
  background: var(--bg-tertiary);
  overflow: hidden;
}

.monitor-shell {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.monitor-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  width: 100%;
}

/* ===== 统计卡片行 ===== */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px;
  background: var(--bg-secondary);
  border-radius: var(--radius-mdlg);
  border: 1px solid rgba(var(--accent-rgb), 0.05);
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.stat-card:hover {
  box-shadow: var(--shadow-3);
  transform: translateY(-2px);
}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  svg { width: 22px; height: 22px; }
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.stat-label {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.stat-value {
  font-size: var(--text-xl);
  font-weight: 700;
  color: var(--text-900);
  font-variant-numeric: tabular-nums;
}

/* ===== 区块 ===== */
.monitor-section {
  background: var(--bg-secondary);
  border: 1px solid rgba(var(--accent-rgb), 0.05);
  border-radius: var(--radius-xl);
  padding: 20px 24px;
  margin-bottom: 20px;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.section-icon {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  /* V2.13.2 UI 统一：色块白图标 → 软色底 + 语义色描边（与全站 Lucide 线性风格一致） */
  flex-shrink: 0;

  svg { width: 19px; height: 19px; }
  &.tone-accent { background: var(--accent-soft); color: var(--accent-text); }
  &.tone-success { background: var(--success-soft); color: var(--success-text); }
  &.tone-warning { background: var(--warning-soft); color: var(--warning-text); }
}

.section-title {
  font-size: var(--text-md);
  font-weight: 700;
  color: var(--text-900);
  margin: 0;
  overflow-wrap: break-word;
  min-width: 0;
}

.section-desc {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
  margin: 2px 0 0;
}

.empty-hint {
  padding: 28px 0;
  text-align: center;
  color: var(--text-tertiary);
  font-size: var(--text-sm);
}

/* ===== 24 小时分布图 ===== */
.hourly-chart {
  padding: 8px 0;
}

.bar-area {
  display: grid;
  grid-template-columns: repeat(24, 1fr);
  gap: 4px;
  align-items: end;
}

.bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.bar-track {
  width: 100%;
  height: 96px;
  display: flex;
  align-items: flex-end;
  background: var(--bg-primary);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.bar-fill {
  width: 100%;
  min-height: 2px;
  background: linear-gradient(180deg, var(--accent-400), var(--accent-600));
  border-radius: var(--radius-sm) 6px 0 0;
  /* V2.13.1 UI 修复轮：禁 animate height（Floor 10a）——用 transform scaleY 替代 */
  transform-origin: bottom;
  transition: transform 0.4s ease;
}

.bar-label {
  font-size: 10px;
  color: var(--text-tertiary);
}

/* ===== 模型排行 ===== */
.ranking-table {
  border: 1px solid var(--border-base);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.ranking-header,
.ranking-row {
  display: grid;
  grid-template-columns: 48px 1fr 100px 110px 110px;
  align-items: center;
  padding: 0 16px;
}

.ranking-header {
  background: var(--bg-primary);
  font-size: var(--text-xs);
  color: var(--text-secondary);
  height: 40px;
}

.ranking-row {
  height: 46px;
  border-top: 1px solid var(--border-low);
  font-size: var(--text-sm);
  color: var(--text-700);
  transition: background 0.15s ease;

  &:hover { background: var(--bg-primary); }
}

.rank-col { text-align: center; }
.name-col { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.count-col, .token-col, .cost-col { text-align: right; font-variant-numeric: tabular-nums; }

.rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 7px;
  font-size: var(--text-xs);
  font-weight: 700;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.rank-1 { background: linear-gradient(135deg, var(--warning), var(--warning-strong)); color: var(--paper, #FFFFFF); }
.rank-2 { background: linear-gradient(135deg, var(--text-tertiary), var(--text-secondary)); color: var(--paper, #FFFFFF); }
.rank-3 { background: linear-gradient(135deg, var(--warning), var(--warning-strong, #B45309)); color: var(--paper, #FFFFFF); }

/* ===== 调用日志 ===== */
.filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.filter-select,
.filter-date {
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--border-base);
  border-radius: var(--radius-semilg);
  background: var(--bg-secondary);
  font-size: var(--text-sm);
  color: var(--text-700);
  outline: none;
  transition: border-color 0.2s ease;

  &:focus { border-color: rgba(var(--accent-rgb), 0.5); }
}

/* V3.0.1 B3.4：a-date-picker 尺寸对齐手选条（宽 150px，与 32px 高度对齐） */
.filter-bar .ant-picker {
  width: 150px;
  height: 32px;
  border-radius: var(--radius-semilg);
  background: var(--bg-secondary);
}

.log-table {
  border: 1px solid var(--border-base);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.log-header,
.log-row {
  display: grid;
  grid-template-columns: 150px 1fr 76px 90px 90px 90px;
  align-items: center;
  padding: 0 16px;
}

.log-header {
  background: var(--bg-primary);
  font-size: var(--text-xs);
  color: var(--text-secondary);
  height: 40px;
}

.log-row {
  height: 44px;
  border-top: 1px solid var(--border-low);
  font-size: var(--text-sm);
  color: var(--text-700);
  transition: background 0.15s ease;

  &:hover { background: var(--bg-primary); }
  &.error .col-time { box-shadow: inset 3px 0 0 var(--danger); }
  &.timeout .col-time { box-shadow: inset 3px 0 0 var(--warning); }
}

.col-time { font-variant-numeric: tabular-nums; color: var(--text-secondary); }
.col-model { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.col-tokens, .col-latency, .col-cost { text-align: right; font-variant-numeric: tabular-nums; }

.status-badge {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 9px;
  border-radius: 999px;
  font-size: var(--text-2xs);
  font-weight: 600;

  &.success { background: rgba(var(--success-rgb), 0.12); color: var(--success-text); }
  &.error { background: rgba(var(--danger-rgb), 0.12); color: var(--danger-text); }
  &.timeout { background: rgba(var(--warning-rgb), 0.14); color: var(--warning-strong, #B45309); }
}

/* ===== 分页 ===== */
.pagination-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  margin-top: 14px;
}

.page-info {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* ===== 响应式 ===== */
@media (max-width: 1100px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); }
  .log-header, .log-row { grid-template-columns: 130px 1fr 70px 80px 80px 80px; }
}

@media (max-width: 720px) {
  .stats-row { grid-template-columns: 1fr; }
}
</style>
