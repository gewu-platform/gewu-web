<template>
  <div class="agent-tools-view">
    <GPageHeader :title="$t('admin.agentTools')" :description="$t('admin.agentToolsDesc')" />
    <div class="console-card">
      <table class="tools-table">
        <thead>
          <tr>
            <th class="tt-name">{{ $t('agent.tools.colName') }}</th>
            <th class="tt-approval">{{ $t('agent.table.approval') }}</th>
            <th class="tt-desc">{{ $t('agent.tools.colDesc') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in pagedTools" :key="t.name" class="tools-row">
            <td class="tt-name"><code class="tool-code">{{ t.name }}</code></td>
            <td class="tt-approval">
              <span class="approval-tag" :class="{ required: t.requiresApproval }">
                {{ t.requiresApproval ? $t('agent.tools.needApproval') : $t('agent.tools.auto') }}
              </span>
            </td>
            <td class="tt-desc">{{ t.description }}</td>
          </tr>
        </tbody>
      </table>
      <GTablePager :total="tools.length" v-model:page="toolPage" v-model:page-size="toolSize" />
    </div>
  </div>
</template>

<script setup>
/**
 * AgentToolsView — Agent 工具清单子页（V3.0.0 UI 重构：从 AgentView 堆叠区迁出独立成页）。
 * 只读清单：工具名 / 审批策略 / 说明，客户端分页。
 */
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { getAgentTools } from '@/api/agent'
import GTablePager from '@/components/ui/GTablePager.vue'
import GPageHeader from '@/components/ui/GPageHeader.vue'

const { t } = useI18n()
const tools = reactive([])
const toolPage = ref(1)
const toolSize = ref(10)

const pagedTools = computed(() => tools.slice((toolPage.value - 1) * toolSize.value, toolPage.value * toolSize.value))

async function loadTools() {
  try {
    const res = await getAgentTools()
    if (res.code === 200 && Array.isArray(res.data)) {
      tools.length = 0
      res.data.forEach(x => tools.push(x))
    }
  } catch (e) { console.warn('加载工具清单失败:', e) }
}

onMounted(loadTools)
</script>

<style scoped>
.agent-tools-view { width: 100%; }
.console-card {
  background: var(--bg-primary);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  overflow-x: auto;
}
.tools-table { width: 100%; min-width: 720px; border-collapse: collapse; font-size: var(--text-sm, 13px); }
.tools-table th {
  text-align: left; font-weight: 500; color: var(--text-500);
  padding: 8px 12px; border-bottom: 1px solid var(--border-color);
  white-space: nowrap; font-size: 12px;
}
.tools-table td { padding: 10px 12px; border-bottom: 1px solid var(--border-subtle); vertical-align: top; }
.tt-name { width: 220px; white-space: nowrap; }
.tt-approval { width: 110px; white-space: nowrap; }
.tool-code {
  font-family: var(--font-mono, monospace); font-size: 12px;
  background: var(--bg-tertiary); padding: 2px 6px; border-radius: 4px;
}
.approval-tag {
  display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: var(--text-2xs);
  white-space: nowrap;
  background: rgba(var(--text-400-rgb), 0.12); color: var(--text-tertiary);
}
.approval-tag.required { background: rgba(var(--warning-rgb), 0.14); color: var(--warning-text); }
.tt-desc { color: var(--text-600); line-height: 1.6; }
</style>
