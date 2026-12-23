<template>
  <div class="chat-view">
    <!-- 左侧：会话列表 -->
    <aside class="sidebar-panel">
      <div class="panel-header">
        <h3 class="sessions-heading">
  <svg aria-hidden="true" class="sessions-heading-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
  {{ $t('chat.sessions.title') }}
</h3>
        <button class="btn-icon" @click="handleCreateSession" :title="$t('chat.sessions.newSession')" :aria-label="$t('chat.sessions.newSession')">+</button>
      </div>
      <div class="session-list">
        <template v-for="group in groupedSessions" :key="group.name">
          <div v-if="group.name" class="session-group-header" @click="toggleGroup(group.name)">
            <span class="group-caret" :class="{ collapsed: collapsedGroups.has(group.name) }">▾</span>
            <span class="group-name">{{ group.name }}</span>
            <span class="group-count">{{ group.items.length }}</span>
            <button class="group-del" :title="$t('chat.sessions.delGroup')" :aria-label="$t('chat.sessions.delGroup')" @click.stop="handleDissolveGroup(group.name)">×</button>
          </div>
          <template v-for="s in group.items" :key="s.id">
            <div
              v-show="!group.name || !collapsedGroups.has(group.name)"
              class="session-item"
              :class="{ active: s.id === chatStore.sessionId, child: s.parentSessionId }"
              @click="handleSelectSession(s.id)"
            >
              <span class="session-name"><span v-if="s.parentSessionId" class="child-tag">{{ $t('chat.sessions.childTag') }}</span>{{ sessionTitle(s) }}</span>
              <span class="session-actions">
                <button class="btn-op" :title="$t('chat.sessions.rename')" :aria-label="$t('chat.sessions.rename')" @click.stop="openRename(s)"><svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg></button>
                <button class="btn-op" :title="$t('chat.sessions.moveToGroup')" :aria-label="$t('chat.sessions.moveToGroup')" @click.stop="openMove(s)"><svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg></button>
                <button class="btn-op" :title="$t('chat.sessions.derive')" :aria-label="$t('chat.sessions.derive')" @click.stop="handleDerive(s)"><svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3"/><path d="M12 10v6"/><path d="M9 16h6"/><path d="M12 16v5"/></svg></button>
                <button class="btn-del" :title="$t('chat.sessions.delSession')" :aria-label="$t('chat.sessions.delSession')" @click.stop="handleDeleteSession(s.id)">×</button>
              </span>
            </div>
          </template>
        </template>
        <div v-if="chatStore.sessions.length === 0" class="empty-hint">{{ $t('chat.sessions.empty') }}</div>
      </div>

      <!-- T2.1 重命名弹窗 -->
      <div v-if="renameOpen" class="modal-mask" @click.self="renameOpen = false">
        <div class="mini-modal">
          <div class="mini-modal-title">{{ $t('chat.rename.title') }}</div>
          <input v-model="renameValue" class="mini-input" maxlength="100" @keyup.enter="confirmRename" />
          <div class="mini-modal-actions">
            <GButton variant="ghost" size="sm" @click="renameOpen = false">{{ $t('common.cancel') }}</GButton>
            <GButton variant="primary" size="sm" @click="confirmRename">{{ $t('chat.rename.save') }}</GButton>
          </div>
        </div>
      </div>

      <!-- T2.2 归组弹窗 -->
      <div v-if="moveOpen" class="modal-mask" @click.self="moveOpen = false">
        <div class="mini-modal">
          <div class="mini-modal-title">{{ $t('chat.move.title', { name: moveTargetTitle }) }}</div>
          <div class="group-choices">
            <button
              v-for="g in availableGroups"
              :key="g"
              class="group-choice"
              @click="confirmMove(g)"
            >{{ g }}</button>
          </div>
          <div class="mini-modal-title" style="margin-top: 10px">{{ $t('chat.move.orNew') }}</div>
          <input v-model="newGroupName" class="mini-input" maxlength="50" :placeholder="$t('chat.move.namePh')" @keyup.enter="confirmMove(newGroupName)" />
          <div class="mini-modal-actions">
            <GButton variant="ghost" size="sm" @click="confirmMove('')">{{ $t('chat.move.toDefault') }}</GButton>
            <GButton variant="primary" size="sm" :disabled="!(newGroupName || '').trim()" @click="confirmMove(newGroupName)">{{ $t('chat.move.createAndMove') }}</GButton>
            <GButton variant="ghost" size="sm" @click="moveOpen = false">{{ $t('common.cancel') }}</GButton>
          </div>
        </div>
      </div>

    </aside>

    <!-- 主聊天区 -->
    <main class="chat-main">
      <!-- 消息列表 -->
      <div class="messages-container" ref="messagesContainer" @click="onStreamClick">
        <div v-if="chatStore.messages.length === 0 && !chatStore.isLoading" class="welcome">
          <!-- P2 品牌向微动效：欢迎区竹芽入场（motion-v，reduced-motion 自动降级） -->
          <Motion
            class="welcome-icon"
            :initial="{ opacity: 0, scale: 0.6, y: 12 }"
            :animate="{ opacity: 1, scale: 1, y: 0 }"
            :transition="{ type: 'spring', stiffness: 260, damping: 18 }"
          ><svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/></svg></Motion>
          <motion.h2
            :initial="{ opacity: 0, y: 8 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.4, ease: [0.2, 0, 0, 1], delay: 0.08 }"
          >{{ $t('chat.hero.title') }}</motion.h2>
          <motion.p
            :initial="{ opacity: 0, y: 8 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.4, ease: [0.2, 0, 0, 1], delay: 0.16 }"
          >{{ $t('chat.hero.sub') }}</motion.p>
          <div class="quick-actions">
            <button class="quick-btn" @click="applyQuickQuestion($t('chat.hero.q1'))">
              {{ $t('chat.hero.q1Label') }}
            </button>
            <button class="quick-btn" @click="applyQuickQuestion($t('chat.hero.q2'))">
              {{ $t('chat.hero.q2Label') }}
            </button>
            <button class="quick-btn" @click="applyQuickQuestion($t('chat.hero.q3'))">
              {{ $t('chat.hero.q3Label') }}
            </button>
          </div>
        </div>

        <!-- T4.4 融合稿 D：卷首元信息横条（承 B，轻量一条） -->
        <SessionStrip
          v-if="chatStore.messages.length"
          :name="stripSessionName"
          :model="stripModel"
          :retrieval="stripRetrieval"
          :date="stripDate"
        />

        <template v-for="(msg, index) in chatStore.messages" :key="msg.id || index">
          <!-- T4.4 融合稿 D：assistant 消息以 run 卡呈现（承 C） -->
          <RunCard
            v-if="msg.role === 'assistant' && msg.contentType !== 'compact'"
            :msg="msg"
            :index="index"
            :duration-ms="assistantDurationMs(index)"
            :doc-name-map="knowledgeDocNameMap"
          >
            <div class="run-body-inner">
              <!-- P8a 智能模式：RAG 提示 + 审批卡片 + 工具时间线 -->
              <div v-if="msg.ragHits !== undefined" class="rag-badge" :class="{ miss: msg.ragHits <= 0 }">
                {{ msg.ragHits > 0 ? $t('chat.msg.ragHits', { n: msg.ragHits }) : msg.ragHits === 0 ? $t('chat.msg.ragEmpty') : $t('chat.msg.ragFailed') }}
              </div>
              <ApprovalCard
                v-if="msg.approval"
                :tool-name="msg.approval.toolName"
                :tool-input="msg.approval.toolInput"
                :done="msg.approval.done"
                :result="msg.approval.result"
                @approve="approveTool(msg)"
                @reject="rejectTool(msg)"
              />
              <ReasoningTimeline
                v-if="msg.toolIterations && msg.toolIterations.length"
                :iterations="msg.toolIterations"
                :show="msg.showReasoning"
                @toggle="msg.showReasoning = !msg.showReasoning"
              />

              <!-- V2.11.0：子代理运行组（SSE subagent_* 事件按 runId 归并；无事件不渲染） -->
              <SubagentRunGroup
                v-if="msg.subagentRuns && msg.subagentRuns.length"
                :runs="msg.subagentRuns"
              />

              <!-- V2.5.0 M1.4：消息附图（缩略图，点击可放大） -->
              <div v-if="msg.imageUrls && msg.imageUrls.length" class="message-images">
                <a
                  v-for="(u, i) in msg.imageUrls"
                  :key="i"
                  :href="u"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="message-image-link"
                >
                  <img :src="u" :alt="$t('chat.msg.attachAlt')" class="message-image" />
                </a>
              </div>

              <!-- V2.13.1：生成中占位（刷新后流未落库）——空内容时显示 typing 动画，替代塌陷空白 -->
              <div v-if="msg.streaming && !msg.content" class="typing-dots">
                <span></span><span></span><span></span>
              </div>

              <div v-else class="message-text" v-html="renderAnswerHtml(msg, index)"></div>
            </div>
          </RunCard>

          <!-- 用户消息 / 压缩标记：维持原气泡形态 -->
          <div v-else class="message-row" :class="[msg.role, { 'compact-mark': msg.contentType === 'compact' }]">
            <div class="avatar">
              {{ msg.contentType === 'compact' ? '📦' : '👤' }}
            </div>
            <div class="message-bubble">
              <div class="message-meta">
                <span v-if="msg.contentType !== 'compact'" class="role-label">{{ $t('chat.msg.me') }}</span>
                <span class="time">{{ formatTime(msg.timestamp) }}</span>
              </div>

              <!-- V2.5.0 M1.4：用户消息附图（缩略图，点击可放大） -->
              <div v-if="msg.imageUrls && msg.imageUrls.length" class="message-images">
                <a
                  v-for="(u, i) in msg.imageUrls"
                  :key="i"
                  :href="u"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="message-image-link"
                >
                  <img :src="u" :alt="$t('chat.msg.attachAlt')" class="message-image" />
                </a>
              </div>

              <div class="message-text" v-html="renderMarkdown(msg.content)"></div>
            </div>
          </div>
        </template>

        <!-- 加载中（流式时首 chunk 前显示） -->
        <div v-if="chatStore.isLoading && !hasStreamingMessage" class="message-row assistant">
          <div class="avatar avatar-ai" aria-label="AI">AI</div>
          <div class="message-bubble">
            <div class="typing-dots">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>

        <!-- T4.4 融合稿 D：卷尾全局引证索引（承 B，编号脚注，默认折叠；双锚正向端在正文上标） -->
        <CitationIndex
          v-model:open="citationIndexOpen"
          :citations="sessionCitations"
          @locate="locateCitation"
        />
      </div>

      <!-- 输入区 -->
      <div class="input-area">
        <!-- T3.1 斜杠命令补全 -->
        <div v-if="showCmdMenu && filteredCommands.length" class="command-menu">
          <div
            v-for="cmd in filteredCommands"
            :key="cmd.name"
            class="command-item"
            @mousedown.prevent="applyCommand(cmd)"
          >
            <span class="cmd-name">{{ cmd.usage }}</span>
            <span class="cmd-desc">{{ cmd.desc }}</span>
          </div>
        </div>
        <div class="input-wrapper">
          <!-- V2.5.0 M1.4：待发送图片预览（粘贴或选择后出现） -->
          <div v-if="pendingImages.length" class="attachment-strip">
            <div v-for="(img, idx) in pendingImages" :key="img.key" class="attachment-item">
              <img :src="img.url" :alt="img.name" class="attachment-thumb" />
              <button class="attachment-remove" :title="$t('chat.input.remove')" :aria-label="$t('chat.input.remove')" @click="removePendingImage(idx)">×</button>
            </div>
            <span class="attachment-count">{{ $t('chat.input.images', { n: pendingImages.length }) }}</span>
          </div>
          <textarea
            ref="inputBoxRef"
            v-model="inputMessage"
            @keydown.enter.exact.prevent="sendMessage"
            @keydown.esc.prevent="showCmdMenu = false"
            @paste="handlePaste"
            class="input-box"
            :placeholder="pendingImages.length ? $t('chat.input.withImages', { n: pendingImages.length }) : $t('chat.input.placeholder')"
            :disabled="chatStore.isLoading"
            rows="1"
          ></textarea>
          <button
            class="attach-btn"
            :disabled="chatStore.isLoading || uploading"
            :title="$t('chat.input.upload')"
            @click="pickImage"
          >
            <span v-if="uploading" class="spinner"></span>
            <svg aria-hidden="true" v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>
            </svg>
          </button>
          <input ref="fileInputRef" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple class="hidden-file-input" @change="onFilePicked" />
          <button
            class="send-btn"
            :disabled="(!inputMessage.trim() && !pendingImages.length) || chatStore.isLoading"
            @click="sendMessage"
          >
            <svg aria-hidden="true" v-if="!chatStore.isLoading" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
            <!-- V2.17.2/C11：生成中变停止按钮——中断 fetch 流，后端同步停模型调用 -->
            <svg aria-hidden="true" v-else-if="hasStreamingMessage" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"
                 class="stop-icon" role="button" :title="$t('chat.input.stopGeneration')"
                 @click.stop="chatStore.stopGeneration()">
              <rect x="6" y="6" width="12" height="12" rx="2"></rect>
            </svg>
            <span v-else class="spinner"></span>
          </button>
        </div>
        <div class="input-actions">
          <div class="actions-left">
            <div ref="ctxWidgetRef" class="ctx-widget">
              <button class="ctx-ring-btn" :title="ctxTitle" :aria-label="ctxTitle" @click="toggleCtxPanel">
                <svg aria-hidden="true" class="ctx-ring" width="18" height="18" viewBox="0 0 36 36">
                  <circle class="ctx-ring-bg" cx="18" cy="18" r="15.9"></circle>
                  <circle class="ctx-ring-fg" :class="ringLevel" cx="18" cy="18" r="15.9" :stroke-dasharray="ringDash"></circle>
                </svg>
              </button>
              <!-- 走查修复：原生 select 弹层不可定制（暗色白条），换 a-select 走 antd v4 主题 -->
              <a-select
                v-model:value="activeModelId"
                class="model-inline"
                size="small"
                :title="$t('chat.input.switchModel')"
                :bordered="false"
                :dropdown-match-select-width="false"
                @change="onModelSwitch"
              >
                <a-select-option v-for="m in modelList" :key="m.id" :value="m.id">{{ m.description || m.modelName }}</a-select-option>
              </a-select>
              <span class="online-dot" :class="{ on: backendOnline }" :title="backendOnline ? $t('chat.panel.online') : $t('chat.panel.offline')"></span>

              <!-- U2.1 用量详情层 -->
              <div v-if="ctxPanelOpen" class="ctx-panel">
                <div class="ctx-panel-row">
                  <span class="ctx-panel-label">{{ $t('chat.panel.budget') }}</span>
                  <span class="ctx-panel-value">{{ ctxUsage.used.toLocaleString() }} / {{ ctxUsage.threshold.toLocaleString() }} · {{ ctxUsage.percent }}%</span>
                </div>
                <div class="ctx-panel-bar"><div class="ctx-panel-bar-fill" :class="ringLevel" :style="{ width: ctxUsage.percent + '%' }"></div></div>
                <div class="ctx-panel-sub">{{ $t('chat.panel.lastTokens') }}</div>
                <div class="ctx-panel-row ctx-panel-muted ctx-panel-tokens">
                  <span class="ctx-token-item"><b>{{ (ctxUsage.lastPromptTokens || 0).toLocaleString() }}</b> {{ $t('chat.panel.in') }}</span>
                  <span class="ctx-token-item"><b>{{ (ctxUsage.lastCompletionTokens || 0).toLocaleString() }}</b> {{ $t('chat.panel.out') }}</span>
                  <span class="ctx-token-item"><b>{{ lastCostText }}</b> {{ $t('chat.panel.estCostLabel') }}</span>
                </div>
              </div>
            </div>
            <label class="smart-toggle" :class="{ on: smartMode }" :title="smartTitleText">
              <input type="checkbox" v-model="smartMode" />
              <span class="toggle-track"><span class="toggle-thumb"></span></span>
              <span class="toggle-text">{{ $t('chat.panel.smart') }}{{ smartMode ? $t('chat.panel.smartOn') : '' }}</span>
            </label>
            <label v-if="smartMode && kbLibraries.length" class="kb-toggle" :class="{ on: kbEnabled }" :title="$t('chat.panel.kbTitle')">
              <input type="checkbox" v-model="kbEnabled" />
              <span class="toggle-track"><span class="toggle-thumb"></span></span>
              <span class="toggle-text">{{ $t('chat.panel.kb') }}</span>
            </label>
          </div>
          <div class="actions-right">
            <button class="action-link" @click="handleClearHistory"><svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px; margin-right: 4px;"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>{{ $t('chat.panel.clearHistory') }}</button>
          </div>
        </div>

        
        <!-- 走查修复①：库级选择抽条——检索以知识库为单位（后端 knowledgeBaseIds），默认全库 -->
        <div v-if="smartMode && kbEnabled && kbLibraries.length" class="kb-selector">
          <button class="kb-summary" type="button" :aria-expanded="kbPickerOpen" @click="kbPickerOpen = !kbPickerOpen">
            <svg aria-hidden="true" class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
            <span class="kb-summary-label">{{ $t('chat.panel.pickKb') }}</span>
            <span class="kb-summary-count" :class="{ picked: selectedKbIds.length > 0 }">
              {{ selectedKbIds.length ? $t('chat.panel.pickKbPicked', { n: selectedKbIds.length, total: kbLibraries.length }) : $t('chat.panel.pickKbAll', { n: kbLibraries.length }) }}
            </span>
          </button>
          <template v-if="kbPickerOpen">
            <div class="kb-picker">
              <div class="kb-lib-list">
                <span
                  v-for="lib in kbLibraries"
                  :key="lib.id"
                  class="kb-lib"
                  :class="{ picked: selectedKbIds.includes(lib.id) }"
                  :title="lib.description || lib.name"
                  @click="toggleKb(lib.id)"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                  {{ lib.name }}
                </span>
              </div>
            </div>
          </template>
        </div>
      </div>
    </main>

    <!-- T4.4 融合稿 D：右侧常驻溯源栏（承 A，当前消息依据按融合分排序；可折叠适配窄屏） -->
    <EvidencePanel :cards="panelCards" :hot-ev-id="hotEvId" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
