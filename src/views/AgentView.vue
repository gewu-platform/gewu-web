<template>
  <div class="agent-view">
    <!-- ===== 管理控制台（P8a 方案 D）===== -->
    <div class="console-section">
      <div class="console-header">
        <h2><svg aria-hidden="true" class="title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>{{ $t('agent.console.title') }}</h2>
        <div class="console-actions">
          <div class="health-pill" :class="{ up: healthStatus === 'UP' }">
            <span class="health-dot"></span>
            <span>{{ healthText }}</span>
          </div>
          <button class="btn-primary" @click="openCreateModal">{{ $t('agent.console.newAgent') }}</button>
        </div>
      </div>

      <!-- Agent 定义表格 -->
      <div class="agents-table-wrap">
        <table class="agents-table">
          <thead>
            <tr>
              <th>{{ $t('agent.table.name') }}</th>
              <th>{{ $t('agent.table.desc') }}</th>
              <th>{{ $t('agent.table.tools') }}</th>
              <th>{{ $t('agent.table.maxIter') }}</th>
              <th>{{ $t('agent.table.temp') }}</th>
              <th>{{ $t('agent.table.approval') }}</th>
              <th>{{ $t('agent.table.status') }}</th>
              <th>{{ $t('agent.table.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="agent in pagedDefinitions" :key="agent.id">
              <td class="td-name">{{ agent.name }}
                <span v-if="agent.config?.role === 'master'" class="role-badge master" :title="$t('agent.table.masterTitle')">master</span>
              </td>
              <td class="td-desc">{{ agent.description || '—' }}</td>
              <td>
                <span v-for="t in (agent.toolIds || [])" :key="t" class="tool-chip">{{ t }}</span>
                <span v-if="!(agent.toolIds && agent.toolIds.length)" class="text-muted">{{ $t('agent.table.none') }}</span>
              </td>
              <td>{{ agent.config?.maxIterations ?? '—' }}</td>
              <td>{{ agent.config?.temperature ?? '—' }}</td>
              <td>
                <span class="approval-badge" :class="{
                  'ba-strict': agent.config?.requireApproval === true,
                  'ba-trust': agent.config?.requireApproval === false
                }">{{ approvalLabel(agent.config?.requireApproval) }}</span>
              </td>
              <td>
                <span class="status-pill" :class="agent.enabled ? 'on' : 'off'">
                  {{ agent.enabled ? $t('agent.table.enabled') : $t('agent.table.disabled') }}
                </span>
              </td>
              <td class="td-actions">
                <button class="btn-sm" @click="toggleEnabled(agent)">{{ agent.enabled ? $t('agent.table.disable') : $t('agent.table.enable') }}</button>
                <button class="btn-sm" @click="openEditModal(agent)">{{ $t('agent.table.edit') }}</button>
                <button class="btn-sm danger" @click="handleDelete(agent)">{{ $t('agent.table.delete') }}</button>
              </td>
            </tr>
            <tr v-if="definitions.length === 0">
              <td colspan="8" class="empty-row">{{ $t('agent.table.empty') }}</td>
            </tr>
          </tbody>
        </table>
        <div class="pagination-bar">
          <button class="page-btn" :disabled="agentPage <= 1" @click="agentPage--">{{ $t('common.prev') }}</button>
          <span class="page-info">{{ agentPage }} / {{ agentTotalPages }} · {{ definitions.length }}</span>
          <button class="page-btn" :disabled="agentPage >= agentTotalPages" @click="agentPage++">{{ $t('common.next') }}</button>
        </div>
      </div>

      <!-- 工具清单 + 待审批 -->
      <div class="console-grid">
        <div class="console-card">
          <h3><svg aria-hidden="true" class="title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>{{ $t('agent.tools.title', { n: tools.length }) }}</h3>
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
        <div class="pagination-bar">
          <button class="page-btn" :disabled="toolPage <= 1" @click="toolPage--">{{ $t('common.prev') }}</button>
          <span class="page-info">{{ toolPage }} / {{ toolTotalPages }} · {{ tools.length }}</span>
          <button class="page-btn" :disabled="toolPage >= toolTotalPages" @click="toolPage++">{{ $t('common.next') }}</button>
        </div>
        </div>

        <div class="console-card">
          <h3><svg aria-hidden="true" class="title-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>{{ $t('agent.pending.title', { n: pendingCount }) }}</h3>
          <div v-if="pendingCount === 0" class="empty-tip">{{ $t('agent.pending.empty') }}</div>
          <div v-for="(req, id) in pendingRequests" :key="id" class="pending-item">
            <div class="pending-tool">{{ req.toolName }}</div>
            <div class="pending-args"><code>{{ JSON.stringify(req.params) }}</code></div>
            <div class="pending-actions">
              <button class="btn-sm ok" @click="approvePending(id)">{{ $t('agent.pending.approve') }}</button>
              <button class="btn-sm danger" @click="rejectPending(id)">{{ $t('agent.pending.reject') }}</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 调试台（保留的对话区，折叠）===== -->
    <div class="debug-section">
      <button class="debug-toggle" @click="debugOpen = !debugOpen">
        <span class="toggle-arrow" :class="{ open: debugOpen }">▸</span>
        {{ $t('agent.debug.banner') }}{{ currentDebugAgent ? $t('agent.debug.bannerWith', { name: currentDebugAgent }) : $t('agent.debug.bannerDefault') }}
      </button>

      <div v-show="debugOpen" class="debug-console">
        <!-- 左侧：Agent 快速选择 + 执行历史 -->
        <aside class="agent-sidebar">
          <div class="panel-header">
            <div class="panel-title">{{ $t('agent.debug.session') }}</div>
          </div>

          <div class="panel-section">
            <div class="section-title">{{ $t('agent.debug.select') }}</div>
            <div class="agents-list">
              <div
                v-for="agent in definitions"
                :key="agent.id"
                class="agent-item"
                :class="{ selected: selectedAgentId === agent.id, agentDisabled: !agent.enabled }"
                @click="toggleAgent(agent.id)"
              >
                <div class="agent-name">{{ agent.name }}</div>
                  <span v-if="!agent.enabled" class="agent-off-badge">{{ $t('agent.debug.disabledBadge') }}</span>
                <div class="agent-desc">{{ agent.description }}</div>
              </div>
            </div>
          </div>

          <div v-if="history.length > 0" class="panel-section history-section">
            <div class="section-title">{{ $t('agent.debug.recent') }}</div>
            <div
              v-for="(item, idx) in history"
              :key="idx"
              class="history-item"
              :class="{ active: idx === activeHistoryIndex }"
              @click="activeHistoryIndex = idx"
            >
              <div class="history-question">{{ item.question }}</div>
              <div class="history-meta">{{ $t('agent.debug.meta', { n: item.iterationCount, tools: item.toolsUsed.join(', ') || $t('agent.debug.noTools') }) }}</div>
            </div>
          </div>
        </aside>

        <!-- 右侧：对话区 -->
        <main class="agent-main">
          <div class="messages-container" ref="messagesContainer">
            <div v-if="messages.length === 0" class="welcome">
              <div class="welcome-icon"><svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="12" rx="2"/><path d="M12 7V3"/><path d="M8 3h8"/><path d="M9 12h6"/><path d="M9 15h4"/></svg></div>
              <h2>{{ $t('agent.debug.title') }}</h2>
              <p>{{ $t('agent.debug.sub') }}</p>
              <div class="quick-actions">
                <button @click="quickAsk($t('agent.debug.q1'))">{{ $t('agent.debug.q1Label') }}</button>
                <button @click="quickAsk($t('agent.debug.q2'))">{{ $t('agent.debug.q2Label') }}</button>
                <button @click="quickAsk($t('agent.debug.q3'))">{{ $t('agent.debug.q3Label') }}</button>
              </div>
            </div>

            <div v-for="(msg, idx) in messages" :key="idx" class="message-row" :class="msg.role">
              <div class="avatar" :class="msg.role === 'user' ? 'avatar-user' : 'avatar-ai'" :aria-label="msg.role === 'user' ? 'User' : 'AI'">{{ msg.role === 'user' ? 'U' : 'AI' }}</div>
              <div class="message-bubble">
                <!-- 审批提示 -->
                <div v-if="msg.approval" class="approval-box">
                  <div class="approval-title">{{ $t('approval.title') }}</div>
                  <div class="approval-detail">
                    {{ $t('approval.body') }} <b>{{ msg.approval.toolName }}</b>{{ $t('approval.paramsPrefix') }}<code>{{ msg.approval.toolInput }}</code>
                  </div>
                  <div class="approval-actions">
                    <button class="btn-approve" :disabled="msg.approval.done" @click="approve(msg, idx)">{{ $t('approval.approve') }}</button>
                    <button class="btn-reject" :disabled="msg.approval.done" @click="reject(msg, idx)">{{ $t('approval.reject') }}</button>
                  </div>
                  <div v-if="msg.approval.result" class="approval-result">{{ msg.approval.result }}</div>
                </div>

                <!-- 工具调用时间线 -->
                <div v-if="msg.iterations && msg.iterations.length" class="reasoning-block">
                  <button class="reasoning-toggle" @click="msg.showReasoning = !msg.showReasoning">
                    <span class="toggle-arrow" :class="{ open: msg.showReasoning }">▸</span>
                    {{ $t('reasoning.title', { n: msg.iterations.length }) }}
                  </button>
                  <div v-show="msg.showReasoning" class="reasoning-timeline">
                    <div v-for="(iter, i) in msg.iterations" :key="i" class="timeline-step">
                      <div class="step-header">
                        <span class="step-badge">Step {{ iter.iteration }}</span>
                        <span class="step-tool">{{ iter.toolName || '—' }}</span>
                      </div>
                      <div v-if="iter.thought" class="step-item"><span class="step-label">Thought</span>{{ iter.thought }}</div>
                      <div v-if="iter.toolInput" class="step-item"><span class="step-label">Action</span><code>{{ iter.toolInput }}</code></div>
                      <div v-if="iter.observation" class="step-item"><span class="step-label">Observation</span>{{ iter.observation }}</div>
                    </div>
                  </div>
                </div>

                <!-- 正文：流式期间显示 streamingText（逐字增长），完成后显示 finalAnswer -->
                <div v-if="msg.role === 'user'" class="message-text">{{ msg.content }}</div>
                <div v-else-if="msg.streaming && msg.streamingText" class="message-text markdown-body" v-html="renderMarkdown(msg.streamingText)"></div>
                <div v-else-if="msg.streaming && !msg.finalAnswer && !msg.iterations.length" class="typing-dots"><span></span><span></span><span></span></div>
                <div v-else-if="!msg.streaming" class="message-text markdown-body" v-html="renderMarkdown(msg.finalAnswer || msg.content)"></div>
              </div>
            </div>
          </div>

          <!-- 输入区 -->
          <div class="input-area">
            <div class="input-wrapper">
              <textarea
                ref="textareaRef"
                v-model="inputMessage"
                :placeholder="selectedAgentId ? $t('agent.debug.placeholderWith') : $t('agent.debug.placeholder')"
                rows="1"
                @keydown.enter.exact.prevent="sendMessage"
              ></textarea>
            </div>
            <div class="input-actions">
              <span class="input-hint">{{ selectedAgentId ? $t('agent.debug.selected', { name: selectedAgentName }) : $t('agent.debug.selectedDefault') }}</span>
              <button class="send-btn" :disabled="loading || !inputMessage.trim()" @click="sendMessage">
                {{ loading ? $t('agent.debug.executing') : $t('agent.debug.send') }}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>

    <!-- Agent 编辑弹窗 -->
    <div v-if="modalVisible" class="modal-mask" @click.self="modalVisible = false">
      <div class="modal-card">
        <h3>{{ editingId ? $t('agent.modal.edit') : (wizardStep === 1 ? $t('agent.modal.newPick') : $t('agent.modal.newConfig')) }}</h3>
        <!-- T5 向导第一步：选择模板 -->
        <div v-if="!editingId && wizardStep === 1" class="tpl-grid">
          <button v-for="tpl in agentTemplates" :key="tpl.id" class="tpl-card" @click="applyTemplate(tpl)">
            <div class="tpl-name">{{ tpl.name }}</div>
            <p class="tpl-desc">{{ tpl.description }}</p>
          </button>
          <button class="tpl-card blank" @click="wizardStep = 2">
            <div class="tpl-name">{{ $t('agent.modal.blank') }}</div>
            <p class="tpl-desc">{{ $t('agent.modal.blankDesc') }}</p>
          </button>
        </div>

        <!-- 第二步：配置表单（编辑模式或向导第二步） -->
        <div v-if="editingId || wizardStep === 2">
          <div class="form-grid">
          <label>{{ $t('agent.modal.name') }}</label>
          <input v-model="form.name" :placeholder="$t('agent.modal.namePh')" />
          <label>{{ $t('agent.modal.modelVendor') }}</label>
          <select v-model="selectedVendor" class="approval-select">
            <option :value="null">{{ $t('agent.modal.modelInherit') }}</option>
            <option v-for="vendor in modelVendors" :key="vendor" :value="vendor">{{ vendor }}</option>
          </select>
          <label v-if="selectedVendor">{{ $t('agent.modal.model') }}</label>
          <select v-if="selectedVendor" v-model="form.modelId" class="approval-select">
            <option v-for="m in modelsForVendor" :key="m.name" :value="m.name">{{ m.name }} · {{ m.modelName }}</option>
          </select>
          <label>{{ $t('agent.modal.desc') }}</label>
          <input v-model="form.description" :placeholder="$t('agent.modal.descPh')" />
          <label>{{ $t('agent.modal.sys') }}</label>
          <textarea v-model="form.systemPrompt" rows="4" :placeholder="$t('agent.modal.sysPh')"></textarea>
          <label>{{ $t('agent.modal.tools') }}</label>
          <div class="checkbox-row">
            <label v-for="t in tools" :key="t.name" class="checkbox-item">
              <input type="checkbox" :value="t.name" v-model="form.toolIds" /> {{ t.name }}
            </label>
          </div>
          <label>{{ $t('agent.modal.kb') }}</label>
          <div class="checkbox-row kb-row">
            <template v-for="group in knowledgeDocsByLibrary" :key="group.kbId">
              <span class="kb-group-label">{{ group.libraryName }}</span>
              <label v-for="d in group.docs" :key="d.id" class="checkbox-item kb-item" :title="d.fileName">
                <input type="checkbox" :value="d.id" v-model="form.knowledgeDocumentIds" /> {{ d.fileName }}
              </label>
            </template>
            <span v-if="knowledgeDocs.length === 0" class="kb-empty">{{ $t('agent.modal.kbEmpty') }}</span>
          </div>
          <label>{{ $t('agent.modal.skill') }}</label>
          <div class="checkbox-row kb-row">
            <label v-for="s in skillOptions" :key="s.id" class="checkbox-item kb-item" :title="s.description">
              <input type="checkbox" :value="s.id" v-model="form.skillIds" /> {{ s.name }}
            </label>
            <span v-if="skillOptions.length === 0" class="kb-empty">{{ $t('agent.modal.skillEmpty') }}</span>
          </div>          <label>{{ $t('agent.modal.topK') }}</label>
          <input v-model.number="form.ragTopK" type="number" min="1" max="10" class="kb-topk" />
          <label>{{ $t('agent.modal.maxIter') }}</label>
          <input v-model.number="form.maxIterations" type="number" min="1" max="10" />
          <label>{{ $t('agent.modal.temp') }}</label>
          <input v-model.number="form.temperature" type="number" min="0" max="2" step="0.1" />
          <label>{{ $t('agent.modal.role') }}</label>
          <select v-model="form.role" class="approval-select">
            <option :value="null">{{ $t('agent.modal.roleWorker') }}</option>
            <option value="master">{{ $t('agent.modal.roleMaster') }}</option>
          </select>
          <label v-if="form.role === 'master'">{{ $t('agent.modal.workers') }}</label>
          <div v-if="form.role === 'master'" class="checkbox-row kb-row">
            <label v-for="w in workerCandidates" :key="w.id" class="checkbox-item kb-item" :title="w.description">
              <input type="checkbox" :value="w.id" v-model="form.allowedWorkers" /> {{ w.name }}
            </label>
            <span v-if="workerCandidates.length === 0" class="kb-empty">{{ $t('agent.modal.workersEmpty') }}</span>
          </div>
          <label>{{ $t('agent.modal.approval') }}</label>
          <select v-model="form.requireApproval" class="approval-select">
            <option :value="null">{{ $t('agent.modal.approvalInherit') }}</option>
            <option :value="true">{{ $t('agent.modal.approvalAll') }}</option>
            <option :value="false">{{ $t('agent.modal.approvalNone') }}</option>
          </select>
          <!-- V2.11.0 P2：R3 工具白名单（非空=仅列表内工具可见可执行，与绑定工具取交集） -->
          <label>{{ $t('agent.modal.allowedTools') }}</label>
          <div class="checkbox-row kb-row">
            <label v-for="t in tools" :key="'at-' + t.name" class="checkbox-item" :title="t.description">
              <input type="checkbox" :value="t.name" v-model="form.allowedTools" /> {{ t.name }}
            </label>
          </div>
          <!-- V2.11.0 P2：R3 审批策略（按工具风险级，null=沿用 requireApproval 旧语义） -->
          <label>{{ $t('agent.modal.approvalPolicy') }}</label>
          <select v-model="form.approvalPolicy" class="approval-select">
            <option :value="null">{{ $t('agent.modal.approvalPolicyInherit') }}</option>
            <option value="all">{{ $t('agent.modal.approvalPolicyAll') }}</option>
            <option value="dangerous">{{ $t('agent.modal.approvalPolicyDangerous') }}</option>
            <option value="none">{{ $t('agent.modal.approvalPolicyNone') }}</option>
          </select>
          <!-- V2.11.0 P2：R3 路径黑名单（glob，deny 优先） -->
          <label>{{ $t('agent.modal.pathDenylist') }}</label>
          <textarea v-model="pathDenylistText" rows="2" class="denylist-input" :placeholder="$t('agent.modal.pathDenylistPh')"></textarea>
          <!-- V2.14.0 R1/R2：知识库绑定（库级多选，实时拉取库列表）与文档级绑定（按库分组） -->
          <label>{{ $t('agent.modal.kbLibs') }}</label>
          <div class="checkbox-row kb-row">
            <label v-for="lib in libraryOptions" :key="lib.id" class="checkbox-item" :title="lib.description || lib.name">
              <input type="checkbox" :value="lib.id" v-model="form.knowledgeBaseIds" /> {{ lib.name }}
            </label>
            <span v-if="libraryOptions.length === 0" class="kb-empty">{{ $t('agent.modal.kbLibsEmpty') }}</span>
          </div>
          <!-- V2.14.0 T2.1：Agent 级相似度阈值（空 = 走全局配置） -->
          <label>{{ $t('agent.modal.ragThreshold') }}</label>
          <input v-model.number="ragThresholdInput" type="number" min="0" max="1" step="0.05" class="kb-topk"
                 :placeholder="$t('agent.modal.ragThresholdPh')" />
          <label>{{ $t('agent.modal.enabled') }}</label>
          <input v-model="form.enabled" type="checkbox" class="single-check" />
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-sm" @click="modalVisible = false">{{ $t('agent.modal.cancel') }}</button>
          <button v-if="!editingId" class="btn-sm" @click="wizardStep = 1">{{ $t('agent.modal.repick') }}</button>
          <button class="btn-sm ok" :disabled="!form.name" @click="submitModal">{{ $t('agent.modal.save') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { message as antdMessage } from 'ant-design-vue'
// P0/sec-02：统一走净化渲染（DOMPurify），视图不得直接 marked.parse + v-html
import { renderMarkdown } from '@/utils/markdown'
import {
  getEnabledAgents, getAgentTools, agentHealth,
  getPendingApprovals, approveToolCall, rejectToolCall,
  agentChatStream, listDefinitions, createDefinition,
  updateDefinition, deleteDefinition, setDefinitionEnabled, reloadDefinitions
} from '@/api/agent'
import { getDocuments } from '@/api/knowledge'
import { listSkills, listProviders } from '@/api/settings'

// ========== 管理台状态 ==========
const definitions = reactive([])
const tools = reactive([])
const healthStatus = ref('checking')
const pendingRequests = ref({})
const pendingCount = ref(0)
const modalVisible = ref(false)
const editingId = ref(null)
const form = reactive({
  name: '', description: '', systemPrompt: '',
  toolIds: [], maxIterations: 5, temperature: 0.7, enabled: true,
  requireApproval: null,
  role: null, allowedWorkers: [],
  knowledgeDocumentIds: [], ragTopK: 4,
  skillIds: [],
  // V2.11.0 P2：R3 工具权限策略 + R5 库级知识绑定（null/空=旧行为，服务端强制）
  allowedTools: [], approvalPolicy: null, knowledgeBaseIds: []
})
// 路径黑名单以文本编辑（glob，逗号/换行分隔），提交时解析为 List<String>
const pathDenylistText = ref('')

/** 文本 → glob 清单（逗号/换行分隔，去空白去空项） */
function parseDenylistText(text) {
  return (text || '').split(/[\n,，]/).map(s => s.trim()).filter(Boolean)
}

// T5 创建向导：模板与知识库数据
const agentTemplates = computed(() => definitions.filter(d => (d.id || '').startsWith('template-')))
const knowledgeDocs = ref([])
const { t } = useI18n()
const wizardStep = ref(1) // 1=选模板 2=配置（创建模式专用）

// V2.14.0：库实体选项（config.knowledgeBaseIds 候选）与文档按库分组
const libraryOptions = ref([])

async function loadKnowledgeDocs() {
  try {
    const res = await getDocuments()
    const data = res?.data !== undefined ? res.data : res
    knowledgeDocs.value = (Array.isArray(data) ? data : []).filter(d => d.status === 2)
  } catch (e) { console.error('[Gewu] 知识库列表加载失败:', e) }
}

async function loadLibraryOptions() {
  try {
    const { listLibraries } = await import('@/api/knowledge')
    const res = await listLibraries()
    const data = res?.data !== undefined ? res.data : res
    libraryOptions.value = Array.isArray(data) ? data : []
  } catch (e) { console.error('[Gewu] 库列表加载失败:', e) }
}

const kbNameOf = (kbId) => libraryOptions.value.find(l => l.id === kbId)?.name || kbId

// 文档级绑定按库分组展示（组头 = 库名）
const knowledgeDocsByLibrary = computed(() => {
  const groups = new Map()
  for (const d of knowledgeDocs.value) {
    const kbId = d.kbId || 'default'
    if (!groups.has(kbId)) groups.set(kbId, [])
    groups.get(kbId).push(d)
  }
  return Array.from(groups.entries()).map(([kbId, docs]) => ({ kbId, libraryName: kbNameOf(kbId), docs }))
})

// V2.14.0 T2.1：模型供应商 → 模型两级选择（数据源 = llm_provider chat 行，按 vendor 分组）
const modelProviders = ref([])
const selectedVendor = ref(null)

async function loadModelProviders() {
  try {
    const res = await listProviders()
    const data = res?.data !== undefined ? res.data : res
    modelProviders.value = (Array.isArray(data) ? data : []).filter(p =>
      p.providerType === 'chat' || p.providerType === undefined)
  } catch (e) { console.error('[Gewu] 模型列表加载失败:', e) }
}

const modelVendors = computed(() => [...new Set(modelProviders.value.map(p => p.vendor || 'custom'))])

const modelsForVendor = computed(() => modelProviders.value.filter(p =>
  (p.vendor || 'custom') === selectedVendor.value))

// 由 form.modelId 反推所属供应商（编辑回显 / 选择供应商前的初始态）
watch(() => form.modelId, (modelId) => {
  if (!modelId) { selectedVendor.value = null; return }
  const provider = modelProviders.value.find(p => p.name === modelId)
  if (provider && (provider.vendor || 'custom') !== selectedVendor.value) {
    selectedVendor.value = provider.vendor || 'custom'
  }
})

watch(selectedVendor, (vendor) => {
  if (!vendor) { form.modelId = null; return }
  // 切换供应商时旧模型失效则清空（不跨供应商保留悬空引用）
  if (form.modelId && !modelsForVendor.value.some(m => m.name === form.modelId)) {
    form.modelId = null
  }
})

// V2.14.0 T2.1：Agent 级相似度阈值输入（空字符串/空 = 不设置，提交时转 null）
const ragThresholdInput = ref(null)

function applyTemplate(tpl) {
  Object.assign(form, {
    name: (tpl.name || '').replace(/（模板）/g, ''),
    description: tpl.description || '',
    systemPrompt: tpl.systemPrompt || '',
    toolIds: [...(tpl.toolIds || [])],
    maxIterations: tpl.config?.maxIterations ?? 5,
    temperature: tpl.config?.temperature ?? 0.7,
    requireApproval: tpl.config?.requireApproval ?? null,
    role: tpl.config?.role ?? null,
    allowedWorkers: [...(tpl.config?.allowedWorkers || [])],
    knowledgeDocumentIds: [...(tpl.config?.knowledgeDocumentIds || [])],
    ragTopK: tpl.config?.ragTopK ?? 4,
    skillIds: [...(tpl.config?.skillIds || [])],
    allowedTools: [...(tpl.config?.allowedTools || [])],
    approvalPolicy: tpl.config?.approvalPolicy ?? null,
    knowledgeBaseIds: [...(tpl.config?.knowledgeBaseIds || [])],
    enabled: true
  })
  pathDenylistText.value = (tpl.config?.sandboxPathDenylist || []).join(', ')
  wizardStep.value = 2
}

// P8b 审批策略展示文案
const approvalLabel = (v) => v === true ? t('agent.labels.allApproval') : v === false ? t('agent.labels.noApproval') : t('agent.labels.inherit')
// R1: master 可派发的子 Agent 候选（排除模板/自身/其他 master）
const workerCandidates = computed(() => definitions.filter(d =>
  !(d.id || '').startsWith('template-') && d.id !== editingId.value && d.config?.role !== 'master'
))

// R2：公共 Skill 库选项（只读展示，目录扫描产物）
const skillOptions = ref([])
async function loadSkills() {
  try {
    const res = await listSkills()
    const data = res?.data !== undefined ? res.data : res
    skillOptions.value = Array.isArray(data) ? data : []
  } catch (e) { console.error('[Gewu] Skill 列表加载失败:', e) }
}
let healthTimer = null
let pendingTimer = null

const healthText = computed(() =>
  healthStatus.value === 'UP' ? t('agent.health.up') : healthStatus.value === 'DOWN' ? t('agent.health.down') : t('agent.health.checking')
)
const enabledAgents = computed(() => definitions.filter(a => a.enabled))

// P20 分页状态（客户端切片；页大小 8）
const agentPage = ref(1)
const toolPage = ref(1)
const PAGE_SIZE = 8
const agentTotalPages = computed(() => Math.max(1, Math.ceil(definitions.length / PAGE_SIZE)))
const toolTotalPages = computed(() => Math.max(1, Math.ceil(tools.length / PAGE_SIZE)))
const pagedDefinitions = computed(() => definitions.slice((agentPage.value - 1) * PAGE_SIZE, agentPage.value * PAGE_SIZE))
const pagedTools = computed(() => tools.slice((toolPage.value - 1) * PAGE_SIZE, toolPage.value * PAGE_SIZE))

// ========== 调试台状态 ==========
const debugOpen = ref(false)
const messages = reactive([])
const history = reactive([])
const selectedAgentId = ref(null)
const inputMessage = ref('')
const loading = ref(false)
const activeHistoryIndex = ref(-1)
const messagesContainer = ref(null)
const textareaRef = ref(null)

const selectedAgentName = computed(() => {
  const a = definitions.find(x => x.id === selectedAgentId.value)
  return a ? a.name : ''
})

// P0/sec-02：renderMarkdown 由 @/utils/markdown 提供（marked + DOMPurify 净化）

watch(inputMessage, () => {
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    textareaRef.value.style.height = Math.min(textareaRef.value.scrollHeight, 120) + 'px'
  }
})

async function scrollToBottom() {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// ========== 管理台逻辑 ==========
async function loadDefinitions() {
  try {
    const res = await listDefinitions()
    if (res.code === 200 && Array.isArray(res.data)) {
      definitions.length = 0
      res.data.forEach(a => definitions.push(a))
    }
  } catch (e) { console.warn('加载 Agent 定义失败:', e) }
}

async function loadTools() {
  try {
    const res = await getAgentTools()
    if (res.code === 200 && Array.isArray(res.data)) {
      tools.length = 0
      res.data.forEach(t => tools.push(t))
    }
  } catch (e) { console.warn('加载工具清单失败:', e) }
}

async function checkHealth() {
  try {
    const res = await agentHealth()
    healthStatus.value = (res.code === 200 && res.data && res.data.status) ? res.data.status : 'DOWN'
  } catch { healthStatus.value = 'DOWN' }
}

async function loadPending() {
  try {
    const res = await getPendingApprovals()
    if (res.code === 200 && res.data) {
      pendingRequests.value = res.data.requests || {}
      pendingCount.value = res.data.count || 0
    }
  } catch (e) { /* 静默 */ }
}

async function approvePending(id) {
  try {
    const res = await approveToolCall(id)
    if (res.code === 200) {
      antdMessage.success(t('agent.msgs.approved'))
      loadPending()
    } else {
      antdMessage.error(res.message || t('agent.msgs.approveFailed'))
    }
  } catch (e) { antdMessage.error(t('agent.msgs.exception') + e.message) }
}

async function rejectPending(id) {
  try {
    const res = await rejectToolCall(id, t('agent.msgs.rejectedBy'))
    if (res.code === 200) {
      antdMessage.info(t('agent.msgs.rejectedInfo'))
      loadPending()
    } else {
      antdMessage.error(res.message || t('agent.msgs.opFailed'))
    }
  } catch (e) { antdMessage.error(t('common.exception') + e.message) }
}

function openCreateModal() {
  editingId.value = null
  Object.assign(form, { name: '', description: '', systemPrompt: '', toolIds: [], maxIterations: 5, temperature: 0.7, enabled: true, requireApproval: null, role: null, allowedWorkers: [], knowledgeDocumentIds: [], ragTopK: 4, skillIds: [], allowedTools: [], approvalPolicy: null, knowledgeBaseIds: [], modelId: null })
  pathDenylistText.value = ''
  ragThresholdInput.value = null
  wizardStep.value = 1
  loadKnowledgeDocs()
  loadLibraryOptions()
  loadSkills()
  loadModelProviders()
  modalVisible.value = true
}

function openEditModal(agent) {
  editingId.value = agent.id
  Object.assign(form, {
    name: agent.name,
    description: agent.description || '',
    systemPrompt: agent.systemPrompt || '',
    toolIds: [...(agent.toolIds || [])],
    maxIterations: agent.config?.maxIterations ?? 5,
    temperature: agent.config?.temperature ?? 0.7,
    enabled: agent.enabled !== false,
    requireApproval: agent.config?.requireApproval ?? null,
    role: agent.config?.role ?? null,
    allowedWorkers: [...(agent.config?.allowedWorkers || [])],
    knowledgeDocumentIds: [...(agent.config?.knowledgeDocumentIds || [])],
    ragTopK: agent.config?.ragTopK ?? 4,
    skillIds: [...(agent.config?.skillIds || [])],
    allowedTools: [...(agent.config?.allowedTools || [])],
    approvalPolicy: agent.config?.approvalPolicy ?? null,
    knowledgeBaseIds: [...(agent.config?.knowledgeBaseIds || [])]
  })
  pathDenylistText.value = (agent.config?.sandboxPathDenylist || []).join(', ')
  ragThresholdInput.value = agent.config?.ragSimilarityThreshold ?? null
  loadLibraryOptions()
  loadModelProviders()
  modalVisible.value = true
}

async function submitModal() {
  const payload = {
    name: form.name,
    description: form.description,
    systemPrompt: form.systemPrompt,
    toolIds: form.toolIds,
    modelId: form.modelId || null,
    maxIterations: form.maxIterations,
    temperature: form.temperature,
    enabled: form.enabled,
    requireApproval: form.requireApproval,
    role: form.role,
    allowedWorkers: form.allowedWorkers,
    knowledgeDocumentIds: form.knowledgeDocumentIds,
    ragTopK: form.ragTopK,
    skillIds: form.skillIds,
    // V2.11.0 P2：R3 工具权限策略 + R5 库级知识绑定（走既有 AgentDefinitionRequest 契约）
    allowedTools: form.allowedTools,
    approvalPolicy: form.approvalPolicy,
    sandboxPathDenylist: parseDenylistText(pathDenylistText.value),
    knowledgeBaseIds: form.knowledgeBaseIds,
    // V2.14.0 T2.1：Agent 级相似度阈值（空 = null 走全局）
    ragSimilarityThreshold: (typeof ragThresholdInput.value === 'number' && !isNaN(ragThresholdInput.value))
      ? ragThresholdInput.value : null,
  }
  try {
    let res
    if (editingId.value) {
      res = await updateDefinition({ id: editingId.value, ...payload })
    } else {
      res = await createDefinition(payload)
    }
    if (res.code === 200) {
      antdMessage.success(editingId.value ? t('agent.msgs.updated') : t('agent.msgs.created'))
      modalVisible.value = false
      await reloadDefinitions().catch(() => {})
      loadDefinitions()
    } else {
      antdMessage.error(res.message || t('agent.msgs.saveFailed'))
    }
  } catch (e) { antdMessage.error(t('common.exception') + e.message) }
}

async function toggleEnabled(agent) {
  try {
    const res = await setDefinitionEnabled(agent.id, !agent.enabled)
    if (res.code === 200) {
      agent.enabled = !agent.enabled
      await reloadDefinitions().catch(() => {})
      antdMessage.success(agent.enabled ? t('agent.msgs.enabledMsg') : t('agent.msgs.disabledMsg'))
    } else {
      antdMessage.error(res.message || t('agent.msgs.opFailed'))
    }
  } catch (e) { antdMessage.error(t('common.exception') + e.message) }
}

async function handleDelete(agent) {
  if (!window.confirm(t('agent.msgs.deleteConfirm', { name: agent.name }))) return
  try {
    const res = await deleteDefinition(agent.id)
    if (res.code === 200) {
      antdMessage.success(t('agent.msgs.deleted'))
      loadDefinitions()
    } else {
      antdMessage.error(res.message || t('agent.msgs.deleteFailed'))
    }
  } catch (e) { antdMessage.error(t('common.exception') + e.message) }
}

// ========== 调试台逻辑（原 AgentView 对话） ==========
function toggleAgent(id) {
  selectedAgentId.value = selectedAgentId.value === id ? null : id
}

function quickAsk(q) {
  inputMessage.value = q
  sendMessage()
}

async function sendMessage() {
  const text = inputMessage.value.trim()
  if (!text || loading.value) return

  messages.push({ role: 'user', content: text })
  inputMessage.value = ''
  loading.value = true
  await scrollToBottom()

  const agentMsg = reactive({
    role: 'agent',
    finalAnswer: '',
    streamingText: '',
    iterations: [],
    iterationCount: 0,
    toolsUsed: [],
    showReasoning: true,
    streaming: true,
    approval: null
  })
  messages.push(agentMsg)
  await scrollToBottom()

  const findIteration = (n) => {
    let it = agentMsg.iterations.find(x => x.iteration === n)
    if (!it) {
      it = { iteration: n, thought: '', toolName: '', toolInput: '', observation: '' }
      agentMsg.iterations.push(it)
    }
    return it
  }

  try {
    await agentChatStream(
      { message: text, agentId: selectedAgentId.value || undefined },
      {
        onIteration: (e) => { agentMsg.iterationCount = e.iteration || 0; scrollToBottom() },
        onDelta: (e) => {
          agentMsg.streamingText = (agentMsg.streamingText || '') + (e.content || '')
          scrollToBottom()
        },
        onThought: (e) => { const it = findIteration(e.iteration); it.thought = (it.thought || '') + (e.content || ''); scrollToBottom() },
        onAction: (e) => {
          const it = findIteration(e.iteration); it.toolName = e.toolName; it.toolInput = e.toolInput
          const cur = findIteration(e.iteration)
          if (!cur.thought && agentMsg.streamingText) {
            cur.thought = agentMsg.streamingText
            agentMsg.streamingText = ''
          }
          scrollToBottom()
        },
        onToolResult: (e) => {
          const it = findIteration(e.iteration)
          it.toolName = e.toolName
          it.observation = e.content
          if (!agentMsg.toolsUsed.includes(e.toolName)) agentMsg.toolsUsed.push(e.toolName)
          scrollToBottom()
        },
        onApprovalRequired: (e) => {
          agentMsg.approval = {
            toolCallId: e.toolCallId,
            toolName: e.toolName,
            toolInput: e.toolInput,
            done: false,
            result: ''
          }
          scrollToBottom()
        },
        onDone: (e) => {
          agentMsg.finalAnswer = e.content || agentMsg.streamingText || ''
          agentMsg.streamingText = ''
          agentMsg.iterationCount = e.iteration || agentMsg.iterationCount
          if (e.toolsUsed) agentMsg.toolsUsed = e.toolsUsed
          agentMsg.streaming = false
          loading.value = false
          history.unshift({
            question: text,
            iterationCount: agentMsg.iterationCount,
            toolsUsed: [...agentMsg.toolsUsed]
          })
          if (history.length > 10) history.pop()
          scrollToBottom()
        },
        onError: (e) => {
          agentMsg.finalAnswer = e && e.message ? t('agent.msgs.failPrefix', { msg: e.message }) : t('agent.msgs.reqFailed')
          agentMsg.streamingText = ''
          agentMsg.streaming = false
          loading.value = false
          scrollToBottom()
        }
      }
    )
  } finally {
    loading.value = false
    agentMsg.streaming = false
  }
}

async function approve(msg, idx) {
  if (!msg.approval || msg.approval.done) return
  msg.approval.done = true
  try {
    const res = await approveToolCall(msg.approval.toolCallId)
    msg.approval.result = res.code === 200
      ? t('agent.msgs.approvedRunning')
      : t('agent.msgs.failPrefix', { msg: res.message || t('agent.msgs.approveFailed') })
  } catch (e) {
    msg.approval.result = t('agent.msgs.failPrefix', { msg: e.message })
  }
}

async function reject(msg, idx) {
  if (!msg.approval || msg.approval.done) return
  msg.approval.done = true
  try {
    const res = await rejectToolCall(msg.approval.toolCallId, t('agent.msgs.userRejected'))
    msg.approval.result = res.code === 200
      ? t('agent.msgs.rejectedContinuing')
      : t('agent.msgs.failPrefix', { msg: res.message || t('agent.msgs.opFailed') })
  } catch (e) {
    msg.approval.result = t('agent.msgs.failPrefix', { msg: e.message })
  }
}

onMounted(() => {
  checkHealth()
  loadDefinitions()
  loadTools()
  loadPending()
  healthTimer = setInterval(() => { checkHealth(); loadPending() }, 30000)
})

onUnmounted(() => {
  if (healthTimer) clearInterval(healthTimer)
  if (pendingTimer) clearInterval(pendingTimer)
})
</script>

<style lang="scss" scoped>
.agent-view {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow-y: auto;
}

/* ===== 管理控制台 ===== */
.console-section {
  padding: 20px 24px 8px;
}

.console-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;

  h2 { font-size: var(--text-lg); color: var(--text-primary); }
}

.console-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.health-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: var(--text-xs);
  background: rgba(var(--danger-rgb), 0.12);
  color: var(--danger-text);

  &.up {
    background: rgba(var(--success-rgb), 0.12);
    color: var(--success);
  }

  .health-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
  }
}

.btn-primary {
  padding: 7px 16px;
  border-radius: var(--radius-md);
  border: none;
  background: var(--accent-600);
  color: var(--paper, #FFFFFF);
  font-size: var(--text-sm);
  font-weight: 600;
  cursor: pointer;

  &:hover { background: var(--accent-700); }
}

.agents-table-wrap {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
  margin-bottom: 16px;
}

.agents-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);

  th {
    text-align: left;
    padding: 10px 14px;
    background: var(--bg-tertiary);
    color: var(--text-secondary);
    font-weight: 600;
    border-bottom: 1px solid var(--border-color);
  }

  td {
    padding: 10px 14px;
    border-bottom: 1px solid var(--border-color);
    color: var(--text-primary);
  }

  tr:last-child td { border-bottom: none; }

  .td-name { font-weight: 600; }
  .td-desc {
    color: var(--text-secondary);
    max-width: 260px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .td-actions {
  /* V2.13.2 对齐修复：td 上 display:flex 破坏 table-cell 布局，行内底边框错位 */
  vertical-align: middle;
  white-space: nowrap;
}
.td-actions .btn-sm + .btn-sm { margin-left: 6px; }
  .empty-row {
    text-align: center;
    color: var(--text-secondary);
    padding: 24px;
  }
}

.status-pill {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: var(--text-2xs);

  &.on { background: rgba(var(--success-rgb), 0.12); color: var(--success); }
  &.off { background: rgba(var(--text-400-rgb), 0.15); color: var(--text-tertiary); }
}

/* P8b 审批策略徽章 */
.title-icon { width: 18px; height: 18px; margin-right: 8px; vertical-align: -3px; color: var(--accent-text); }

.approval-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: var(--text-2xs);
  background: rgba(var(--text-400-rgb), 0.15);
  color: var(--text-tertiary);

  &.ba-strict { background: rgba(var(--warning-rgb), 0.14); color: var(--warning); }
  &.ba-trust { background: rgba(var(--success-rgb), 0.12); color: var(--success); }
}

