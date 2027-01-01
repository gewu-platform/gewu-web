<template>
  <div class="admin-overview">
    <GPageHeader :title="$t('admin.overview')" :description="$t('admin.overviewDesc')" />

    <!-- 用量概览：统计卡（借鉴 New API 控制台：指标 + 迷你趋势 + 剩余额度高亮卡） -->
    <div class="admin-overview__usage">
      <div class="admin-overview__usage-grid">
        <div class="usage-card">
          <span class="usage-card__label">{{ $t('admin.stat7dCalls') }}</span>
          <span class="usage-card__value">{{ stats.calls7d }}</span>
          <svg v-if="sparkCalls" class="usage-card__spark" :viewBox="`0 0 100 28`" preserveAspectRatio="none">
            <polyline :points="sparkCalls" fill="none" stroke="var(--accent-500)" stroke-width="2" />
          </svg>
        </div>
        <div class="usage-card">
          <span class="usage-card__label">{{ $t('admin.stat7dCost') }}</span>
          <span class="usage-card__value">{{ stats.cost7d }}</span>
          <svg v-if="sparkCost" class="usage-card__spark" viewBox="0 0 100 28" preserveAspectRatio="none">
            <polyline :points="sparkCost" fill="none" stroke="var(--success)" stroke-width="2" />
          </svg>
        </div>
        <div class="usage-card">
          <span class="usage-card__label">{{ $t('admin.statAgents') }}</span>
          <span class="usage-card__value">{{ stats.agents }}</span>
          <span class="usage-card__hint">{{ $t('admin.statAgentsHint') }}</span>
        </div>
        <div class="usage-card">
          <span class="usage-card__label">{{ $t('admin.statMembers') }}</span>
          <span class="usage-card__value">{{ stats.members }}</span>
          <span class="usage-card__hint">{{ $t('admin.statMembersHint') }}</span>
        </div>
        <div class="usage-card usage-card--highlight">
          <span class="usage-card__label">{{ $t('admin.statBalance') }} <i class="dot" :class="balanceOk ? 'ok' : 'warn'" /></span>
          <span class="usage-card__value usage-card__value--big">{{ stats.balance }}</span>
          <span class="usage-card__hint">{{ $t('admin.statBalanceHint') }}</span>
          <GButton variant="secondary" size="sm" style="margin-top: 10px; align-self: flex-end" @click="rechargeOpen = true">
            {{ $t('settings.enterprise.rechargeBtn') }}
          </GButton>
        </div>
      </div>
    </div>

    <!-- 模块入口 -->
    <h3 class="admin-overview__section-title">{{ $t('admin.modulesTitle') }}</h3>
    <div class="admin-overview__grid">
      <router-link v-for="entry in entries" :key="entry.code" :to="entry.route" class="admin-overview__card">
        <span class="admin-overview__card-name">{{ $t(entry.nameKey) }}</span>
        <span class="admin-overview__card-desc">{{ moduleDesc(entry.code) }}</span>
        <span class="admin-overview__card-route">{{ entry.route }}</span>
      </router-link>
    </div>

    <!-- 最近动态：审计最近 5 条 -->
    <h3 class="admin-overview__section-title" style="margin-top: var(--space-5, 20px)">
      {{ $t('admin.recentTitle') }}
    </h3>
    <GTable :columns="recentColumns" :rows="recentAudit" row-key="id" :loading="recentLoading" compact>
      <template #cell-action="{ row }"><GStatusTag tone="info" :text="row.action" /></template>
      <template #cell-createTime="{ row }">{{ fmt(row.createTime) }}</template>
      <template #cell-success="{ row }">
        <GStatusTag :tone="row.success === 1 ? 'success' : 'danger'"
                    :text="row.success === 1 ? $t('settings.audit.ok') : $t('settings.audit.fail')" />
      </template>
    </GTable>

    <GFormModal
      v-model:open="rechargeOpen"
      v-model:value="rechargeForm"
      :title="$t('settings.enterprise.rechargeTitle')"
      :fields="rechargeFields"
      :ok-text="$t('settings.enterprise.rechargeBtn')"
      @ok="onRecharge"
    />
  </div>
</template>

<script setup>
/**
 * AdminOverview — 管理控制台概览（Phase 3，借鉴 New API 控制台）：
 * 用量统计卡（含迷你趋势线）+ 剩余额度高亮卡（充值 CTA）+ 模块入口 + 最近动态。
 */
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message } from 'ant-design-vue'
import GPageHeader from '@/components/ui/GPageHeader.vue'
import GStatCard from '@/components/ui/GStatCard.vue'
import GStatusTag from '@/components/ui/GStatusTag.vue'
import GTable from '@/components/ui/GTable.vue'
import GButton from '@/components/ui/GButton.vue'
import GFormModal from '@/components/ui/GFormModal.vue'
import { ADMIN_MODULES, isEntryVisible } from '@/design/modules'
import { useAuthStore } from '@/stores/auth'
import { listTenants, listMembers, getBillingBalance, statsByDay, rechargeTenant } from '@/api/enterprise'
import { listAgentDefinitions, listSchedules } from '@/api/admin'
import { listAuditLogs } from '@/api/settings'
// V3.0.1 B3.1：时间列单源（fmt 保留为模板兼容别名，实现委托 datetime 工具）
import { formatTime as fmt } from '@/utils/datetime'

const { t } = useI18n()
const authStore = useAuthStore()