// P0/sec-02：统一走净化渲染（DOMPurify），视图不得直接 marked.parse + v-html
import { renderMarkdown } from '@/utils/markdown'
import { Modal, message } from 'ant-design-vue'
import { useChatStore } from '@/stores/chat'
import GButton from '@/components/ui/GButton.vue'
import { Motion, motion } from 'motion-v'
import { useAuthStore } from '@/stores/auth'
import { getModelList, switchModel as apiSwitchModel, healthCheck, renameSession as apiRenameSession, setSessionGroup as apiSetSessionGroup, listGroups as apiListGroups, dissolveGroup as apiDissolveGroup, getCommands, sendCommandStream, getSessionContextUsage, deriveSession as apiDeriveSession, uploadChatImage } from '@/api/chat'
import { agentChatStreamSession, approveToolCall, rejectToolCall } from '@/api/agent'
import { getDocuments } from '@/api/knowledge'
import { getAgentTools } from '@/api/agent'
import { listLibraries } from '@/api/knowledge'
import ApprovalCard from '@/components/agent/ApprovalCard.vue'
import ReasoningTimeline from '@/components/agent/ReasoningTimeline.vue'
// T4.4 融合稿 D：run 卡 / 溯源栏 / 引证索引 / 卷首元信息
import RunCard from '@/components/chat/RunCard.vue'
import EvidencePanel from '@/components/chat/EvidencePanel.vue'
import CitationIndex from '@/components/chat/CitationIndex.vue'
import SessionStrip from '@/components/chat/SessionStrip.vue'
// V2.11.0 前端：子代理运行组（消费 SSE subagent_* 生命周期事件）
import SubagentRunGroup from '@/components/chat/SubagentRunGroup.vue'

