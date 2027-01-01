<template>
  <!-- 左侧：会话列表（P2-b 自 ChatView 拆出，状态走 chatStore） -->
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
</template>

<script setup>
// P2-b 拆分：会话侧栏（列表/分组/重命名/派生/删除，自 ChatView 迁出；状态走 chatStore）
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { useChatStore } from '@/stores/chat'
import {
  renameSession as apiRenameSession,
  setSessionGroup as apiSetSessionGroup,
  listGroups as apiListGroups,
  dissolveGroup as apiDissolveGroup,
  deriveSession as apiDeriveSession
} from '@/api/chat'

const { t } = useI18n()
const chatStore = useChatStore()

function sessionTitle(s) {
  // V2.13.2：无 remark/title 时统一命名 NewSession（用户指定），替代裸 UUID 前缀
  if (s.remark || s.title) return s.remark || s.title
  return 'NewSession'
}

// ==== T2 会话管理：重命名 / 分组 ====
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
</script>

<style scoped lang="scss">
.sidebar-panel {
  width: 240px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
}

/* ≤1100px 窄屏：侧栏默认隐藏（ChatView 顶栏切换按钮控制显示） */
@media (max-width: 1100px) {
  .sidebar-panel { display: none; }
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
  h3 { font-size: var(--text-base); font-weight: 600; color: var(--text-800); display: flex; align-items: center; gap: 6px; }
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

// ==== T2 会话管理样式 ====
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
</style>
