<template>
  <!-- T4.4 融合稿 D：run 卡（承 C）——回答 = 一次可审计运行；trace 默认收起一行摘要 -->
  <section class="run" :id="`gw-msg-${index}`">
    <div class="run-head">
      <!-- run 编号：后端提供 run.id 才显示，不造假 -->
      <span v-if="runId" class="run-badge">{{ runId }}</span>
      <span v-if="msg.model" class="run-model">{{ msg.model }}</span>
      <span class="run-state" :class="{ live: msg.streaming }">
        <span class="dot"></span>{{ msg.streaming ? t('chat.fusion.run.streaming') : (durationText ? t('chat.fusion.run.done', { s: durationText }) : t('chat.fusion.run.doneNa')) }}
      </span>
    </div>

    <!-- V2.11.0 R5/T5.3：本次绑定展示行（knowledgeScope + skillIds，后端透出；无绑定数据整行不渲染，不造假） -->
    <!-- V2.13.1：默认收起（库级 chip + 溢出计数），点击展开完整列表——修复 52 篇文档 chips 撑爆卡片、正文被挤出 -->
    <div v-if="hasBindings" class="run-bindings" :class="{ open: bindingsOpen }">
      <button class="rb-head" type="button" :aria-expanded="bindingsOpen" @click="bindingsOpen = !bindingsOpen">
        <svg aria-hidden="true" class="chev" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        <span class="rb-label">{{ t('chat.fusion.run.bindings') }}</span>
        <span class="rb-summary">
          {{ scopeBindings ? t('chat.fusion.run.libDocs', { n: scopeBindings.docIds.length }) : '' }}
          {{ skillBindings.length ? (scopeBindings ? ' · ' : '') + t('chat.fusion.run.skillChip') + '×' + skillBindings.length : '' }}
        </span>
        <span v-if="!bindingsOpen" class="rb-overflow-chips">
          <span v-for="d in previewDocNames" :key="'p-' + d.id" class="rb-chip" :title="d.name">{{ d.name }}</span>
          <span v-if="overflowCount > 0" class="rb-more">+{{ overflowCount }}</span>
        </span>
      </button>
      <div v-if="bindingsOpen" class="rb-full">
        <template v-if="scopeBindings">
          <span v-for="b in scopeBindings.baseIds" :key="'b-' + b" class="rb-chip rb-lib" :title="t('chat.fusion.run.libChip')">{{ b }} · {{ t('chat.fusion.run.libDocs', { n: scopeBindings.docIds.length }) }}</span>
          <span v-for="d in scopeDocNames" :key="'d-' + d.id" class="rb-chip" :title="d.id">{{ d.name }}</span>
        </template>
        <span v-for="s in skillBindings" :key="'s-' + s" class="rb-chip rb-skill" :title="t('chat.fusion.run.skillChip')">{{ s }}</span>
      </div>
    </div>

    <!-- trace 摘要行：仅后端返回 msg.run.steps 时渲染（无则整块隐藏，不造假） -->
    <button v-if="hasTrace" class="run-toggle" type="button" :aria-expanded="traceOpen" @click="traceOpen = !traceOpen">
      <svg aria-hidden="true" class="chev" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      {{ t('chat.fusion.run.trace') }} · <b>{{ summaryText }}</b>{{ traceOpen ? t('chat.fusion.run.collapse') : t('chat.fusion.run.expand') }}
    </button>
    <div v-if="hasTrace && traceOpen" class="trace">
      <div v-for="(st, i) in steps" :key="i" class="tr-row">
        <span class="tr-step">step {{ pad2(i + 1) }} · {{ stepKey(st) }}</span>
        <span class="tr-detail">
          {{ stepDetail(st) }}<code v-if="st.code"> {{ st.code }} </code>
        </span>
        <span class="tr-metric">{{ st.metric ?? (st.durationMs != null ? st.durationMs + 'ms' : '') }}</span>
      </div>
    </div>

    <!-- 回答正文（由父组件通过插槽注入：审批卡 / 时间线 / 附图 / Markdown 正文） -->
    <div class="run-body">
      <slot />
    </div>

    <div class="run-foot">
      <button class="link-chip" type="button" @click="copyAnswer">
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
        {{ copied ? t('common.copied') : t('chat.fusion.run.copy') }}
      </button>
      <span v-if="evidenceCount" class="link-chip">{{ t('chat.fusion.run.evidenceChip', { n: evidenceCount }) }}</span>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  /** assistant 消息对象（可能含 run / evidence 字段，后端上线前缺省） */
  msg: { type: Object, required: true },
  /** 消息在会话流中的下标（作 DOM 锚点 id 用） */
  index: { type: Number, required: true },
  /** 本次回答耗时 ms（run.durationMs 优先，缺省由父组件按相邻用户消息时间差估算；无则 null） */
  durationMs: { type: Number, default: null },
  /** 知识文档 id → 文件名映射（ChatView 智能模式已加载的列表派生；用于绑定行文档名解析，无命中显示 #id） */
  docNameMap: { type: Object, default: () => ({}) }
})