// P8a 智能模式（方案 D）：开启后走编排层（模型+工具+会话留档）
const smartMode = ref(false)
// P16 已桥接工具清单（智能模式悬浮说明动态展示，不再渲染 chips）
const bridgedTools = ref([])
const smartTitleText = computed(() => {
  const base = t('chat.panel.smartTitle')
  if (!bridgedTools.value.length) return base
  return base + '\n' + t('chat.panel.bridged') + bridgedTools.value.map(x => x.name).join('、')
})
// P8b RAG：知识库选择（智能模式开启时可用）——走查修复①：库级多选，默认全库
const kbEnabled = ref(false)
const kbLibraries = ref([])
const selectedKbIds = ref([])
// 文档清单仅用于溯源卡文档名解析（RunCard/EvidencePanel），不作为检索范围
const knowledgeDocs = ref([])
// V2.11.0 R5/T5.3：文档 id → 文件名映射（RunCard 本次绑定行文档名解析用，无造假回退 #id）
const knowledgeDocNameMap = computed(() => Object.fromEntries(knowledgeDocs.value.map(d => [String(d.id), d.fileName])))
// V2.13.1：KB 选择器收起/展开
const kbPickerOpen = ref(false)

async function loadKbLibraries() {
  try {
    const res = await listLibraries()
    const data = res?.data ?? res
    kbLibraries.value = Array.isArray(data) ? data : []
    // 默认全库：后端 knowledgeBaseIds 为空数组时不注入检索，故开关开启即显式传全量
    selectedKbIds.value = kbLibraries.value.map(l => l.id)
    loadKnowledgeDocs()
  } catch (e) { console.warn('[ChatView] 知识库列表加载失败:', e) }
}

function toggleKb(id) {
  const i = selectedKbIds.value.indexOf(id)
  if (i >= 0) selectedKbIds.value.splice(i, 1)
  else selectedKbIds.value.push(id)
}

async function loadKnowledgeDocs() {
  try {
    const res = await getDocuments()
    if (res.code === 200 && Array.isArray(res.data)) {
      knowledgeDocs.value = res.data
    }
  } catch (e) { console.warn('[ChatView] 知识文档列表加载失败:', e) }
}

// 智能模式开启时加载库列表（默认全库选中）与已桥接工具
watch(smartMode, (v) => { if (v) { loadKbLibraries(); loadBridgedTools() } })

/** P16：拉取已桥接工具清单（/api/agent/tools，需登录） */
async function loadBridgedTools() {
  try {
    const res = await getAgentTools()
    if (res.code === 200 && Array.isArray(res.data)) bridgedTools.value = res.data
  } catch (e) { console.warn('[ChatView] 加载工具清单失败:', e) }
}

// 统一解包 R<T>
function unwrap(response) {
  if (response?.data !== undefined) {
    return response.data
  }
  return response
}

const { t } = useI18n()
const chatStore = useChatStore()
const authStore = useAuthStore()
const messagesContainer = ref(null)
const inputBoxRef = ref(null)
const fileInputRef = ref(null)
const inputMessage = ref('')
// V2.5.0 M1.4：待发送图片（{key, url, name}）与上传中标志
const pendingImages = ref([])
const uploading = ref(false)
const activeModelId = ref('')
const modelList = ref([])
const backendOnline = ref(false)

const hasStreamingMessage = computed(() =>
  chatStore.messages.some(m => m.streaming)
)

// P0/sec-02：renderMarkdown 由 @/utils/markdown 提供（marked + DOMPurify 净化）

// ==================== T4.4 融合稿 D：溯源栏 / run 卡 / 引证索引 ====================
// 后端 R1 暂无 evidence/run 字段：以下全部条件渲染，字段缺失即整块隐藏，不造假数据。
// 约定字段（R1 上线后即插即用）：
//   msg.run      = { id, durationMs, retrieveMs, steps: [{ key, detail, code?, metric?, durationMs? }] }
//   msg.evidence = [{ id?, docName?, docTitle?, quote?, text?, fusedScore?|score?, rankBm25?, rankVector? }]
const citationIndexOpen = ref(false)
const hotEvId = ref('')

/** 全会话引证索引：按消息顺序归并各 assistant 消息 evidence，编全局号。
 * V2.16.0 引证方案 A：只收录回答正文实际引用（出现 [n] 标记）的证据——
 * 知识库无相关内容时模型不标引用，引证索引自然为空，不再展示弱相关杂讯。 */