.approval-select {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-tertiary);
  color: var(--text-primary);
  font-size: var(--text-sm);
}

.tool-chip {
  display: inline-block;
  font-size: var(--text-2xs);
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  margin-right: 4px;
}

.console-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 8px;
}

.console-card {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 14px 16px;

  h3 { font-size: var(--text-base); margin-bottom: 12px; color: var(--text-primary); }
}


/* P20 分页条（样式对齐监控页调用日志分页） */
.pagination-bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  margin-top: 14px;
}
.page-info {
  font-size: var(--text-xs);
  color: var(--text-400);
  font-family: var(--font-mono);
}
.page-btn {
  height: 32px;
  padding: 0 14px;
  border: 1px solid var(--border-base);
  border-radius: var(--radius-md);
  background: var(--bg-secondary);
  font-size: var(--text-xs);
  color: var(--text-600);
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  font-family: inherit;
}
.page-btn:hover:not(:disabled) { border-color: var(--accent-300); color: var(--accent-text); }
.page-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.tools-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
  table-layout: fixed;
}
.tools-table th {
  text-align: left;
  padding: 8px 12px;
  font-weight: 600;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-base);
  font-size: var(--text-xs);
  white-space: nowrap;
}
.tools-table td {
  padding: 9px 12px;
  border-bottom: 1px solid var(--border-low);
  vertical-align: top;
}
/* 列宽分配：名称 30% / 审批策略固定 96px / 说明占满剩余 */
.tools-table th.tt-name, .tools-table td.tt-name { width: 30%; }
.tools-table th.tt-approval, .tools-table td.tt-approval { width: 96px; white-space: nowrap; }
.tools-table th.tt-desc, .tools-table td.tt-desc { width: auto; }
.tools-row:hover td { background: var(--accent-soft); }
.tool-code {
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--text-primary);
  font-weight: 600;
  word-break: break-all; /* MCP 工具名很长，允许断行不撑破列 */
}
.tt-approval .approval-tag {
  display: inline-block;
  white-space: nowrap; /* 「自动执行」四字绝不竖排 */
  font-size: var(--text-2xs);
  padding: 2px 9px;
}
.tt-desc { color: var(--text-secondary); font-size: 12.5px; line-height: 1.55; }