const { t } = useI18n()
const traceOpen = ref(false)
const copied = ref(false)
// V2.13.1：绑定行默认收起（库级 chip + 溢出计数），点击展开完整列表
const bindingsOpen = ref(false)
const BINDING_PREVIEW = 4
const previewDocNames = computed(() => scopeDocNames.value.slice(0, BINDING_PREVIEW))
const overflowCount = computed(() => Math.max(0, scopeDocNames.value.length - BINDING_PREVIEW))

const runId = computed(() => props.msg.run?.id || '')
const steps = computed(() => (Array.isArray(props.msg.run?.steps) ? props.msg.run.steps : []))
const hasTrace = computed(() => steps.value.length > 0)
const evidenceCount = computed(() => (Array.isArray(props.msg.evidence) ? props.msg.evidence.length : 0))

// ==================== V2.11.0 R5/T5.3：本次绑定（rag 事件 run 摘要新字段） ====================
// knowledgeScope{source,knowledgeBaseIds,documentIds} + skillIds；无绑定数据不渲染（前端不造假）
const scopeBindings = computed(() => {
  const ks = props.msg.run?.knowledgeScope
  if (!ks || typeof ks !== 'object') return null
  const baseIds = Array.isArray(ks.knowledgeBaseIds) ? ks.knowledgeBaseIds : []
  const docIds = Array.isArray(ks.documentIds) ? ks.documentIds : []
  if (!baseIds.length && !docIds.length) return null
  return { baseIds, docIds }
})
const scopeDocNames = computed(() => {
  if (!scopeBindings.value) return []
  return scopeBindings.value.docIds.map(id => ({ id, name: props.docNameMap[String(id)] || ('#' + id) }))
})
const skillBindings = computed(() => {
  const ids = props.msg.run?.skillIds
  return Array.isArray(ids) ? ids.filter(Boolean) : []
})
const hasBindings = computed(() => !!scopeBindings.value || skillBindings.value.length > 0)

const durationText = computed(() => {
  const ms = props.msg.run?.durationMs ?? props.durationMs
  if (ms == null || ms <= 0) return ''
  return (ms / 1000).toFixed(1) + 's'
})

/** 摘要行：N 步 · 检索 Xms · M 条证据（字段缺失处显示 —，不编造） */
const summaryText = computed(() => {
  const r = props.msg.run || {}
  const retrieveMs = r.retrieveMs != null ? r.retrieveMs : (steps.value.find(s => /retrieve/i.test(s.key || s.step || s.name || ''))?.durationMs ?? '—')
  return t('chat.fusion.run.summary', {
    steps: steps.value.length,
    ms: retrieveMs,
    evidence: evidenceCount.value || r.evidenceCount || 0
  })
})

function stepKey(st) {
  return st.key || st.step || st.name || ''
}
function stepDetail(st) {
  return st.detail || st.desc || ''
}
function pad2(n) {
  return String(n).padStart(2, '0')
}

async function copyAnswer() {
  const text = props.msg.content || ''
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    copied.value = true
    setTimeout(() => { copied.value = false }, 1600)
  } catch (e) { /* 复制失败静默 */ }
}
</script>

<style lang="scss" scoped>
.run {
  width: 100%;
  border: 1px solid var(--border-base);
  border-radius: var(--radius-mdlg, 0.875rem);
  background: var(--bg-secondary);
  overflow: hidden;
}

.run-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  /* V2.13.2 暗色 parity：头部面用 --head-surface（暗色半透明提亮，不再比卡身更暗） */
  background: var(--head-surface);
  border-bottom: 1px solid var(--border-low);
}

