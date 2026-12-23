<template>
  <div class="profile-view">
    <div class="profile-shell">
      <div class="profile-scroll" ref="scrollRef">
        <!-- 页头 -->
        <div class="section-heading">
          <div class="section-icon tone-accent">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <div>
            <h2 class="section-title">{{ $t('profile.title') }}</h2>
            <p class="section-desc">{{ $t('profile.desc') }}</p>
          </div>
        </div>

        <!-- 账户信息（只读；修改走 设置→账户设置） -->
        <section class="profile-section">
          <h3 class="profile-subtitle">{{ $t('profile.account.title') }}</h3>
          <div class="settings-panel">
            <div class="profile-id-grid">
              <div class="profile-id-item">
                <span class="profile-id-label">{{ $t('profile.account.username') }}</span>
                <span class="profile-id-value">{{ authStore.currentUser?.username || '—' }}</span>
              </div>
              <div class="profile-id-item">
                <span class="profile-id-label">{{ $t('profile.account.nickname') }}</span>
                <span class="profile-id-value">{{ authStore.currentUser?.nickname || '—' }}</span>
              </div>
              <div class="profile-id-item">
                <span class="profile-id-label">{{ $t('profile.account.email') }}</span>
                <span class="profile-id-value">{{ authStore.currentUser?.email || '—' }}</span>
              </div>
            </div>
            <p class="profile-hint">{{ $t('profile.account.hint') }}</p>
          </div>
        </section>

        <!-- 指标卡：今日 / 本月 / 近30天 -->
        <section class="profile-section">
          <h3 class="profile-subtitle">{{ $t('profile.usage.title') }}</h3>
          <a-spin :spinning="loading">
            <div class="stats-row">
              <div class="stat-card" v-for="card in statCards" :key="card.label">
                <div class="stat-icon" :style="`color: ${card.color}`">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" v-html="card.icon"></svg>
                </div>
                <div class="stat-meta">
                  <span class="stat-value">{{ card.value }}</span>
                  <span class="stat-label">{{ card.label }}</span>
                </div>
              </div>
            </div>

            <!-- 当日配额余量（配额未启用时不显示进度条，不造假） -->
            <div v-if="quota && quota.enabled" class="quota-card">
              <div class="quota-head">
                <span class="quota-label">{{ $t('profile.quota.today') }}</span>
                <span class="quota-numbers">
                  {{ formatTokens(quota.todayUsed) }} / {{ formatTokens(quota.dailyLimit) }}
                  <span class="quota-remaining">{{ $t('profile.quota.remaining', { n: formatTokens(quota.remaining) }) }}</span>
                </span>
              </div>
              <div class="quota-bar">
                <div class="quota-bar-fill" :class="quotaLevel" :style="{ width: quotaPercent + '%' }"></div>
              </div>
            </div>
            <p v-else class="profile-hint">{{ $t('profile.quota.disabled') }}</p>
          </a-spin>
        </section>

        <!-- 近 30 天明细 -->
        <section class="profile-section">
          <h3 class="profile-subtitle">{{ $t('profile.recent.title') }}</h3>
          <table v-if="dailyRows.length" class="memory-table">
            <thead>
              <tr>
                <th>{{ $t('profile.recent.colDate') }}</th>
                <th>{{ $t('profile.recent.colCalls') }}</th>
                <th>{{ $t('profile.recent.colInput') }}</th>
                <th>{{ $t('profile.recent.colOutput') }}</th>
                <th>{{ $t('profile.recent.colTotal') }}</th>
                <th>{{ $t('profile.recent.colCost') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in dailyRows" :key="row.groupKey">
                <td class="memory-td-time">{{ row.groupKey }}</td>
                <td>{{ row.callCount ?? 0 }}</td>
                <td>{{ formatTokens(row.inputTokens) }}</td>
                <td>{{ formatTokens(row.outputTokens) }}</td>
                <td>{{ formatTokens(row.totalTokens) }}</td>
                <td>¥{{ row.totalCost != null ? Number(row.totalCost).toFixed(4) : '0.0000' }}</td>
              </tr>
            </tbody>
          </table>
          <p v-else class="profile-hint">{{ loading ? $t('common.loading') : $t('profile.recent.empty') }}</p>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
// V2.22.0 TC1：个人中心实页——本人 token 用量（日/月）+ 当日配额余量，只读视图。
// 数据源：GET /api/monitor/usage/self（服务端强制 userId=自己，sec-07 同款口径）。
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { getSelfUsage } from '@/api/monitor'

const { t } = useI18n()
const authStore = useAuthStore()

const loading = ref(false)
const dailyRows = ref([])
const quota = ref(null)

const monthPrefix = computed(() => {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}`
})

const monthRow = computed(() => {
  let calls = 0, input = 0, output = 0, total = 0, cost = 0
  for (const r of dailyRows.value) {
    if (typeof r.groupKey === 'string' && r.groupKey.startsWith(monthPrefix.value)) {
      calls += r.callCount || 0
      input += r.inputTokens || 0
      output += r.outputTokens || 0
      total += r.totalTokens || 0
      cost += Number(r.totalCost) || 0
    }
  }
  return { calls, input, output, total, cost }
})

const todayRow = computed(() => {
  const today = new Date()
  const p = (n) => String(n).padStart(2, '0')
  const key = `${today.getFullYear()}-${p(today.getMonth() + 1)}-${p(today.getDate())}`
  return dailyRows.value.find(r => r.groupKey === key) || null
})

const statCards = computed(() => [
  { label: t('profile.usage.todayTokens'), color: 'var(--accent-text)', value: formatTokens(todayRow.value?.totalTokens) },
  { label: t('profile.usage.monthTokens'), color: 'var(--success)', value: formatTokens(monthRow.value.total) },
  { label: t('profile.usage.monthCalls'), color: 'var(--warning)', value: monthRow.value.calls.toLocaleString() },
  { label: t('profile.usage.monthCost'), color: 'var(--danger-text)', value: '¥' + monthRow.value.cost.toFixed(4) }
])

const quotaPercent = computed(() => {
  if (!quota.value || !quota.value.enabled || !quota.value.dailyLimit) return 0
  return Math.min(100, Math.round((quota.value.todayUsed / quota.value.dailyLimit) * 100))
})

const quotaLevel = computed(() => {
  if (quotaPercent.value >= 90) return 'lvl-danger'
  if (quotaPercent.value >= 70) return 'lvl-warn'
  return 'lvl-ok'
})

function formatTokens(n) {
  if (n == null) return '-'
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}

async function loadSelfUsage() {
  loading.value = true
  try {
    const res = await getSelfUsage(30)
    const d = res && (res.data !== undefined ? res.data : res)
    dailyRows.value = Array.isArray(d?.days) ? d.days : []
    quota.value = d?.quota || null
  } catch (e) {
    console.warn('[Profile] 本人用量加载失败:', e)
    dailyRows.value = []
    quota.value = null
  } finally {
    loading.value = false
  }
}

onMounted(loadSelfUsage)
</script>

<style scoped lang="scss">
.profile-view {
  height: 100%;
  width: 100%;
  background: var(--bg-tertiary);
}

.profile-shell {
  height: 100%;
  display: flex;
  justify-content: center;
}

.profile-scroll {
  width: 100%;
  max-width: 960px;
  padding: 28px 24px;
  overflow-y: auto;
}

.profile-section { margin-bottom: 24px; }

.profile-subtitle {
  font-size: var(--text-md);
  font-weight: 600;
  color: var(--text-800);
  margin: 0 0 12px;
}

.profile-hint {
  font-size: var(--text-sm);
  color: var(--text-500);
  margin: 8px 0 0;
}

.profile-id-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.profile-id-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.profile-id-label {
  font-size: var(--text-xs);
  color: var(--text-500);
}

.profile-id-value {
  font-size: var(--text-base);
  color: var(--text-800);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-base);
  border-radius: var(--radius-lg);
}

.stat-icon {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  svg { width: 22px; height: 22px; display: block; }
}

.stat-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.stat-value {
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--text-800);
}

.stat-label {
  font-size: var(--text-xs);
  color: var(--text-500);
}

.quota-card {
  margin-top: 16px;
  padding: 14px 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-base);
  border-radius: var(--radius-lg);
}

.quota-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.quota-label { font-size: var(--text-sm); color: var(--text-700); font-weight: 600; }

.quota-numbers {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--text-700);
}

.quota-remaining { margin-left: 8px; color: var(--text-500); font-size: var(--text-xs); }

.quota-bar {
  height: 8px;
  border-radius: 999px;
  background: var(--bg-tertiary);
  overflow: hidden;
}

.quota-bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width var(--dur-2) var(--ease-standard);
  &.lvl-ok { background: var(--success); }
  &.lvl-warn { background: var(--warning); }
  &.lvl-danger { background: var(--danger); }
}
</style>