const sessionCitations = computed(() => {
  const out = []
  let no = 0
  chatStore.messages.forEach((m, idx) => {
    if (m.role !== 'assistant' || !Array.isArray(m.evidence)) return
    // 本条回答正文实际引用的编号集合（[1][3] 等；代码块/链接内的不算——渲染层已排除 `( ` 后缀）
    const citedNos = new Set()
    const text = typeof m.content === 'string' ? m.content : ''
    text.replace(/\[(\d{1,2})\](?!\()/g, (_, n) => { citedNos.add(Number(n)); return _ })
    m.evidence.forEach((ev, i) => {
      if (!citedNos.has(i + 1)) return // 模型未引用该证据 → 不进引证索引
      no++
      out.push({
        no,
        evId: String(ev.id || `m${idx}e${i}`),
        localNo: i + 1,
        docName: ev.docName || ev.docTitle || ev.source || '',
        quote: ev.quote || ev.text || '',
        score: ev.fusedScore ?? ev.score ?? null,
        rankBm25: ev.rankBm25 ?? null,
        rankVector: ev.rankVector ?? null,
        // V2.16.0 引证防线②：后端轻量校验置信信号（rerank/相似度推导），low = 待验证
        verifiedConfidence: ev.verifiedConfidence ?? null,
        msgIndex: idx,
        runLabel: m.run?.id || `#${idx + 1}`
      })
    })
  })
  return out
})

/** 右栏数据：最新一条携带 evidence 的 assistant 消息，按融合分降序（融合原则①：与卷尾索引职责分层） */
const panelCards = computed(() => {
  let latest = -1
  for (let i = chatStore.messages.length - 1; i >= 0; i--) {
    const m = chatStore.messages[i]
    if (m.role === 'assistant' && Array.isArray(m.evidence) && m.evidence.length) { latest = i; break }
  }
  if (latest < 0) return []
  return sessionCitations.value
    .filter(c => c.msgIndex === latest)
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
})

/** run 卡耗时：run.durationMs 优先，否则按相邻用户消息时间差估算（无可用时间差时返回 null） */
function assistantDurationMs(index) {
  const m = chatStore.messages[index]
  if (m?.run?.durationMs != null) return m.run.durationMs
  for (let i = index - 1; i >= 0; i--) {
    if (chatStore.messages[i].role === 'user') {
      const d = (m?.timestamp || 0) - (chatStore.messages[i].timestamp || 0)
      return d > 0 ? d : null
    }
  }
  return null
}

/** assistant 正文渲染：evidence 存在时把正文里的 [n] 标记转成上标引注（↔ 卷尾脚注双锚；无标记则不注入） */
function renderAnswerHtml(msg, index) {
  let html = renderMarkdown(msg.content)
  if (Array.isArray(msg.evidence) && msg.evidence.length) {
    html = html.replace(/\[(\d{1,2})\](?!\()/g, (raw, n) => {
      const hit = sessionCitations.value.find(c => c.msgIndex === index && c.localNo === Number(n))
      return hit
        ? `<sup class="cite"><a href="#gw-fn-${hit.no}" data-ev="${hit.evId}">${n}</a></sup>`
        : raw
    })
  }
  return html
}

/** 正文上标引注点击：高亮右栏对应依据卡 + 展开并跳到卷尾脚注（双锚正向） */
function onStreamClick(e) {
  const a = e.target.closest('sup.cite a')
  if (!a) return
  e.preventDefault()
  hotEvId.value = a.dataset.ev || ''
  citationIndexOpen.value = true
  nextTick(() => {
    const href = a.getAttribute('href') || ''
    const fn = href.startsWith('#') ? document.getElementById(href.slice(1)) : null
    fn?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  })
}

/** 卷尾脚注「引自 run」点击：回跳到对应消息 run 卡（双锚反向） */
function locateCitation(c) {
  const el = document.getElementById(`gw-msg-${c.msgIndex}`)
  el?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}

// ===== 卷首元信息（承 B：轻量横条） =====
const stripSessionName = computed(() => {
  if (!chatStore.sessionId) return t('chat.fusion.strip.untitled')
  const s = (chatStore.sessions || []).find(x => x.id === chatStore.sessionId)
  return s ? sessionTitle(s) : t('chat.fusion.strip.untitled')
})
const stripModel = computed(() => chatStore.currentModel || activeModelId.value || t('chat.fusion.strip.na'))
const stripRetrieval = computed(() => {
  if (!kbEnabled.value) return t('chat.fusion.strip.kbOff')
  const n = selectedKbIds.value.length || kbLibraries.value.length
  return t('chat.fusion.strip.kbOn', { n })
})
const { locale } = useI18n()
const stripDate = computed(() => {
  const first = chatStore.messages.find(m => m.timestamp)
  return new Date(first?.timestamp || Date.now()).toLocaleDateString(locale.value)
})

function formatTime(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

function sessionTitle(s) {
  // V2.13.2：无 remark/title 时统一命名 NewSession（用户指定），替代裸 UUID 前缀
  if (s.remark || s.title) return s.remark || s.title
  return 'NewSession'
}

// ==================== T2 会话管理：重命名 / 分组 ====================
const renameOpen = ref(false)
const renameValue = ref('')
const renameTargetId = ref('')
const moveOpen = ref(false)
const moveTargetId = ref('')
const moveTargetTitle = ref('')
const newGroupName = ref('')
const knownGroups = ref([])
const collapsedGroups = ref(new Set())

const availableGroups = computed(() => knownGroups.value)

// 分组聚合：有组名的按组、无组名的归「默认」
const groupedSessions = computed(() => {
  const list = chatStore.sessions || []
  const map = new Map()
  for (const s of list) {
    const g = (s.groupName && String(s.groupName).trim()) || ''
    const key = g || '默认'
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(s)
  }
  // C1/T1.3 组内父→子排序：父会话在前，子会话紧跟其后
  for (const [, items] of map) {
    items.sort((a, b) => {
      if (a.parentSessionId === b.parentSessionId) return 0
      if (!a.parentSessionId) return -1
      if (!b.parentSessionId) return 1
      if (a.parentSessionId === b.id) return -1
      if (b.parentSessionId === a.id) return 1
      return 0
    })
  }

  const groups = []
  const named = [...map.entries()].filter(([k]) => k !== '默认').sort((a, b) => a[0].localeCompare(b[0], 'zh'))
  for (const [name, items] of named) groups.push({ name, items })
  if (map.has('默认')) groups.push({ name: '', items: map.get('默认') })
  return groups
})

function toggleGroup(name) {
  const set = new Set(collapsedGroups.value)
  set.has(name) ? set.delete(name) : set.add(name)
  collapsedGroups.value = set
}

function openRename(s) {
  renameTargetId.value = s.id
  renameValue.value = sessionTitle(s)
  renameOpen.value = true
}

async function confirmRename() {
  const v = renameValue.value.trim()
  if (!v) { message.warning(t('chat.msgs.renameEmpty')); return }
  try {
    await apiRenameSession(renameTargetId.value, v)
    const s = (chatStore.sessions || []).find(x => x.id === renameTargetId.value)
    if (s) s.remark = v
    renameOpen.value = false
    message.success(t('chat.msgs.renamed'))
  } catch (e) {
    message.error(t('chat.msgs.renameFailed') + (e.response?.data?.message || e.message))
  }
}

function openMove(s) {
  moveTargetId.value = s.id
  moveTargetTitle.value = sessionTitle(s)
  moveOpen.value = true
  apiListGroups().then(r => {
    knownGroups.value = (r.data || r || []).filter(g => g && g !== (s.groupName || ''))
  }).catch(() => { knownGroups.value = [] })
}

async function confirmMove(g) {
  const name = (g || '').trim()
  try {
    await apiSetSessionGroup(moveTargetId.value, name || null)
    const s = (chatStore.sessions || []).find(x => x.id === moveTargetId.value)
    if (s) s.groupName = name || null
    moveOpen.value = false
    newGroupName.value = ''
    message.success(name ? t('chat.msgs.moved', { name }) : t('chat.msgs.movedDefault'))
  } catch (e) {
    message.error(t('chat.msgs.moveFailed') + (e.response?.data?.message || e.message))
  }
}

async function handleDissolveGroup(name) {
  try {
    const r = await apiDissolveGroup(name)
    const affected = r.data && r.data.affected
    for (const s of (chatStore.sessions || [])) {
      if (s.groupName === name) s.groupName = null
    }
    collapsedGroups.value = new Set([...collapsedGroups.value].filter(x => x !== name))
    message.success(t('chat.msgs.dissolved', { n: affected ?? 0 }))
  } catch (e) {
    message.error(t('chat.msgs.dissolveFailed') + (e.response?.data?.message || e.message))
  }
}

async function handleDerive(s) {
  try {
    const r = await apiDeriveSession(s.id)
    const data = r.data || r
    await chatStore.loadSessions()
    message.success(t('chat.msgs.childCreated'))
    if (data && data.sessionId) handleSelectSession(data.sessionId)
  } catch (e) {
    message.error(t('chat.msgs.deriveFailed') + (e.response?.data?.message || e.message))
  }
}


// ==================== T3.1 斜杠命令（v1.0.1 B4） ====================
const commandList = ref([])
const showCmdMenu = ref(false)
const commandsLoaded = ref(false)

const filteredCommands = computed(() => {
  const v = inputMessage.value
  if (!v.startsWith('/')) return []
  const q = v.slice(1).split(' ')[0].toLowerCase()
  return commandList.value.filter(c => c.name.toLowerCase().startsWith(q))
})

function applyCommand(cmd) {
  inputMessage.value = cmd.usage + ' '
  showCmdMenu.value = false
  inputBoxRef.value?.focus()
}

watch(inputMessage, (v) => {
  if (v.startsWith('/')) {
    showCmdMenu.value = true
    if (!commandsLoaded.value) {
      commandsLoaded.value = true
      getCommands().then(r => {
        let d = r && (r.data !== undefined ? r.data : r)
        if (d && d.data !== undefined) d = d.data
        commandList.value = Array.isArray(d) ? d : []
      }).catch(() => {})
    }
  } else {
    showCmdMenu.value = false
  }
})

/**
 * 流式执行斜杠命令：命令入列留痕 → AI 占位 → SSE chunk/done/error
 * /reset 完成后自动切换新会话；/clear 完成后本地列表清空只留结果
 */
async function executeCommand(text) {
  if (!chatStore.sessionId) {
    await chatStore.ensureSessionForSend()
  }
  chatStore.messages.push({ role: 'user', content: text, timestamp: Date.now() })
  const aiMsg = reactive({ role: 'assistant', content: '', timestamp: Date.now(), streaming: true })
  chatStore.messages.push(aiMsg)
  chatStore.isLoading = true
  try {
    await sendCommandStream({ sessionId: chatStore.sessionId, message: text }, (e) => {
      if (e.type === 'chunk') {
        aiMsg.content += (e.chunk || '')
      } else if (e.type === 'done') {
        aiMsg.content = e.reply || aiMsg.content
        if (e.newSessionId) {
          chatStore.selectSession(e.newSessionId)
        } else if (text.trim().toLowerCase().startsWith('/clear')) {
          chatStore.messages.splice(0, chatStore.messages.length,
            { role: 'assistant', content: aiMsg.content, timestamp: Date.now() })
        }
      } else if (e.type === 'error') {
        aiMsg.content = '❌ ' + (e.error || t('chat.msgs.cmdFailed'))
      }
      scrollToBottom()
    })
  } catch (e) {
    if (e.isAuthError) { chatStore.isLoading = false; throw e }
    aiMsg.content = '❌ ' + (e.message || t('chat.msgs.cmdFailed'))
  } finally {
    aiMsg.streaming = false
    chatStore.isLoading = false
    scrollToBottom()
  }
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

watch(() => chatStore.messages.length, scrollToBottom)

// 监听流式内容变化，持续滚动到底部
watch(
  () => {
    const msgs = chatStore.messages
    const last = msgs[msgs.length - 1]
    return last && last.streaming ? last.content.length : -1
  },
  scrollToBottom
)

// 加载模型列表（失败后 2s 重试一次：后端启动中/临时 401 时自动恢复，避免下拉永久空白）
async function loadModels(retried = false) {
  try {
    const res = await getModelList()
    const data = unwrap(res)
    modelList.value = data.models || []
    activeModelId.value = data.activeModel || ''
    backendOnline.value = modelList.value.length > 0
  } catch (e) {
    modelList.value = []
    backendOnline.value = false
    if (!retried && !e?.isAuthError) {
      setTimeout(() => { if (modelList.value.length === 0) loadModels(true) }, 2000)
    }
  }
}

// 切换模型
async function onModelSwitch() {
  try {
    const res = await apiSwitchModel(activeModelId.value)
    const data = unwrap(res)
    chatStore.currentModel = data.newModel || activeModelId.value
    message.success(t('chat.msgs.switched', { name: data.modelName || activeModelId.value }))
  } catch (e) {
    if (e.isAuthError) return
    console.error('切换模型失败:', e)
    message.error(t('chat.msgs.switchFailed'))
  }
}

// V2.8.1 ④：OpenClaw 式新建会话——本地 pending（不入库不入列表），首条消息或切换时收敛
function handleCreateSession() {
  chatStore.startNewSession()
}

// 选择会话
async function handleSelectSession(id) {
  if (id === chatStore.sessionId) return
  try {
    await chatStore.selectSession(id)
  } catch (e) {
    console.warn('[ChatView] 加载会话消息失败:', e)
    message.error(t('chat.msgs.loadFailed'))
  }
}

// 删除会话
function handleDeleteSession(id) {
  Modal.confirm({
    title: t('chat.msgs.delTitle'),
    content: t('chat.msgs.delContent'),
    okText: t('chat.msgs.ok'),
    cancelText: t('common.cancel'),
    okType: 'danger',
    async onOk() {
      try {
        await chatStore.removeSession(id)
        message.success(t('chat.msgs.deleted'))
      } catch (e) {
        message.error(t('chat.msgs.delFailed') + (e.message || t('common.failed')))
      }
    }
  })
}

// 清除当前会话历史
function handleClearHistory() {
  if (!chatStore.sessionId) {
    chatStore.clearMessages()
    message.success(t('chat.msgs.cleared'))
    return
  }
  Modal.confirm({
    title: t('chat.msgs.clearTitle'),
    content: t('chat.msgs.clearContent'),
    okText: '确定',
    cancelText: '取消',
    onOk() {
      chatStore.clearHistory()
        .then(() => message.success(t('chat.msgs.historyCleared')))
        .catch((e) => {
          if (e.isAuthError) return
          message.error(t('chat.msgs.clearFailed') + (e.message || t('common.failed')))
        })
    }
  })
}


// 快捷问题回填输入框并聚焦（修复点击后焦点丢失）
function applyQuickQuestion(text) {
  inputMessage.value = text
  nextTick(() => {
    inputBoxRef.value?.focus()
    // 光标移到末尾
    const el = inputBoxRef.value
    if (el && typeof el.selectionStart === 'number') {
      el.selectionStart = el.selectionEnd = el.value.length
    }
  })
}

// ========== V2.5.0 M1.4：图片附件（粘贴 / 选择 / 移除）==========

/** 打开系统文件选择框 */
function pickImage() {
  fileInputRef.value?.click()
}

/** 文件选择框回调 */
async function onFilePicked(e) {
  const files = Array.from(e.target.files || [])
  e.target.value = '' // 允许重复选同一文件
  await addFiles(files)
}

/** 粘贴监听：抓取剪贴板里的图片（截图 Ctrl+V 直接入框） */
async function handlePaste(e) {
  const items = e.clipboardData?.items
  if (!items) return
  const files = []
  for (const item of items) {
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const f = item.getAsFile()
      if (f) files.push(f)
    }
  }
  if (!files.length) return // 无图片则走浏览器默认粘贴（文本正常）
  e.preventDefault()
  await addFiles(files)
}

/** 逐个上传并加入待发送列表 */
async function addFiles(files) {
  for (const f of files) {
    // 前端先挡一道，减少无效请求（后端仍做权威校验）
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(f.type)) {
      message.warning(t('chat.msgs.skipNonImage', { name: f.name }))
      continue
    }
    if (f.size > 10 * 1024 * 1024) {
      message.warning(t('chat.msgs.skipOversize', { name: f.name }))
      continue
    }
    uploading.value = true
    try {
      const res = await uploadChatImage(f)
      const data = res?.data ?? res
      const url = data?.url || data?.data?.url
      if (!url) {
        message.error(t('chat.msgs.noUrl'))
        continue
      }
      // 从预签名 URL 中提取 object key（后端存的是 key，发消息时回传 key）
      pendingImages.value.push({
        key: extractObjectKey(url),
        url,
        name: f.name
      })
    } catch (err) {
      if (err.isAuthError) return
      message.error(t('chat.msgs.uploadFailed') + (err.message || t('common.failed')))
    } finally {
      uploading.value = false
    }
  }
}

/** 移除待发送图片 */
function removePendingImage(idx) {
  pendingImages.value.splice(idx, 1)
}

/** 从预签名 URL 中提取 object key（去域名、去 query） */
function extractObjectKey(url) {
  try {
    const u = new URL(url)
    // path 形如 /gewu/chat/20261104/xxx.png → 去掉桶名（第一段）
    const parts = u.pathname.split('/').filter(Boolean)
    return parts.slice(1).join('/')
  } catch (e) {
    return url
  }
}

// 发送消息（SSE 流式）
async function sendMessage() {
  const text = inputMessage.value.trim()
  // V2.5.0 M1.4：允许仅图片无文字发送
  if ((!text && !pendingImages.value.length) || chatStore.isLoading) return

  // 取出本次要发送的图片：key 给后端、url 给气泡渲染（二者不能混用）
  const imageKeys = pendingImages.value.map(p => p.key).filter(Boolean)
  const imageUrls = pendingImages.value.map(p => p.url).filter(Boolean)
  pendingImages.value = []

  inputMessage.value = ''

  // T3.1 斜杠命令路由（/ 前缀走命令通道，流式执行）
  if (text.startsWith('/')) {
    showCmdMenu.value = false
    try {
      await executeCommand(text)
    } catch (e) {
      if (e.isAuthError) return
      console.error('[ChatView] 命令执行失败', e)
    }
    return
  }

  // P8a 方案 D：智能模式走编排层（工具循环+会话留档），普通模式走纯对话
  if (smartMode.value) {
    try {
      await sendSmartMessage(text)
    } catch (e) {
      if (e.isAuthError) return
      console.error('[ChatView] 智能模式发送失败:', e)
      message.error(t('chat.msgs.sendFailed') + (e.message || t('common.failed')))
    }
    return
  }

  try {
    await chatStore.sendUserMessage(text, imageKeys, imageUrls)
  } catch (e) {
    if (e.isAuthError) return
    console.error('[ChatView] 发送消息失败:', e)
    message.error('发送失败: ' + (e.message || '未知错误'))
  }
}

// ========== P8a 智能模式（编排层：模型+工具循环+会话留档）==========

/**
 * 智能模式发送：复用 chatStore 的消息列表，AI 占位消息扩展
 * toolIterations（工具时间线）/ approval（审批卡）字段，done 后写回最终答案
 */
async function sendSmartMessage(text) {
  if (!chatStore.sessionId) {
    await chatStore.initSession()
  }

  // 用户消息入列 + AI 占位（与 store.sendUserMessage 同构，直接操作 messages）
  chatStore.messages.push({ role: 'user', content: text, timestamp: Date.now() })
  const aiMsg = reactive({
    role: 'assistant',
    content: '',
    model: chatStore.currentModel,
    timestamp: Date.now(),
    streaming: true,
    toolIterations: [],
    toolsUsed: [],
    approval: null,
    subagentRuns: [],
    showReasoning: true,
    ragHits: undefined
  })
  chatStore.messages.push(aiMsg)
  chatStore.isLoading = true

  const findIteration = (n) => {
    let it = aiMsg.toolIterations.find(x => x.iteration === n)
    if (!it) {
      it = { iteration: n, thought: '', toolName: '', toolInput: '', observation: '' }
      aiMsg.toolIterations.push(it)
    }
    return it
  }

  /**
   * V2.10.0 R1 / V2.11.0 前端：子代理生命周期事件消费（onSubagent，runId 串联归并）
   * started：入列 running 行；running：补全（upsert）；completed/failed：终态（failed 记失败原因）
   */
  const upsertSubagentRun = (e) => {
    if (!e || !e.runId) return
    let run = aiMsg.subagentRuns.find(r => r.runId === e.runId)
    if (!run) {
      run = { runId: e.runId, state: 'running' }
      aiMsg.subagentRuns.push(run)
    }
    if (e.workerAgentId) run.workerAgentId = e.workerAgentId
    if (e.childSessionId) run.childSessionId = e.childSessionId
    if (e.startedAt != null) run.startedAt = e.startedAt
    if (e.eventType === 'subagent_started') {
      // started 事件的 content = task 摘要
      if (e.content) run.task = e.content
      run.state = 'running'
    } else if (e.eventType === 'subagent_running') {
      run.state = 'running'
    } else if (e.eventType === 'subagent_completed') {
      run.state = 'completed'
      if (e.durationMs != null) run.durationMs = e.durationMs
    } else if (e.eventType === 'subagent_failed') {
      // failed 事件的 content = 失败原因
      run.state = 'failed'
      if (e.content) run.reason = e.content
      if (e.durationMs != null) run.durationMs = e.durationMs
    }
    scrollToBottom()
  }

  const finish = () => {
    aiMsg.streaming = false
    chatStore.isLoading = false
    scrollToBottom()
  }

  try {
    await agentChatStreamSession(
      { sessionId: chatStore.sessionId, message: text,
        // 走查修复①：检索以知识库为单位（后端 V2.14.0 knowledgeBaseIds）；未选库 = 不传（开关关）
        knowledgeBaseIds: (smartMode.value && kbEnabled.value && selectedKbIds.value.length)
          ? selectedKbIds.value
          : undefined },
      {
        onIteration: (e) => { aiMsg.toolIterationCount = e.iteration || 0; scrollToBottom() },
        onRag: (e) => {
          aiMsg.ragHits = e.ragHits
          // V2.9.1 T1/T2：证据详情与 run 轨迹摘要（后端已透出；缺省不挂，条件渲染兜底）
          if (Array.isArray(e.evidence) && e.evidence.length) aiMsg.evidence = e.evidence
          if (e.run && typeof e.run === 'object') {
            aiMsg.run = {
              id: 'rag-' + Date.now(),
              retrieveMs: e.run.retrieveMs ?? null,
              evidenceCount: e.run.evidenceCount ?? null,
              steps: Array.isArray(e.run.steps) ? e.run.steps : [],
              // V2.11.0 R5/T5.3：本次绑定（knowledgeScope{source,knowledgeBaseIds,documentIds} + skillIds；缺失不挂，RunCard 条件渲染不造假）
              knowledgeScope: (e.run.knowledgeScope && typeof e.run.knowledgeScope === 'object') ? e.run.knowledgeScope : null,
              skillIds: Array.isArray(e.run.skillIds) ? e.run.skillIds : []
            }
          }
          scrollToBottom()
        },
        onDelta: (e) => { aiMsg.content += (e.content || ''); scrollToBottom() },
        onThought: (e) => { const it = findIteration(e.iteration); it.thought = (it.thought || '') + (e.content || ''); scrollToBottom() },
        onAction: (e) => {
          const it = findIteration(e.iteration); it.toolName = e.toolName; it.toolInput = e.toolInput
          // 本轮已流出正文归入时间线 Thought，正文区清空待最终答案
          const cur = findIteration(e.iteration)
          if (!cur.thought && aiMsg.content) {
            cur.thought = aiMsg.content
            aiMsg.content = ''
          }
          scrollToBottom()
        },
        onToolResult: (e) => {
          const it = findIteration(e.iteration)
          it.toolName = e.toolName
          it.observation = e.content
          if (!aiMsg.toolsUsed.includes(e.toolName)) aiMsg.toolsUsed.push(e.toolName)
          scrollToBottom()
        },
        onApprovalRequired: (e) => {
          aiMsg.approval = { toolCallId: e.toolCallId, toolName: e.toolName, toolInput: e.toolInput, done: false, result: '' }
          scrollToBottom()
        },
        onSubagent: upsertSubagentRun,
        onDone: (e) => {
          if (e.content) aiMsg.content = e.content
          aiMsg.model = e.modelId || aiMsg.model
          finish()
        },
        onError: (e) => {
          aiMsg.content = `[${t('common.failed')}] ${e && e.message ? e.message : t('chat.msgs.reqFailed')}`
          finish()
        }
      }
    )
  } catch (e) {
    aiMsg.content = `[${t('common.failed')}] ${e.message || t('chat.msgs.streamBroken')}`
    finish()
    throw e
  }
}

/**
 * 智能模式审批：批准/拒绝后，同一 SSE 连接续跑（tool_result/delta/done 由原流推送）
 */
async function approveTool(msg) {
  if (!msg.approval || msg.approval.done) return
  msg.approval.done = true
  try {
    const res = await approveToolCall(msg.approval.toolCallId)
    msg.approval.result = res.code === 200 ? t('chat.approval.approved') : t('chat.approval.failPrefix', { msg: res.message || t('common.failed') })
  } catch (e) {
    msg.approval.result = t('chat.approval.exception', { msg: e.message })
  }
}

async function rejectTool(msg) {
  if (!msg.approval || msg.approval.done) return
  msg.approval.done = true
  try {
    const res = await rejectToolCall(msg.approval.toolCallId, t('chat.approval.userRejected'))
    msg.approval.result = res.code === 200 ? t('chat.approval.rejected') : t('chat.approval.failPrefix', { msg: res.message || t('common.failed') })
  } catch (e) {
    msg.approval.result = `❌ 异常：${e.message}`
  }
}

// 监听登录态变化：登录成功后加载会话列表（修复重新登录后左侧列表为空）
watch(() => authStore.isAuthenticated, (val) => {
  if (val) {
    chatStore.loadSessions().catch(() => {})
    if (modelList.value.length === 0) loadModels().catch(() => {})
  }
})

// ==================== U2 上下文用量环形指示 + 内联模型切换 ====================
const ctxUsage = reactive({ used: 0, threshold: 0, percent: 0, autoCompact: true, lastPromptTokens: 0, lastCompletionTokens: 0, lastCost: 0 })
const RING_CIRC = 2 * Math.PI * 15.9
const ringDash = computed(() => ((ctxUsage.percent / 100) * RING_CIRC).toFixed(1) + ' ' + RING_CIRC.toFixed(1))
const ringLevel = computed(() => {
  if (!chatStore.sessionId || ctxUsage.percent <= 0) return 'lvl-idle'
  if (ctxUsage.percent < 60) return 'lvl-ok'
  if (ctxUsage.percent < 85) return 'lvl-warn'
  return 'lvl-danger'
})
const ctxTitle = computed(() => {
  if (!chatStore.sessionId) return t('chat.ctx.noSession')
  let tip = t('chat.ctx.usage', { used: ctxUsage.used, threshold: ctxUsage.threshold, percent: ctxUsage.percent })
  tip += ctxUsage.autoCompact ? t('chat.ctx.autoOn') : t('chat.ctx.autoOff')
  return tip
})
async function refreshContextUsage() {
  if (!chatStore.sessionId) { ctxUsage.used = 0; ctxUsage.percent = 0; return }
  try {
    const r = await getSessionContextUsage(chatStore.sessionId)
    let d = r && (r.data !== undefined ? r.data : r)
    if (d && d.data !== undefined) d = d.data
    if (d) Object.assign(ctxUsage, d)
  } catch (e) { /* 指示失败静默 */ }
}
const ctxPanelOpen = ref(false)
function toggleCtxPanel() {
  ctxPanelOpen.value = !ctxPanelOpen.value
  if (ctxPanelOpen.value) refreshContextUsage()
}
const lastCostText = computed(() => {
  const c = Number(ctxUsage.lastCost || 0)
  return c === 0 ? '0.00' : c.toFixed(4)
})

// U2.2 点击面板外自动关闭（mousedown 先于 click，避免与按钮 toggle 竞态）
const ctxWidgetRef = ref(null)
function onDocMouseDown(e) {
  if (ctxPanelOpen.value && ctxWidgetRef.value && !ctxWidgetRef.value.contains(e.target)) {
    ctxPanelOpen.value = false
  }
}
onMounted(() => document.addEventListener('mousedown', onDocMouseDown))
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocMouseDown)
  // V2.16.0 T4：组件卸载取消标题升级延迟刷新（切走后 loadSessions 由其他路径兜底）
  chatStore.cancelSessionListRefresh()
})
watch(() => chatStore.sessionId, () => refreshContextUsage())
// 发送完成（streaming true→false）后刷新；消息数减少（/clear 等）后刷新
watch(() => {
  const ms = chatStore.messages
  const last = ms[ms.length - 1]
  return last ? last.streaming : undefined
}, (nv, ov) => { if (ov === true && nv === false) refreshContextUsage() })
watch(() => chatStore.messages.length, (nv, ov) => { if (nv < ov) refreshContextUsage() })