.approval-tag {
  font-size: 10px;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(var(--success-rgb), 0.12);
  color: var(--success);

  &.required {
    background: rgba(var(--warning-rgb), 0.12);
    color: var(--warning);
  }
}

.pending-item {
  padding: 10px;
  border-radius: var(--radius-md);
  background: rgba(var(--warning-rgb), 0.06);
  border: 1px solid rgba(var(--warning-rgb), 0.25);
  margin-bottom: 8px;

  .pending-tool { font-size: var(--text-sm); font-weight: 600; color: var(--warning); }
  .pending-args {
    font-size: var(--text-2xs);
    color: var(--text-secondary);
    margin: 5px 0;
    code { background: var(--surface-inset); padding: 1px 5px; border-radius: var(--radius-xs); }
  }
  .pending-actions { display: flex; gap: 6px; }
}

.btn-sm {
  padding: 4px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: var(--text-xs);
  cursor: pointer;

  &:hover { background: var(--surface-hover); }
  &.ok { background: var(--success); border-color: var(--success); color: var(--paper, #FFFFFF); }
  &.danger { background: rgba(var(--danger-rgb), 0.9); border-color: transparent; color: var(--paper, #FFFFFF); }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
}

/* ===== 调试台（卡片化，与上方工具清单/待审批卡片视觉统一）===== */
.debug-section {
  margin: 0 24px 24px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  background: var(--bg-secondary);
  overflow: hidden;
  flex-shrink: 0;
}

.debug-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 12px 16px;
  background: var(--bg-tertiary);
  border: none;
  color: var(--text-primary);
  font-size: var(--text-sm);
  font-weight: 600;
  cursor: pointer;
  text-align: left;
}

.toggle-arrow {
  display: inline-block;
  transition: transform 0.15s;
  &.open { transform: rotate(90deg); }
}

/* 调试台内部布局（原 AgentView 对话区双栏，独立类名避免与页面根 .agent-view 冲突） */
.debug-console {
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 480px;
  min-height: 0;
  flex-shrink: 0;
  overflow: hidden;
  border-top: 1px solid var(--border-color);
}

.debug-console .agent-sidebar {
  width: 280px;
  flex-shrink: 0;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  overflow-y: auto;
  padding-bottom: 16px;
}

.debug-console .panel-header {
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.debug-console .panel-title {
  font-weight: 600;
  font-size: 15px;
  color: var(--text-primary);
}

.debug-console .panel-section {
  padding: 14px 16px 4px;
}

.debug-console .section-title {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--text-secondary);
  /* V2.13.1 UI 修复轮 P2：去全大写字距 label（FAIL 67），句子式小标签 */
  text-transform: none;
  letter-spacing: normal;
  overflow-wrap: break-word;
  min-width: 0;
  margin-bottom: 10px;
}

.debug-console .agents-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.debug-console .agent-item {
  padding: 10px 12px;
  border-radius: var(--radius-semilg);
  border: 1px solid var(--border-color);
  background: var(--bg-tertiary);
  cursor: pointer;
  transition: color 0.15s, background-color 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.15s;

  &:hover { background: var(--surface-hover); }
  &.selected {
    border-color: var(--accent-text);
    background: rgba(var(--accent-rgb), 0.08);
  }

  .agent-name { font-size: var(--text-sm); font-weight: 600; color: var(--text-primary); }
  .agent-desc {
    font-size: var(--text-xs);
    color: var(--text-secondary);
    margin-top: 3px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

.debug-console .history-section { margin-top: 8px; }

.debug-console .history-item {
  padding: 8px 10px;
  border-radius: var(--radius-md);
  cursor: pointer;
  margin-bottom: 6px;

  &:hover, &.active { background: rgba(var(--accent-rgb), 0.08); }

  .history-question {
    font-size: var(--text-xs);
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .history-meta { font-size: var(--text-2xs); color: var(--text-secondary); margin-top: 3px; }
}

.debug-console .agent-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.debug-console .messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.debug-console .welcome {
  margin: auto;
  max-width: 560px;
  text-align: center;
  padding: 32px 20px;

  .welcome-icon { font-size: 48px; margin-bottom: 10px; }
  h2 { font-size: 22px; color: var(--text-primary); margin-bottom: 8px; }
  p { color: var(--text-secondary); margin-bottom: 18px; }
}

.debug-console .quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;

  button {
    padding: 8px 14px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
    background: var(--bg-secondary);
    color: var(--text-primary);
    font-size: var(--text-sm);
    cursor: pointer;
    transition: color 0.15s, background-color 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.15s;

    &:hover {
      border-color: var(--accent-text);
      color: var(--accent-text);
    }
  }
}

.debug-console .message-row {
  display: flex;
  gap: 10px;
  margin-bottom: 18px;

  &.user { flex-direction: row-reverse; }

  .avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: var(--bg-tertiary);
    border: 1px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-md);
    flex-shrink: 0;

    /* V2.13.1 UI 修复轮 P2：字母徽章替代 emoji 头像（FAIL 30a） */
    &.avatar-ai {
      background: var(--accent-soft);
      color: var(--accent-text);
      font-size: var(--text-xs);
      font-weight: 700;
      font-family: var(--font-mono);
    }
    &.avatar-user {
      background: rgba(var(--text-400-rgb), 0.14);
      color: var(--text-700);
      font-size: var(--text-sm);
      font-weight: 700;
    }
  }
}

.debug-console .message-bubble {
  max-width: 720px;
  padding: 10px 14px;
  border-radius: var(--radius-lg);
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);

  .user & {
    background: rgba(var(--accent-rgb), 0.08);
    border-color: rgba(var(--accent-rgb), 0.25);
  }
}

.debug-console .message-text {
  font-size: var(--text-base);
  line-height: 1.6;
  color: var(--text-primary);
  word-break: break-word;

  &.markdown-body :deep(p) { margin-bottom: 8px; &:last-child { margin-bottom: 0; } }
  &.markdown-body :deep(code) {
    background: var(--bg-tertiary);
    padding: 1px 6px;
    border-radius: var(--radius-xs);
    font-size: var(--text-sm);
  }
  &.markdown-body :deep(pre) {
    background: var(--bg-tertiary);
    padding: 10px 12px;
    border-radius: var(--radius-md);
    overflow-x: auto;
    code { background: none; padding: 0; }
  }
  &.markdown-body :deep(ul), &.markdown-body :deep(ol) { padding-left: 20px; margin-bottom: 8px; }
}

.debug-console .typing-dots {
  display: inline-flex;
  gap: 4px;
  padding: 6px 0;

  span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--text-secondary);
    animation: blink 1.2s infinite;

    &:nth-child(2) { animation-delay: 0.2s; }
    &:nth-child(3) { animation-delay: 0.4s; }
  }
}

