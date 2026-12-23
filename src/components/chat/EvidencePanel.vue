<template>
  <!-- T4.4 融合稿 D：右侧常驻溯源栏（承 A）——当前消息依据卡，按融合分排序；可折叠适配窄屏 -->
  <aside class="trace-panel" :class="{ collapsed }">
    <!-- 折叠态：窄边条，点击展开 -->
    <button v-if="collapsed" class="rail-toggle" type="button" :title="t('chat.fusion.panel.expand')" @click="collapsed = false">
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
      <span class="rail-text">{{ t('chat.fusion.panel.title') }}</span>
    </button>

    <template v-else>
      <div class="panel-head">
        <span class="panel-title">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          {{ t('chat.fusion.panel.title') }}
        </span>
        <button class="fold-btn" type="button" :title="t('chat.fusion.panel.collapse')" @click="collapsed = true">
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
      <p class="panel-sub">{{ t('chat.fusion.panel.sub') }}</p>

      <template v-if="cards.length">
        <div
          v-for="c in cards"
          :key="c.evId"
          class="src-card"
          :class="{ hot: c.evId === hotEvId }"
        >
          <div class="src-top">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            <span class="src-doc" :title="c.docName">{{ c.docName || t('chat.fusion.panel.unnamedDoc') }}</span>
            <!-- V2.16.0 引证防线②：轻量校验置信不足 → 待验证徽标（提示而非阻断，最终以模型引证为准） -->
            <span v-if="c.verifiedConfidence === 'low'" class="src-verify">{{ t('chat.fusion.panel.lowConfidence') }}</span>
            <span v-if="c.score != null" class="src-score">{{ scoreText(c.score) }}</span>
          </div>
          <div v-if="c.quote" class="src-quote">{{ c.quote }}</div>
          <div class="src-meta">
            <span>{{ t('chat.fusion.panel.citeRef', { n: c.localNo }) }}</span>
            <span v-if="c.rankBm25 != null">{{ t('chat.fusion.panel.rankBm25', { n: c.rankBm25 }) }}</span>
            <span v-if="c.rankVector != null">{{ t('chat.fusion.panel.rankVector', { n: c.rankVector }) }}</span>
          </div>
        </div>
      </template>

      <!-- 优雅降级：后端暂无 evidence 字段时展示占位说明，不造假数据 -->
      <div v-else class="panel-empty">{{ t('chat.fusion.panel.empty') }}</div>
    </template>
  </aside>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'

defineProps({
  /** 当前（最新有依据的）assistant 消息的证据卡，已按融合分降序 */
  cards: { type: Array, default: () => [] },
  /** 正文引注点击后要高亮的证据卡 id */
  hotEvId: { type: String, default: '' }
})

const { t } = useI18n()
const collapsed = ref(false)

// 窄屏（<1100px）默认折叠；用户仍可手动展开/收起
const mql = window.matchMedia('(max-width: 1100px)')
function onMqlChange(e) { collapsed.value = e.matches }
onMounted(() => {
  collapsed.value = mql.matches
  mql.addEventListener('change', onMqlChange)
})
onBeforeUnmount(() => mql.removeEventListener('change', onMqlChange))

function scoreText(s) {
  const n = Number(s)
  return Number.isFinite(n) ? n.toFixed(3) : String(s)
}
</script>

<style lang="scss" scoped>
.trace-panel {
  width: 320px;
  flex-shrink: 0;
  background: var(--bg-secondary);
  border-left: 1px solid var(--border-low);
  overflow-y: auto;
  padding: 22px 20px;

  &.collapsed {
    width: 44px;
    padding: 14px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}

.rail-toggle {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: var(--text-500);
  cursor: pointer;
  padding: 8px 4px;
  border-radius: var(--radius-sm);
  width: 100%;

  &:hover { background: var(--surface-hover); color: var(--accent-text); }
  .rail-text {
    writing-mode: vertical-rl;
    font-size: var(--text-xs);
    letter-spacing: 0.12em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-height: 220px;
  }
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.panel-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-900);
  display: flex;
  align-items: center;
  gap: 9px;

  svg { color: var(--accent-text); flex-shrink: 0; }
}

.fold-btn {
  background: none;
  border: none;
  color: var(--text-500);
  cursor: pointer;
  padding: 4px;
  border-radius: var(--radius-sm);
  display: flex;

  &:hover { background: var(--surface-hover); color: var(--text-800); }
}

.panel-sub {
  font-size: 12.5px;
  color: var(--text-500);
  margin: 6px 0 18px;
  line-height: 1.55;
}

.src-card {
  border: 1px solid var(--border-base);
  border-radius: var(--radius-mdlg, 0.875rem);
  padding: 13px 15px;
  margin-bottom: 12px;
  background: var(--bg-secondary);
  transition: border-color 0.18s ease, background 0.18s ease;

  &.hot {
    border-color: var(--accent-a5);
    background: var(--accent-soft);
  }
}

.src-top {
  display: flex;
  align-items: center;
  gap: 8px;

  svg { color: var(--accent-text); flex-shrink: 0; }
}

.src-doc {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-800);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.src-verify {
  margin-left: auto;
  font-size: var(--text-xs);
  color: var(--warning-6, #ad6800);
  background: var(--warning-1, #fffbe6);
  border: 1px solid var(--warning-3, #ffe58f);
  border-radius: var(--radius-sm);
  padding: 1px 7px;
  flex-shrink: 0;
}

/* 两者并存时，置信徽标紧贴文档名，分数徽标靠右 */
.src-verify + .src-score {
  margin-left: 8px;
}

.src-score {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--accent-text);
  background: var(--bg-secondary);
  border: 1px solid var(--accent-a3);
  border-radius: var(--radius-sm);
  padding: 1px 7px;
  flex-shrink: 0;
}

.src-quote {
  margin-top: 8px;
  font-size: var(--text-sm);
  color: var(--text-600);
  border-left: 2px solid var(--border-high);
  padding-left: 10px;
  line-height: 1.6;
}

.src-meta {
  margin-top: 9px;
  font-size: var(--text-xs);
  color: var(--text-500);
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.panel-empty {
  border: 1px dashed var(--border-base);
  border-radius: var(--radius-mdlg, 0.875rem);
  padding: 16px 14px;
  font-size: 12.5px;
  color: var(--text-500);
  line-height: 1.6;
}
</style>