onMounted(async () => {
  loadModels()
  checkBackendHealth()
  // 对齐 App.vue：30s 轮询后端健康状态（后端重启后自动恢复在线显示）
  setInterval(checkBackendHealth, 30000)
  await initialize()
})

async function checkBackendHealth() {
  try {
    await healthCheck()
    const wasOffline = !backendOnline.value
    backendOnline.value = true
    // 后端恢复在线时补拉模型列表（修复首次加载失败后下拉永久空白）
    if (wasOffline || modelList.value.length === 0) {
      getModelList().then(res => {
        const data = unwrap(res)
        if (data.models && data.models.length) {
          modelList.value = data.models
          activeModelId.value = data.activeModel || ''
        }
      }).catch(() => {})
    }
  } catch {
    backendOnline.value = false
  }
}

async function initialize() {
  // 页面刷新时从 localStorage 恢复会话（含历史消息）
  try {
    await chatStore.restoreSession()
  } catch (e) {
    console.warn('[ChatView] 恢复会话失败:', e)
  }
  // 对齐 native：无论是否恢复成功，都加载会话列表（显示现存全部会话）
  try {
    await chatStore.loadSessions()
  } catch (e) {
    console.warn('[ChatView] 加载会话列表失败:', e)
  }
}
</script>

<style lang="scss" scoped>
.chat-view {
  display: flex;
  width: 100%;
  height: 100%;
}