@keyframes blink {
  0%, 80%, 100% { opacity: 0.25; }
  40% { opacity: 1; }
}

.debug-console .approval-box {
  margin-bottom: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-semilg);
  background: rgba(var(--warning-rgb), 0.08);
  border: 1px solid rgba(var(--warning-rgb), 0.35);

  .approval-title { font-size: var(--text-sm); font-weight: 600; color: var(--warning); }
  .approval-detail {
    font-size: var(--text-xs);
    color: var(--text-primary);
    margin: 6px 0;
    code {
      background: var(--surface-inset);
      padding: 1px 6px;
      border-radius: var(--radius-xs);
      font-size: var(--text-2xs);
    }
  }
  .approval-actions {
    display: flex;
    gap: 8px;
    margin-top: 8px;

    button {
      padding: 5px 12px;
      border-radius: var(--radius-md);
      border: none;
      font-size: var(--text-xs);
      cursor: pointer;

      &:disabled { opacity: 0.5; cursor: not-allowed; }
    }
    .btn-approve { background: var(--success); color: var(--paper, #FFFFFF); }
    .btn-reject { background: rgba(var(--danger-rgb), 0.9); color: var(--paper, #FFFFFF); }
  }
  .approval-result {
    margin-top: 8px;
    font-size: var(--text-xs);
    color: var(--text-secondary);
  }
}

.debug-console .reasoning-block { margin-bottom: 8px; }

.debug-console .reasoning-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--accent-text);
  font-size: var(--text-xs);
  cursor: pointer;
  padding: 2px 0;
}

.debug-console .reasoning-timeline {
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-semilg);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
}

