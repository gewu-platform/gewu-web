<template>
  <!-- T4.4 融合稿 D：卷尾全局引证索引（承 B）——编号脚注，默认折叠；
       职责分层：右栏 = 当前消息依据（按融合分），此处 = 全会话索引（按编号） -->
  <section v-if="citations.length" class="footnotes" :class="{ open }">
    <button class="fn-head" type="button" :aria-expanded="open" @click="$emit('update:open', !open)">
      <svg aria-hidden="true" class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      {{ t('chat.fusion.index.title') }}
      <span class="cnt">{{ t('chat.fusion.index.count', { n: citations.length }) }}</span>
    </button>

    <div v-if="open" class="fn-body-wrap">
      <div class="fn-sub">{{ t('chat.fusion.index.sub') }}</div>
      <div v-for="c in citations" :key="c.no" class="fn" :id="`gw-fn-${c.no}`">
        <span class="fn-no">{{ c.no }}</span>
        <div class="fn-item-body">
          <div class="fn-doc">
            {{ c.docName || t('chat.fusion.panel.unnamedDoc') }}
            <!-- V2.16.0 引证防线②：置信不足徽标，与会话内引证编号对应 -->
            <span v-if="c.verifiedConfidence === 'low'" class="fn-verify">{{ t('chat.fusion.panel.lowConfidence') }}</span>
          </div>
          <div v-if="c.quote" class="fn-quote">{{ c.quote }}</div>
          <div class="fn-meta">
            <span v-if="c.score != null">{{ t('chat.fusion.index.score', { s: scoreText(c.score) }) }}</span>
            <!-- 脚注 → 正文回跳（双锚的另一端） -->
            <button class="msg-ref" type="button" @click="$emit('locate', c)">
              {{ t('chat.fusion.index.from', { run: c.runLabel }) }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

defineProps({
  /** 全会话引证（按编号升序），由父组件从各 assistant 消息 evidence 归并 */
  citations: { type: Array, default: () => [] },
  open: { type: Boolean, default: false }
})

defineEmits(['update:open', 'locate'])

const { t } = useI18n()

function scoreText(s) {
  const n = Number(s)
  return Number.isFinite(n) ? n.toFixed(3) : String(s)
}
</script>

<style lang="scss" scoped>
.footnotes {
  width: 100%;
  border: 1px solid var(--border-base);
  border-radius: var(--radius-mdlg, 0.875rem);
  background: var(--bg-secondary);
  overflow: hidden;
}

.fn-head {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 12px 16px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-900);
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;

  &:hover { background: var(--surface-hover); }
  .chev { transition: transform 0.18s ease; color: var(--text-500); flex-shrink: 0; }
  &[aria-expanded='true'] .chev { transform: rotate(180deg); }
  .cnt {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 400;
    color: var(--text-500);
    white-space: nowrap;
  }
}

.fn-body-wrap {
  border-top: 1px solid var(--border-low);
  padding: 6px 16px 10px;
}

.fn-sub {
  font-size: 12.5px;
  color: var(--text-500);
  padding: 8px 0 4px;
}

.fn {
  display: flex;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid var(--border-low);

  &:last-child { border-bottom: none; }
}

.fn-no {
  flex: none;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--accent-text);
  background: var(--accent-soft);
  border-radius: var(--radius-sm);
  width: 28px;
  height: 23px;
  display: grid;
  place-items: center;
}

.fn-item-body {
  font-size: 13.5px;
  color: var(--text-700);
  min-width: 0;
}

.fn-doc {
  font-weight: 600;
  color: var(--text-900);
  font-size: 13.5px;
}

.fn-verify {
  margin-left: 6px;
  font-weight: 400;
  font-size: var(--text-2xs);
  color: var(--warning-6, #ad6800);
  background: var(--warning-1, #fffbe6);
  border: 1px solid var(--warning-3, #ffe58f);
  border-radius: var(--radius-sm);
  padding: 0 5px;
  vertical-align: 1px;
}

.fn-quote {
  margin-top: 3px;
  color: var(--text-600);
  line-height: 1.6;
}

.fn-meta {
  margin-top: 4px;
  font-size: var(--text-xs);
  color: var(--text-500);
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.msg-ref {
  background: none;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: var(--text-xs);
  color: var(--accent-text);
  cursor: pointer;

  &:hover { text-decoration: underline; }
}
</style>