.sidebar-panel {
  width: 240px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
  h3 { font-size: 15px; font-weight: 600; color: var(--text-800); display: flex; align-items: center; gap: 6px; }
  .sessions-heading-icon { width: 16px; height: 16px; flex-shrink: 0; color: var(--accent-text); }
}

.btn-icon {
  /* P1 a11y：命中区扩展（伪元素，不改视觉） */
  position: relative;
}
.btn-icon::after { content: ''; position: absolute; inset: -6px; }
.btn-icon {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  font-size: var(--text-lg);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  &:hover { background: var(--surface-hover); }
}

.session-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.session-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background 0.15s;
  /* V2.13.2 暗色 parity：会话名显式上色（不继承偶然值）+ hover 用 --surface-hover */
  color: var(--text-800);
  &:hover { background: var(--surface-hover); }
  &.active { background: rgba(var(--accent-rgb), 0.1); color: var(--accent-text); }
}

.session-name {
  flex: 1;
  font-size: var(--text-sm);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-item.child {
  padding-left: 26px;
}

.child-tag {
  display: inline-block;
  margin-right: 5px;
  padding: 0 5px;
  border-radius: var(--radius-xs);
  font-size: var(--text-2xs);
  background: rgba(var(--accent-rgb), 0.15);
  /* V2.13.2 暗色 parity：11px 小字用重推导 accent-text（暗色 8.65:1） */
  color: var(--accent-text);
  flex-shrink: 0;
}

.btn-del {
  width: 22px;
  height: 22px;
  border-radius: var(--radius-xs);
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: var(--text-md);
  opacity: 0;
  &:hover { color: var(--danger-text); }
  .session-item:hover & { opacity: 1; }
}

// ==================== T2 会话管理样式 ====================
.session-group-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px 4px;
  font-size: var(--text-xs);
  color: var(--text-secondary);
  cursor: pointer;
  user-select: none;

  .group-caret {
    display: inline-block;
    transition: transform 0.15s;
    &.collapsed { transform: rotate(-90deg); }
  }
  .group-name { flex: 1; font-weight: 600; }
  .group-count { opacity: 0.6; }
  .group-del {
    width: 18px; height: 18px;
    border: none; background: transparent;
    color: var(--text-secondary); cursor: pointer;
    border-radius: var(--radius-xs); font-size: var(--text-sm);
    opacity: 0;
    &:hover { color: var(--danger-text); }
  }
  &:hover .group-del { opacity: 1; }
}