.debug-console .timeline-step {
  padding: 8px 0;
  border-bottom: 1px dashed var(--border-color);

  &:last-child { border-bottom: none; }
}

.debug-console .step-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;

  .step-badge {
    font-size: 10px;
    font-weight: 600;
    padding: 1px 7px;
    border-radius: 999px;
    background: rgba(var(--accent-rgb), 0.12);
    color: var(--accent-text);
  }
  .step-tool {
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--text-primary);
  }
}

.debug-console .step-item {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  margin-bottom: 4px;
  line-height: 1.5;
  word-break: break-word;

  .step-label {
    display: inline-block;
    font-size: 10px;
    font-weight: 700;
    color: var(--text-secondary);
    text-transform: uppercase;
    margin-right: 6px;
    opacity: 0.8;
  }
  code {
    background: var(--bg-secondary);
    padding: 1px 5px;
    border-radius: var(--radius-xs);
    font-size: var(--text-2xs);
    color: var(--text-primary);
  }
}

.debug-console .input-area {
  padding: 12px 24px 16px;
  border-top: 1px solid var(--border-color);
}

.debug-console .input-wrapper {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;

  textarea {
    width: 100%;
    padding: 10px 14px;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-color);
    background: var(--bg-secondary);
    color: var(--text-primary);
    font-size: var(--text-base);
    font-family: inherit;
    resize: none;
    outline: none;
    transition: border-color 0.15s;

    &:focus { border-color: var(--accent-text); }
  }
}