const stats = reactive({
  calls7d: '-', cost7d: '-', balance: '-',
  agents: '-', members: '-', schedules: '-'
})
const byDayRows = ref([])
const recentAudit = ref([])
const recentLoading = ref(false)
const rechargeOpen = ref(false)
const rechargeForm = ref({ amount: 100 })

const user = computed(() => authStore.user || {})
const userName = computed(() => user.value.username || '-')
const myTenantId = computed(() => (user.value.tenantId ?? 1))

const rechargeFields = computed(() => [
  { key: 'amount', label: t('settings.enterprise.rechargeHint'), type: 'number', min: 0.01, step: 10, required: true }
])

const recentColumns = computed(() => [
  { key: 'createTime', title: t('settings.audit.colTime'), width: '160px' },
  { key: 'action', title: t('settings.audit.colAction') },
  { key: 'target', title: t('settings.audit.colTarget') },
  { key: 'success', title: t('settings.audit.colStatus'), width: '80px' }
])

/** 迷你趋势线（byDay 数据 → polyline points） */
function spark(rows, field) {
  const vals = rows.map(r => Number(r[field] ?? 0))
  if (vals.length < 2) return ''
  const max = Math.max(...vals, 1)
  return vals.map((v, i) =>
    `${(i / (vals.length - 1)) * 100},${26 - (v / max) * 24}`).join(' ')
}
const sparkCalls = computed(() => spark(byDayRows.value, 'calls'))
const sparkCost = computed(() => spark(byDayRows.value, 'cost'))

const balanceOk = computed(() => {
  const n = Number(stats.balance)
  return Number.isFinite(n) ? n > 0 : true
})

// fmt 已由 utils/datetime.formatTime 以别名导入（原 T 截断手拼已删）

function moduleDesc(code) {
  const key = {
    agent: 'admin.descAgent', bot: 'admin.descBot', models: 'admin.descModels',
    schedules: 'admin.descSchedules', enterprise: 'admin.descEnterprise',
    members: 'admin.descMembers', roles: 'admin.descRoles',
    grants: 'admin.descGrants', audit: 'admin.descAudit'
  }[code]
  return key ? t(key) : ''
}

const entries = computed(() =>
  ADMIN_MODULES.filter(e => e.code !== 'overview' && isEntryVisible(e, authStore)))

onMounted(async () => {
  recentLoading.value = true
  const jobs = [
    listAgentDefinitions().then(r => { stats.agents = (r.data || []).length }).catch(() => {}),
    listMembers().then(r => { stats.members = (r.data || []).length }).catch(() => {}),
    listSchedules().then(r => { stats.schedules = (r.data || []).length }).catch(() => {}),
    getBillingBalance().then(r => {
      const d = r.data || {}
      stats.balance = d.balance ?? d.amount ?? '-'
    }).catch(() => {}),
    statsByDay({ days: 7 }).then(r => {
      byDayRows.value = r.data || []
      stats.calls7d = byDayRows.value.reduce((s, x) => s + Number(x.calls ?? 0), 0)
      stats.cost7d = byDayRows.value.reduce((s, x) => s + Number(x.cost ?? 0), 0).toFixed(4)
    }).catch(() => {}),
    listAuditLogs({}).then(r => {
      let d = r && (r.data !== undefined ? r.data : r)
      recentAudit.value = (Array.isArray(d) ? d : []).slice(0, 5)
    }).catch(() => {})  ]
  await Promise.all(jobs)
  recentLoading.value = false
})

async function onRecharge(form) {
  try {
    await rechargeTenant(myTenantId.value, Number(form.amount))
    message.success(t('settings.enterprise.recharged'))
    rechargeOpen.value = false
    const r = await getBillingBalance()
    stats.balance = (r.data || {}).balance ?? '-'
  } catch (e) {
    message.error(e.response?.data?.message || e.message)
  }
}
</script>

<style scoped>
/* 用量概览：4 统计卡 + 1 高亮卡（New API 控制台式） */
.admin-overview__usage {
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  margin-bottom: var(--space-5, 20px);
}
.admin-overview__usage-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)) 260px;
  gap: var(--space-3);
}
.usage-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: var(--space-3);
  border: 1px solid var(--border-low);
  border-radius: var(--radius-md);
  min-width: 0;
  background: var(--bg-primary);
}
.usage-card__label { font-size: 12px; color: var(--text-500); }
.usage-card__value {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-900);
  font-variant-numeric: tabular-nums;
}
.usage-card__value--big { color: var(--accent-600); }
.usage-card__hint { font-size: 12px; color: var(--text-500); }
.usage-card__spark { width: 100%; height: 28px; margin-top: 4px; }
.usage-card--highlight {
  background: linear-gradient(180deg, var(--accent-a1), transparent), var(--bg-primary);
  border-color: var(--accent-300, var(--accent-500));
}
.dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-left: 4px; }
.dot.ok { background: var(--success); }
.dot.warn { background: var(--warning); }

.admin-overview__section-title {
  margin: 0 0 var(--space-2);
  font-size: 14px;
  font-weight: 600;
  color: var(--text-900);
}
.admin-overview__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--space-3);
}
.admin-overview__card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: var(--space-4);
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  text-decoration: none;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.admin-overview__card:hover { border-color: var(--accent-500); background: var(--accent-a1); }
.admin-overview__card:focus-visible { outline: 2px solid var(--accent-600); outline-offset: 1px; }
.admin-overview__card-name { font-size: 14px; font-weight: 600; color: var(--text-900); }
.admin-overview__card-desc { font-size: 12px; color: var(--text-500); line-height: 1.5; }
.admin-overview__card-route { font-size: 11px; color: var(--text-400, var(--text-500)); }
</style>