.session-actions {
  display: flex; gap: 2px;
  opacity: 0;
  transition: opacity 0.15s;
  .session-item:hover & { opacity: 1; }
}

.btn-op {
  width: 22px; height: 22px;
  border-radius: var(--radius-xs);
  background: transparent; border: none;
  color: var(--text-secondary); cursor: pointer;
  font-size: var(--text-sm);
  &:hover { color: var(--accent-text); background: var(--surface-hover); }
}

.modal-mask {
  position: fixed; inset: 0;
  background: var(--overlay, rgba(0, 0, 0, 0.45));
  display: flex; align-items: center; justify-content: center;
  z-index: 1000;
}

.mini-modal {
  width: 320px;
  background: var(--bg-secondary, #fff);
  border-radius: var(--radius-semilg);
  padding: 16px;
  box-shadow: var(--shadow-6);
}

.mini-modal-title {
  font-size: var(--text-base); font-weight: 600; margin-bottom: 10px;
}

.mini-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--border-color, var(--border-base));
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  &:focus { outline: none; border-color: var(--accent-text); }
}

.mini-modal-actions {
  display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px;
}

/* .mini-btn 已归一 → GButton（V2.22.1 P0-b） */

.group-choices {
  display: flex; flex-wrap: wrap; gap: 6px;
  margin-bottom: 4px;
}

.group-choice {
  padding: 5px 12px;
  border-radius: var(--radius-mdlg);
  border: 1px solid var(--border-color, var(--border-base));
  background: transparent; cursor: pointer; font-size: var(--text-xs);
  &:hover { border-color: var(--accent-text); color: var(--accent-text); }
}

.empty-hint {
  text-align: center;
  padding: 24px;
  color: var(--text-secondary);
  font-size: var(--text-sm);
}


.section-title {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.ctx-widget {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-right: 6px;
}

.ctx-ring-btn {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  /* P1 a11y：密集行内小钮命中区扩到 ≥24px（WCAG 2.5.8 AA） */
  position: relative;
}
.ctx-ring-btn::after { content: ''; position: absolute; inset: -6px; }

.attachment-remove {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
}

.ctx-ring circle {
  fill: none;
  stroke-width: 3.6;
}

.ctx-ring-bg { stroke: rgba(var(--text-400-rgb), 0.25); }

.ctx-ring-fg {
  transform: rotate(-90deg);
  transform-origin: center;
  transition: stroke-dasharray 0.3s;
  &.lvl-idle { stroke: rgba(var(--text-400-rgb), 0.4); }
  &.lvl-ok { stroke: var(--success, var(--success)); }
  &.lvl-warn { stroke: var(--warning-strong, #D29922); }
  &.lvl-danger { stroke: var(--danger, var(--danger)); }
}

.model-inline {
  max-width: 190px;
  font-size: var(--text-xs);
  color: var(--text-secondary);
}
/* a-select 无边框态微调：高度与行内件对齐 */
.model-inline :deep(.ant-select-selector) {
  padding: 0 6px !important;
  background: transparent !important;
}
.model-inline :deep(.ant-select-selection-item) { color: var(--text-secondary); }
.model-inline:hover :deep(.ant-select-selection-item) { color: var(--text-primary); }

.online-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--danger);
  flex-shrink: 0;
  &.on { background: var(--success); box-shadow: 0 0 4px rgba(63, 185, 80, 0.5); }
}

/* U2.1 用量详情层 */
.ctx-panel {
  position: absolute;
  bottom: calc(100% + 10px);
  left: 0;
  width: 320px;
  padding: 14px 16px;
  border-radius: var(--radius-semilg);
  background: var(--bg-primary, #fff);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-5);
  z-index: 50;
  cursor: default;
}

.ctx-panel-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 8px;
  &.ctx-panel-muted { margin-top: 6px; margin-bottom: 0; }
  &.ctx-panel-tokens {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }
}

/* V2.13.1 UI 修复轮 P2：用量 token 分列展示（去中点 meta 串，FAIL 63） */
.ctx-token-item {
  font-size: var(--text-xs);
  color: var(--text-500);
  b { color: var(--text-800); font-weight: 600; font-family: var(--font-mono); }
}

.ctx-panel-label {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-primary);
}

.ctx-panel-value {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}

.ctx-panel-bar {
  height: 6px;
  border-radius: 3px;
  background: rgba(var(--text-400-rgb), 0.2);
  overflow: hidden;
  margin-bottom: 10px;
}

.ctx-panel-bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s;
  &.lvl-ok { background: var(--success, var(--success)); }
  &.lvl-warn { background: var(--warning-strong, #D29922); }
  &.lvl-danger { background: var(--danger, var(--danger)); }
  &.lvl-idle { background: rgba(var(--text-400-rgb), 0.4); }
}

.ctx-panel-sub {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  margin-bottom: 2px;
}

.ctx-panel-muted {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

/* 主聊天区 */
.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.messages-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  /* V2.13.1 关键修复：消息卡片是 flex 项，.run 的 overflow:hidden 使其自动最小尺寸为 0，
     内容超高时每张卡被 flex-shrink 等比压缩（正文被裁半、无滚动条）——禁止收缩 */
  > * {
    flex-shrink: 0;
  }
}

/* 欢迎区：垂直水平居中，消除大片留白 */
.welcome {
  text-align: center;
  margin: auto;
  padding: 32px 20px;
  width: 100%;
  max-width: 560px;
  .welcome-icon { font-size: 56px; margin-bottom: 12px; }
  h2 { font-size: 26px; margin-bottom: 8px; color: var(--accent-text); }
  p { color: var(--text-secondary); margin-bottom: 28px; }
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 420px;
  margin: 0 auto;
}

.quick-btn {
  padding: 12px 16px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  cursor: pointer;
  text-align: left;
  font-size: var(--text-base);
  transition: color 0.15s, background-color 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.15s;
  &:hover { border-color: var(--accent-text); background: rgba(var(--accent-rgb), 0.06); }
}

.message-row.compact-mark {
  max-width: 100%;
  justify-content: center;
}
.message-row.compact-mark .avatar {
  display: none;
}
.message-row.compact-mark .message-bubble {
  background: transparent;
  border: 1px dashed var(--border-color);
  color: var(--text-tertiary);
  font-size: var(--text-xs);
  text-align: center;
  padding: 6px 14px;
}
.message-row.compact-mark .message-text {
  font-size: var(--text-xs);
}
.message-row {
  display: flex;
  gap: 12px;
  max-width: 85%;
  &.user { align-self: flex-end; flex-direction: row-reverse; }
  &.assistant { align-self: flex-start; }
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-lg);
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
    font-size: var(--text-base);
    font-weight: 700;
  }
}

.message-bubble {
  padding: 12px 16px;
  border-radius: var(--radius-lg);
  color: var(--text-800);
  .user & { background: rgba(var(--accent-rgb), 0.12); border: 1px solid rgba(var(--accent-rgb), 0.2); }
  .assistant & { background: var(--bg-secondary); border: 1px solid var(--border-color); }
}

.message-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  font-size: var(--text-xs);
}

.role-label {
  font-weight: 600;
  /* V2.13.2 暗色 parity：accent 文字按模式重推导（暗色 accent-300 8.65:1） */
  .user & { color: var(--accent-text); }
  .assistant & { color: var(--success); }
}

.model-tag {
  padding: 2px 6px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-xs);
  font-size: 10px;
  color: var(--text-secondary);
  font-family: monospace;
}

.time { color: var(--text-secondary); opacity: 0.6; }