.debug-console .input-actions {
  width: 100%;
  max-width: 720px;
  margin: 8px auto 0;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .input-hint {
    font-size: var(--text-xs);
    color: var(--text-secondary);
  }

  .send-btn {
    padding: 8px 22px;
    border-radius: var(--radius-md);
    border: none;
    background: var(--accent-600);
    color: var(--paper, #FFFFFF);
    font-size: var(--text-sm);
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.15s;

    &:disabled { opacity: 0.5; cursor: not-allowed; }
    &:not(:disabled):hover { background: var(--accent-700); }
  }
}

/* ===== 弹窗 ===== */
/* ---- T5 创建向导：模板卡片与知识库绑定 ---- */
.tpl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 10px;
  margin-bottom: 6px;
}

.tpl-card {
  text-align: left;
  /* V2.13.1 UI 修复轮 P1：弹窗内嵌模板卡去掉自身底色与阴影，单一包容层（FAIL 4） */
  border: 1px solid var(--border-color, var(--border-base));
  background: transparent;
  border-radius: var(--radius-semilg);
  padding: 12px;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
}

.tpl-card:hover {
  border-color: var(--accent-text);
  background: var(--accent-soft, rgba(var(--accent-rgb), 0.06));
}

.tpl-card.blank {
  border-style: dashed;
  color: var(--text-secondary, var(--text-secondary));
}