.run-badge {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--accent-text);
  background: var(--accent-soft);
  border: 1px solid var(--accent-a3);
  border-radius: var(--radius-sm);
  padding: 1px 8px;
  white-space: nowrap;
}

.run-model {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--text-500);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.run-state {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-xs);
  color: var(--success-text);
  background: var(--success-soft);
  border-radius: 999px;
  padding: 2px 10px;
  white-space: nowrap;
  flex-shrink: 0;

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--success);
  }
  &.live {
    color: var(--accent-text);
    background: var(--accent-soft);
    .dot { background: var(--accent-600); animation: run-pulse 1.2s infinite; }
  }
}

@keyframes run-pulse {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}

/* V2.11.0 R5/T5.3：本次绑定展示行 */
/* V2.13.1：默认收起态（单行头部 + 预览 chips + 溢出计数），展开后完整列表 */
.run-bindings {
  font-size: var(--text-xs);
  border-bottom: 1px solid var(--border-low);

  .rb-head {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 7px 16px;
    background: transparent;
    border: none;
    cursor: pointer;
    color: var(--text-500);
    text-align: left;

    .chev { transition: transform 0.15s; flex-shrink: 0; }
    &[aria-expanded='true'] .chev { transform: rotate(180deg); }
    &:hover { color: var(--text-700); }
  }

  .rb-label { color: var(--text-500); flex-shrink: 0; }
  .rb-summary { color: var(--text-400); flex-shrink: 0; }

  .rb-overflow-chips {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    overflow: hidden;
    flex: 1;
  }

  .rb-more {
    font-size: var(--text-2xs);
    color: var(--text-400);
    flex-shrink: 0;
  }

  .rb-full {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 2px 16px 8px;
    max-height: 132px;
    overflow-y: auto;
  }
}

.rb-chip {
  display: inline-flex;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-600);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-low);
  border-radius: 999px;
  padding: 1px 8px;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rb-lib,
.rb-skill {
  color: var(--accent-text);
  background: var(--accent-soft);
  border-color: var(--accent-a3);
}

/* trace 摘要行（默认态）与展开区 */
.run-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 16px;
  font-size: 12.5px;
  color: var(--text-500);
  text-align: left;
  border-bottom: 1px solid transparent;
  background: none;
  cursor: pointer;

  &:hover { background: var(--surface-hover); }
  b { font-weight: 600; color: var(--text-700); }
  .chev { transition: transform 0.18s ease; flex-shrink: 0; }
}

.run-toggle[aria-expanded='true'] { border-bottom-color: var(--border-low); }
.run-toggle[aria-expanded='true'] .chev { transform: rotate(180deg); }

.trace {
  padding: 6px 0;
  border-bottom: 1px solid var(--border-low);
}

.tr-row {
  display: grid;
  grid-template-columns: 136px 1fr auto;
  gap: 12px;
  align-items: start;
  padding: 7px 16px;
  font-size: var(--text-sm);

  &:hover { background: var(--surface-hover); }
}

.tr-step {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--text-500);
  padding-top: 2px;
  white-space: nowrap;
}

.tr-detail {
  color: var(--text-700);
  min-width: 0;

  code {
    font-family: var(--font-mono);
    font-size: 12.5px;
    background: var(--surface-inset);
    border: 1px solid var(--border-low);
    border-radius: var(--radius-xs);
    padding: 0 5px;
  }
}

.tr-metric {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--text-500);
  white-space: nowrap;
}

.run-body {
  padding: 4px 20px 6px;
  min-width: 0;
}

.run-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px 14px;
}

.link-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-xs);
  color: var(--text-600);
  border: 1px solid var(--border-base);
  border-radius: var(--radius-sm);
  padding: 3px 10px;
  background: var(--bg-primary);
  cursor: pointer;
  font-family: inherit;

  &:hover { color: var(--accent-text); border-color: var(--accent-a5); }
}

/* 窄屏适配：trace 三列改两列，步骤行并到详情上方 */
@media (max-width: 720px) {
  .tr-row {
    grid-template-columns: 1fr auto;
  }
  .tr-step {
    grid-column: 1 / 3;
    padding-top: 0;
  }
  .tr-metric { grid-row: 2; }
}
</style>