/* V2.5.0 M1.4：消息内附图缩略图 */
.message-images {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.message-image-link {
  display: block;
  line-height: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.message-image {
  display: block;
  max-width: 220px;
  max-height: 220px;
  object-fit: cover;
  transition: opacity 0.2s ease;
  &:hover { opacity: 0.9; }
}

.message-text {
  line-height: 1.6;
  font-size: var(--text-base);
  /* V2.13.2 暗色 parity 根修复：assistant 走 RunCard 不经 .message-bubble，
     此前无 color 继承到 UA 默认黑；此处钉死语义色 */
  color: var(--text-800);
  /* V2.13.1 UI 修复轮 P1：阅读行宽上限（WARN 49），长文不拉满宽屏 */
  max-width: 78ch;
  overflow-wrap: break-word;
  min-width: 0;
  :deep(p) { margin-bottom: 8px; &:last-child { margin-bottom: 0; } }
  :deep(code) {
    /* V2.13.2 暗色 parity：内嵌面用 inset（暗色提亮） */
    background: var(--surface-inset);
    padding: 2px 6px;
    border-radius: var(--radius-xs);
    font-family: 'JetBrains Mono', 'Courier New', monospace;
    font-size: var(--text-sm);
  }
  :deep(pre) {
    background: var(--bg-primary);
    padding: 12px;
    border-radius: var(--radius-md);
    overflow-x: auto;
    margin: 8px 0;
    border: 1px solid var(--border-color);
  }
  :deep(pre code) { background: transparent; padding: 0; }
  :deep(ul), :deep(ol) { padding-left: 20px; }
  /* V2.13.2 暗色 parity：列表序号 ::marker 显式钉色（继承链在暗色下发暗看不清） */
  :deep(li)::marker { color: var(--text-500); font-weight: 500; }
  :deep(li) { margin-bottom: 4px; }
  /* V2.13.2 暗色 parity：链接走 UA 默认 #0000EE 在暗色完全不可读；粗体/标题钉死 ink 色 */
  :deep(a) { color: var(--accent-text); text-decoration: underline; text-underline-offset: 2px; }
  :deep(a):hover { color: var(--accent-300, var(--accent-text)); }
  :deep(strong), :deep(b) { color: var(--text-900); font-weight: 600; }
  :deep(h1), :deep(h2), :deep(h3), :deep(h4), :deep(h5) { color: var(--text-900); margin: 14px 0 8px; }
  /* V2.13.2 暗色 parity：hr 分隔线用语义 hairline（UA 默认在暗色下是亮白线） */
  :deep(hr) {
    border: none;
    height: 1px;
    background: var(--border-base);
    margin: 14px 0;
  }
  :deep(blockquote) {
    border-left: 3px solid var(--accent);
    padding-left: 12px;
    color: var(--text-secondary);
  }
  /* V2.13.2 暗色 parity：Markdown 表格此前无样式走 UA 默认，单元格文字暗色不可读 */
  :deep(table) {
    border-collapse: collapse;
    margin: 10px 0;
    font-size: var(--text-sm);
    max-width: 100%;
  }
  :deep(th), :deep(td) {
    border: 1px solid var(--border-base);
    padding: 6px 10px;
    text-align: left;
  }
  :deep(th) {
    background: var(--surface-inset);
    color: var(--text-900);
    font-weight: 600;
  }
  :deep(td) {
    color: var(--text-800);
  }
  :deep(tr:nth-child(even) td) {
    background: var(--surface-hover);
  }
}

/* T4.4 融合稿 D：正文上标引注（↔ 卷尾脚注双锚）；run 卡内正文间距 */
.run-body-inner .rag-badge { margin-top: 4px; }
.message-text {
  :deep(sup.cite) { font-size: var(--text-2xs); line-height: 0; }
  :deep(sup.cite a) {
    /* V2.13.2 暗色 parity：accent-text 按模式重推导 */
    color: var(--accent-text);
    text-decoration: none;
    border-bottom: 1px solid var(--accent-a5);
    padding: 0 2px;
    font-family: var(--font-mono);
    &:hover { background: var(--accent-soft); }
  }
}

/* 加载动画 */
.typing-dots {
  display: flex;
  gap: 4px;
  span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent);
    animation: pulse 1.4s infinite;
    &:nth-child(2) { animation-delay: 0.2s; }
    &:nth-child(3) { animation-delay: 0.4s; }
  }
}

@keyframes pulse {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

/* 输入区 */
.input-area {
  flex-shrink: 0;
  padding: 14px 24px 16px;
  background: var(--bg-primary);
  border-top: 1px solid rgba(var(--text-400-rgb), 0.12);
}

.input-wrapper {
  position: relative;
  display: flex;
  gap: 12px;
  align-items: flex-end;
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-xl);
  padding: 10px 12px;
  box-shadow: var(--shadow-1);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
  &:focus-within {
    border-color: rgba(var(--accent-rgb), 0.35);
    box-shadow: 0 2px 12px rgba(var(--accent-rgb), 0.05), 0 0 0 3px rgba(var(--accent-rgb), 0.08);
  }
}

/* V2.5.0 M1.4：待发送图片预览与附件按钮 */
.attachment-strip {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-2);
}

.attachment-item {
  position: relative;
  width: 56px;
  height: 56px;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.attachment-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.attachment-remove {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 16px;
  height: 16px;
  line-height: 14px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(var(--accent-rgb), 0.65);
  color: var(--paper, #FFFFFF);
  font-size: var(--text-xs);
  cursor: pointer;
  &:hover { background: rgba(var(--accent-rgb), 0.85); }
}

.attachment-count {
  font-size: var(--text-xs);
  color: var(--text-tertiary, var(--text-tertiary));
  padding: 0 4px;
}

.attach-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: var(--radius-semilg);
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
  &:hover:not(:disabled) {
    background: rgba(var(--text-400-rgb), 0.12);
    color: var(--accent-text);
  }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
}

.hidden-file-input {
  display: none;
}

.input-box {
  flex: 1;
  background: transparent;
  border: none;
  padding: 8px 6px;
  color: var(--text-primary);
  font-size: var(--text-base);
  resize: none;
  outline: none;
  line-height: 1.55;
  min-height: 44px;
  max-height: 150px;
  &::placeholder { color: var(--text-tertiary); }
  &:disabled { opacity: 0.55; }
}

.send-btn {
  width: 44px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--accent-600);
  border: none;
  color: var(--paper, #FFFFFF);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 10px rgba(var(--accent-rgb), 0.3);
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  &:hover:not(:disabled) {
    background: var(--accent-700);
    box-shadow: 0 4px 14px rgba(var(--accent-rgb), 0.4);
    transform: translateY(-1px);
  }
  &:disabled { opacity: 0.35; cursor: not-allowed; box-shadow: none; }
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: var(--paper, #FFFFFF);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 720px;
  margin: 10px auto 0;
}

.actions-left {
  display: flex;
  gap: 16px;
}

.actions-right {
  display: flex;
  gap: 16px;
}

.kb-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  font-size: var(--text-xs);
  color: var(--text-secondary);

  input { display: none; }

  .toggle-track {
    width: 34px;
    height: 18px;
    border-radius: 999px;
    background: var(--bg-tertiary);
    position: relative;
    transition: background 0.15s;
  }

  .toggle-thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--bg-secondary);
    transition: left 0.15s;
  }

  &.on {
    .toggle-track { background: var(--success); }
    .toggle-thumb { left: 18px; }
    .toggle-text { color: var(--success); font-weight: 600; }
  }
}

.kb-selector {
  width: 100%;
  max-width: 720px;
  margin: 6px auto 0;
  display: flex;
  flex-direction: column;
  gap: 6px;

  /* V2.13.1：默认收起态——单行摘要按钮，不再平铺全部文档 */
  .kb-summary {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    align-self: flex-start;
    font-size: var(--text-xs);
    padding: 4px 12px;
    border-radius: 999px;
    border: 1px solid var(--border-color);
    background: var(--bg-secondary);
    color: var(--text-secondary);
    cursor: pointer;
    transition: color 0.15s, background-color 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.15s;

    .chev { transition: transform 0.15s; }
    &[aria-expanded='true'] .chev { transform: rotate(180deg); }
    &:hover { border-color: var(--success); color: var(--text-primary); }

    .kb-summary-label { color: var(--text-secondary); }
    .kb-summary-count {
      color: var(--text-tertiary);
      &.picked { color: var(--success); font-weight: 600; }
    }
  }

  /* 展开态：搜索框 + 内部滚动列表（限高，不再撑爆对话框） */
  .kb-picker {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    background: var(--bg-secondary);
  }

  .kb-search {
    font-size: var(--text-xs);
    padding: 5px 10px;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    background: var(--bg-primary);
    color: var(--text-primary);
    outline: none;

    &:focus { border-color: var(--success); }
  }

  .kb-doc-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    max-height: 168px;
    overflow-y: auto;
    padding-right: 4px;
  }

  /* 走查修复①：库级 chips（沿用文档 chip 视觉，改用品牌色区分层级） */
  .kb-lib-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .kb-lib {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: var(--text-xs);
    padding: 4px 12px;
    border-radius: 999px;
    border: 1px solid var(--border-color);
    background: var(--bg-tertiary);
    color: var(--text-primary);
    cursor: pointer;
    max-width: 260px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color var(--dur-1) var(--ease-standard), background-color var(--dur-1) var(--ease-standard), border-color var(--dur-1) var(--ease-standard), box-shadow var(--dur-1) var(--ease-standard), transform var(--dur-1) var(--ease-standard);

    &:hover { border-color: var(--accent-500); }
    &.picked {
      border-color: var(--accent-500);
      background: var(--accent-soft);
      color: var(--accent-text);
      font-weight: 600;
    }
  }

  .kb-label { font-size: var(--text-xs); color: var(--text-secondary); }

  .kb-doc {
    font-size: var(--text-xs);
    padding: 3px 10px;
    border-radius: 999px;
    border: 1px solid var(--border-color);
    background: var(--bg-tertiary);
    color: var(--text-primary);
    cursor: pointer;
    transition: color 0.15s, background-color 0.15s, border-color 0.15s, box-shadow 0.15s, transform 0.15s;

    &:hover { border-color: var(--success); }
    &.picked {
      border-color: var(--success);
      background: rgba(var(--success-rgb), 0.1);
      color: var(--success);
      font-weight: 600;
    }
  }

  .kb-empty { font-size: var(--text-xs); color: var(--text-secondary); }
}

.rag-badge {
  display: inline-block;
  font-size: var(--text-2xs);
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(var(--success-rgb), 0.1);
  color: var(--success);
  margin-bottom: 6px;

  &.miss { background: rgba(var(--text-400-rgb), 0.12); color: var(--text-tertiary); }
}

.smart-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  font-size: var(--text-xs);
  color: var(--text-secondary);

  input { display: none; }

  .toggle-track {
    width: 34px;
    height: 18px;
    border-radius: 999px;
    background: var(--bg-tertiary);
    position: relative;
    transition: background 0.15s;
  }

  .toggle-thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--bg-secondary);
    transition: left 0.15s;
  }

  &.on {
    .toggle-track { background: var(--accent); }
    .toggle-thumb { left: 18px; }
    .toggle-text { color: var(--accent-text); font-weight: 600; }
  }
}

.action-link {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: var(--text-xs);
  cursor: pointer;
  padding: 4px 0;
  transition: color 0.15s;
  &:hover { color: var(--accent-text); }
}
</style>