.tpl-name {
  font-weight: 600;
  font-size: var(--text-sm);
  color: var(--text-primary, var(--text-800));
  margin-bottom: 4px;
}

.tpl-desc {
  font-size: var(--text-xs);
  color: var(--text-secondary, var(--text-secondary));
  overflow-wrap: break-word;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.kb-row {
  max-height: 120px;
  overflow-y: auto;
}

.kb-item span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 180px;
  display: inline-block;
  vertical-align: middle;
}

.kb-empty {
  font-size: var(--text-xs);
  color: var(--text-secondary, var(--text-secondary));
}

/* V2.14.0：文档按库分组的组头（换行独占一行） */
.kb-group-label {
  flex-basis: 100%;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--accent, #3370ff);
  padding: 4px 0 2px;
  border-bottom: 1px solid var(--border-base, #eee);
}

.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(var(--accent-rgb), 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  width: 560px;
  max-height: 84vh;
  overflow-y: auto;
  background: var(--bg-primary, #fff);
  border-radius: var(--radius-mdlg);
  padding: 22px 24px;
  box-shadow: var(--shadow-6);

  h3 { font-size: var(--text-md); margin-bottom: 16px; color: var(--text-primary); }
}

.form-grid {
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 12px 14px;
  align-items: start;

  label {
    font-size: var(--text-sm);
    color: var(--text-secondary);
    padding-top: 7px;
  }

  input, textarea {
    width: 100%;
    padding: 7px 11px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
    background: var(--bg-secondary);
    color: var(--text-primary);
    font-size: var(--text-sm);
    font-family: inherit;
    outline: none;

    &:focus { border-color: var(--accent-text); }
  }

  input[type='checkbox'] { width: auto; padding: 0; }
  .single-check { justify-self: start; }
}

// V2.11.0 P2：路径黑名单输入（glob 清单）
.denylist-input {
  font-family: var(--font-mono, monospace);
  font-size: 12.5px;
  resize: vertical;
}

.checkbox-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

  .checkbox-item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: var(--text-sm);
    color: var(--text-primary);
    padding-top: 0;
  }
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}
.role-badge {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 8px;
  border-radius: var(--radius-semilg);
  font-size: var(--text-2xs);
  font-weight: 600;
  vertical-align: middle;
}
.role-badge.master {
  background: rgba(var(--warning-rgb), 0.15);
  color: var(--warning-strong, #AD6800);
  border: 1px solid rgba(var(--warning-rgb), 0.45);
}
</style>
