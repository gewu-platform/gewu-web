<template>
  <!-- V2.11.0 前端：子代理运行组（assistant 消息内嵌）
       数据源 = SSE 生命周期事件（subagent_started/running/completed/failed），runId 串联；
       后端字段缺省即隐藏（无 task 摘要显示占位破折号，不造假数据）。风格对齐 V2.9.1 run 卡（V2.7.0 令牌体系）。 -->
  <div class="subagent-group">
    <!-- 运行中：spinner + workerAgentId + task 摘要 + 实时耗时（startedAt 起计） -->
    <div v-for="run in runningRuns" :key="run.runId" class="sa-row sa-live">
      <span class="sa-spinner" aria-hidden="true"></span>
      <span class="sa-worker">{{ run.workerAgentId || t('chat.fusion.subagent.unknownWorker') }}</span>
      <span class="sa-task" :title="run.task || ''">{{ run.task || t('chat.fusion.subagent.noTask') }}</span>
      <span class="sa-duration">{{ elapsedText(run.startedAt) }}</span>
    </div>

    <!-- 全部终态：折叠一行摘要，可展开看明细 -->
    <button
      v-if="!runningRuns.length"
      class="sa-toggle"
      type="button"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <svg aria-hidden="true" class="chev" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      <b>{{ t('chat.fusion.subagent.summary', { n: runs.length, s: totalDurationText }) }}</b>
      <span v-if="failedCount" class="sa-fail-chip">{{ t('chat.fusion.subagent.failChip', { n: failedCount }) }}</span>
      {{ expanded ? t('chat.fusion.run.collapse') : t('chat.fusion.run.expand') }}
    </button>

    <!-- 明细（运行中始终展开实时行；全终态时随折叠开关） -->
    <div v-if="runningRuns.length || expanded" class="sa-details">
      <div v-for="run in runs" :key="'d-' + run.runId" class="sa-row" :class="{ failed: run.state === 'failed' }">
        <span class="sa-state" :class="run.state">
          <span class="dot"></span>{{ stateText(run.state) }}
        </span>
        <span class="sa-worker">{{ run.workerAgentId || t('chat.fusion.subagent.unknownWorker') }}</span>
        <span class="sa-task" :title="detailText(run)">{{ detailText(run) }}</span>
        <span class="sa-duration">{{ durationText(run) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  /** 子代理运行组：[{ runId, workerAgentId, task, reason, state: 'running'|'completed'|'failed', startedAt(epoch ms), durationMs }]（由 ChatView 从 SSE 事件按 runId 归并） */
  runs: { type: Array, required: true }
})

const { t } = useI18n()
const expanded = ref(false)

// 实时耗时：存在运行中条目时每秒刷新（卸载即停，不留后台循环）
const now = ref(Date.now())
let timer = null
onMounted(() => {
  timer = setInterval(() => { now.value = Date.now() }, 1000)
})
onBeforeUnmount(() => { if (timer) { clearInterval(timer); timer = null } })

const runningRuns = computed(() => props.runs.filter(r => r.state === 'running' || r.state === 'started'))
const failedCount = computed(() => props.runs.filter(r => r.state === 'failed').length)

/** 总耗时：各终态条目 durationMs 求和（缺省不计，全缺省则显示 —，不编造） */
const totalDurationText = computed(() => {
  const ms = props.runs.reduce((acc, r) => acc + (r.durationMs != null ? r.durationMs : 0), 0)
  return ms > 0 ? (ms / 1000).toFixed(1) + 's' : '—'
})

function fmt(ms) {
  if (ms == null || ms < 0) return '—'
  return (ms / 1000).toFixed(1) + 's'
}

function durationText(run) {
  if (run.state === 'running') return elapsedText(run.startedAt)
  return fmt(run.durationMs)
}

/** 运行中实时耗时：startedAt（epoch ms）起计；缺省不显示 */
function elapsedText(startedAt) {
  if (startedAt == null) return '—'
  return fmt(Math.max(0, now.value - startedAt))
}

function stateText(state) {
  if (state === 'failed') return t('chat.fusion.subagent.failed')
  if (state === 'completed') return t('chat.fusion.subagent.done')
  return t('chat.fusion.subagent.running')
}

/** 明细行正文：failed 显示失败原因，其余显示 task 摘要（缺省显示占位） */
function detailText(run) {
  if (run.state === 'failed') return run.reason || t('chat.fusion.subagent.noReason')
  return run.task || t('chat.fusion.subagent.noTask')
}
</script>

<style lang="scss" scoped>
.subagent-group {
  margin: 6px 0 10px;
  border: 1px solid var(--border-low);
  border-radius: var(--radius-md);
  background: var(--bg-primary);
  overflow: hidden;
}

.sa-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 14px;
  font-size: var(--text-sm);
  border-bottom: 1px solid var(--border-low);

  &:last-child { border-bottom: none; }
  &:hover { background: var(--surface-hover); }
}

.sa-spinner {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
  border: 2px solid var(--accent-a3);
  border-top-color: var(--accent-text);
  border-radius: 50%;
  animation: sa-spin 0.8s linear infinite;
}

@keyframes sa-spin {
  to { transform: rotate(360deg); }
}

.sa-worker {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--accent-text);
  background: var(--accent-soft);
  border: 1px solid var(--accent-a3);
  border-radius: var(--radius-sm);
  padding: 1px 8px;
  white-space: nowrap;
  flex-shrink: 0;
}

.sa-task {
  flex: 1;
  min-width: 0;
  color: var(--text-700);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sa-duration {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--text-500);
  white-space: nowrap;
  flex-shrink: 0;
}

.sa-live {
  background: var(--accent-soft);
}

/* 折叠摘要行（与 RunCard trace 摘要行同构） */
.sa-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 14px;
  font-size: 12.5px;
  color: var(--text-500);
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;

  &:hover { background: var(--surface-hover); }
  b { font-weight: 600; color: var(--text-700); }
  .chev { transition: transform 0.18s ease; flex-shrink: 0; }
}

.sa-toggle[aria-expanded='true'] .chev { transform: rotate(180deg); }

/* 状态徽标（对齐 RunCard run-state 令牌） */
.sa-state {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: var(--text-xs);
  border-radius: 999px;
  padding: 1px 9px;
  white-space: nowrap;
  flex-shrink: 0;

  .dot { width: 6px; height: 6px; border-radius: 50%; }

  &.completed { color: var(--success-text); background: var(--success-soft); .dot { background: var(--success); } }
  &.running { color: var(--accent-text); background: var(--accent-soft); .dot { background: var(--accent-600); animation: sa-pulse 1.2s infinite; } }
  &.failed { color: var(--danger-text); background: var(--danger-soft); .dot { background: var(--danger); } }
}

@keyframes sa-pulse {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}

.sa-row.failed {
  .sa-task { color: var(--danger-text); }
  .sa-duration { color: var(--danger-text); }
}

.sa-fail-chip {
  color: var(--danger-text);
  font-weight: 600;
}
</style>
