<template>
  <!-- V3.0.1 B2.2：全局 ⌘K 命令面板（导航/跳转级） -->
  <!-- 范围红线：仅导航与页面跳转 + 打开对应弹层状态，不执行任何删除/写操作 -->
  <Teleport to="body">
    <Transition name="cp-fade">
      <div v-if="open" class="cp-mask" @click.self="close">
        <div
          ref="panelRef"
          class="cp-panel"
          role="dialog"
          aria-modal="true"
          :aria-label="$t('cmdk.title')"
          @keydown="onPanelKeydown"
        >
          <div class="cp-input-row">
            <svg aria-hidden="true" class="cp-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              ref="inputRef"
              v-model="query"
              class="cp-input"
              type="text"
              :placeholder="$t('cmdk.placeholder')"
              @keydown.esc.stop.prevent="close"
            />
            <span class="cp-kbd">Esc</span>
          </div>

          <div class="cp-list" role="listbox" :aria-label="$t('cmdk.title')">
            <template v-for="group in groupedResults" :key="group.key">
              <div class="cp-group-label">{{ group.label }}</div>
              <div
                v-for="item in group.items"
                :key="item.id"
                class="cp-item"
                :class="{ active: item.id === activeId }"
                role="option"
                :aria-selected="item.id === activeId"
                @mouseenter="activeId = item.id"
                @mousedown.prevent="run(item)"
              >
                <span class="cp-item-icon" v-html="item.icon"></span>
                <span class="cp-item-label">{{ item.label }}</span>
                <svg v-if="activeId === item.id" aria-hidden="true" class="cp-item-enter" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </div>
            </template>
            <div v-if="flatResults.length === 0" class="cp-empty">{{ $t('cmdk.empty') }}</div>
          </div>

          <div class="cp-footer">
            <span class="cp-hint"><span class="cp-kbd">↑↓</span> {{ $t('cmdk.navigate') }}</span>
            <span class="cp-hint"><span class="cp-kbd">Enter</span> {{ $t('cmdk.select') }}</span>
            <span class="cp-hint"><span class="cp-kbd">Esc</span> {{ $t('cmdk.close') }}</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
/**
 * CommandPalette — 全局 ⌘K 命令面板（V3.0.1 B2.2，导航级收敛）。
 *
 * 借 chat cmd-menu 存量交互形态（输入过滤 + ↑↓ 选择 + Enter 确认 + Esc 关闭），
 * 抽为全局组件挂 App.vue，由 App.vue 的 Ctrl/Cmd+K 全局监听触发 open()。
 *
 * 命令源（按当前用户可见性过滤，authStore.hasModule / hasPermission）：
 *   1. 路由清单：C 端主导航 + admin 控制台（design/modules.js 注册表）+ tenant-console
 *   2. 常用动作：建租户 / 建 Agent / 新建会话 —— 仅跳转到对应页面并触发打开状态，
 *      不直接落库（写操作仍由各页面表单提交）
 * 样式全走设计令牌（暗色同源，与 AntD 弹层色温一致）；i18n 双语。
 */
import { ref, computed, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useChatStore } from '@/stores/chat'
import { WORKSPACE_MODULES, ADMIN_MODULES, isEntryVisible } from '@/design/modules'

const open = ref(false)
const query = ref('')
const activeIndex = ref(0)
const inputRef = ref(null)
const panelRef = ref(null)
const router = useRouter()
const { t } = useI18n()
const authStore = useAuthStore()
const chatStore = useChatStore()

/** 内联图标（24px stroke，随 currentColor 走令牌） */
const ICONS = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></svg>',
  monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
  agent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4"/><circle cx="12" cy="3" r="1"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/></svg>',
  bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><circle cx="8" cy="16" r="1"/><circle cx="16" cy="16" r="1"/></svg>',
  model: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="6" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="4" cy="18" r="2"/><circle cx="20" cy="18" r="2"/><path d="M6 7l4 3M18 7l-4 3M6 17l4-3M18 17l-4-3"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01"/></svg>',
  roles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  audit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v2m0 18v2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4M1 12h2m18 0h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>',
  profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M6.2 19a6 6 0 0 1 11.6 0"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>'
}

/** C 端主导航（工作台区，全量 4 项 + 设置/个人中心，模块开通过滤在 modules.js 判定） */
function workspaceCommands() {
  return WORKSPACE_MODULES
    .filter(e => authStore.hasModule(e.code))
    .map(e => ({
      id: 'nav:' + e.code,
      group: 'nav',
      label: t(e.nameKey),
      route: e.route,
      icon: ICONS[e.icon] || ICONS.doc
    }))
}

/** admin 控制台（注册表平铺：父模块 + 子模块，可见性 = 权限点 × 模块开通） */
function adminCommands() {
  const out = []
  for (const m of ADMIN_MODULES) {
    const visible = isEntryVisible(m, authStore) && (authStore.isAdmin || authStore.hasPermission('settings:manage') || true)
    // /admin 域整体 requiresAdmin（路由守卫把关）；面板按注册表可见性过滤即可
    if (!visible && !authStore.isAdmin) continue
    if (m.code !== 'overview') {
      // 父节点自身路由（如 /admin/agent 同时是默认子页，去重）
      if (!out.some(c => c.route === m.route)) {
        out.push({ id: 'admin:' + m.code, group: 'admin', label: t(m.nameKey), route: m.route, icon: ICONS[m.icon] || ICONS.doc })
      }
    } else {
      out.push({ id: 'admin:' + m.code, group: 'admin', label: t(m.nameKey), route: m.route, icon: ICONS[m.icon] || ICONS.gridFallback || ICONS.doc })
    }
    for (const c of (m.children || [])) {
      if (!isEntryVisible(c, authStore)) continue
      if (out.some(x => x.route === c.route)) continue
      out.push({ id: 'admin:' + c.code, group: 'admin', label: t(c.nameKey), route: c.route, icon: ICONS[m.icon] || ICONS.doc })
    }
  }
  return out
}

/** tenant-console 12 项（/tenant-console/:id 域，从 /admin/enterprise 行内进入） */
function tenantConsoleCommands() {
  const items = [
    { key: 'tenant-overview', icon: 'building' },
    { key: 'tenant-agent', icon: 'agent' },
    { key: 'tenant-models', icon: 'model' },
    { key: 'tenant-bot', icon: 'bot' },
    { key: 'tenant-schedules', icon: 'clock' },
    { key: 'tenant-billing', icon: 'building' },
    { key: 'tenant-quotas', icon: 'building' },
    { key: 'tenant-modules', icon: 'roles' },
    { key: 'tenant-members', icon: 'user' },
    { key: 'tenant-roles', icon: 'roles' },
    { key: 'tenant-grants', icon: 'agent' },
    { key: 'tenant-audit', icon: 'audit' }
  ]
  return items.map(it => ({ id: 'tc:' + it.key, group: 'tenant', key: it.key, icon: ICONS[it.icon] || ICONS.doc }))
}

/** 常用动作：只跳转 + 触发打开状态，不直接落库 */
function actionCommands() {
  const acts = []
  if (authStore.isLoggedIn) {
    // 新建会话：走 chatStore.startNewSession 本地 pending 态（V2.8.1：不调接口不入库）
    acts.push({
      id: 'act:new-session', group: 'actions',
      label: t('cmdk.actionNewSession'), icon: ICONS.chat,
      run: () => { chatStore.startNewSession(); router.push('/') }
    })
  }
  if (authStore.hasPermission('tenant:billing:manage') || authStore.hasPermission('settings:manage')) {
    // 建租户：跳转租户管理页并打开创建弹层（查询参数触发，页面 onMounted/watch 消费）
    acts.push({
      id: 'act:new-tenant', group: 'actions',
      label: t('cmdk.actionNewTenant'), icon: ICONS.building,
      run: () => router.push({ path: '/admin/enterprise', query: { create: '1' } })
    })
  }
  if (authStore.hasPermission('agent:definitions:manage')) {
    // 建 Agent：跳转 Agent 编排页并打开创建向导（查询参数触发）
    acts.push({
      id: 'act:new-agent', group: 'actions',
      label: t('cmdk.actionNewAgent'), icon: ICONS.agent,
      run: () => router.push({ path: '/admin/agent', query: { create: '1' } })
    })
  }
  acts.push({ id: 'act:settings', group: 'actions', label: t('nav.settings'), route: '/settings', icon: ICONS.settings })
  acts.push({ id: 'act:profile', group: 'actions', label: t('cmdk.profile'), route: '/profile', icon: ICONS.profile })
  return acts
}

/** 全量命令（打开时计算，权限/模块过滤） */
const allCommands = computed(() => {
  if (!authStore.isLoggedIn) return []
  return [...workspaceCommands(), ...adminCommands(), ...actionCommands()]
})

/** 输入过滤：label / 路由 / 关键词子串匹配（大小写不敏感，中英均可） */
const flatResults = computed(() => {
  const q = query.value.trim().toLowerCase()
  let items = allCommands.value
  if (q) {
    items = items.filter(c => {
      const hay = [c.label, c.route || '', c.keywords || ''].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }
  // tenant-console 命令仅在当前已处于某租户控制台（URL 带 :id）时给出，落地为当前路由跳转
  const tc = tenantConsoleCommands()
  const onTc = router.currentRoute.value.path.startsWith('/tenant-console/')
  return onTc ? [...items, ...tc] : items
})

/** 分组渲染（保持插入顺序：导航 → 控制台 → 租户控制台 → 动作） */
const GROUP_ORDER = ['nav', 'admin', 'tenant', 'actions']
const GROUP_LABEL_KEYS = { nav: 'cmdk.groupNav', admin: 'cmdk.groupAdmin', tenant: 'cmdk.groupTenant', actions: 'cmdk.groupActions' }
const groupedResults = computed(() => {
  const groups = new Map()
  for (const c of flatResults.value) {
    if (!groups.has(c.group)) groups.set(c.group, [])
    groups.get(c.group).push(c)
  }
  return GROUP_ORDER.filter(g => groups.has(g)).map(g => ({ key: g, label: t(GROUP_LABEL_KEYS[g]), items: groups.get(g) }))
})

const activeId = computed(() => flatResults.value[activeIndex.value]?.id ?? null)

watch(flatResults, () => { activeIndex.value = 0 })

function openPalette() {
  query.value = ''
  activeIndex.value = 0
  open.value = true
  nextTick(() => inputRef.value?.focus())
}
function close() { open.value = false }

/** 执行命令：路由跳转；tenant-console 项按当前路由 :id 拼接 */
function run(item) {
  close()
  if (item.run) { item.run(); return }
  if (item.route) { router.push(item.route); return }
  if (item.group === 'tenant') {
    const m = router.currentRoute.value.path.match(/^\/tenant-console\/([^/]+)/)
    if (m) router.push(`/tenant-console/${m[1]}/${tenantPathOf(item.key)}`)
  }
}
function tenantPathOf(key) {
  const map = {
    'tenant-overview': '', 'tenant-agent': 'agent', 'tenant-models': 'models',
    'tenant-bot': 'bot', 'tenant-schedules': 'schedules', 'tenant-billing': 'billing',
    'tenant-quotas': 'quotas', 'tenant-modules': 'modules', 'tenant-members': 'members',
    'tenant-roles': 'roles', 'tenant-grants': 'grants', 'tenant-audit': 'audit'
  }
  return map[key] ?? ''
}

function onPanelKeydown(e) {
  if (e.key === 'ArrowDown') { e.preventDefault(); step(1) }
  else if (e.key === 'ArrowUp') { e.preventDefault(); step(-1) }
  else if (e.key === 'Enter') { e.preventDefault(); const it = flatResults.value[activeIndex.value]; if (it) run(it) }
  else if (e.key === 'Tab') e.preventDefault()
}
function step(delta) {
  const n = flatResults.value.length
  if (!n) return
  activeIndex.value = (activeIndex.value + delta + n) % n
  nextTick(() => {
    panelRef.value?.querySelector('.cp-item.active')?.scrollIntoView({ block: 'nearest' })
  })
}

defineExpose({ open: openPalette, close })
</script>

<style scoped>
/* ===== 全走设计令牌（暗色同源，与 AntD 弹层色温一致） ===== */
.cp-mask {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: var(--overlay);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 12vh;
}
.cp-panel {
  width: min(640px, calc(100vw - 32px));
  max-height: 70vh;
  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
  border: 1px solid var(--border-base);
  border-radius: var(--radius-lg, 12px);
  box-shadow: var(--shadow-6);
  overflow: hidden;
}
.cp-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  height: 52px;
  border-bottom: 1px solid var(--border-low);
  flex-shrink: 0;
}
.cp-search-icon { width: 18px; height: 18px; color: var(--text-400); flex-shrink: 0; }
.cp-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-800);
  font-size: 15px;
  font-family: var(--font-sans);
}
.cp-input::placeholder { color: var(--text-400); }
.cp-kbd {
  padding: 2px 6px;
  border: 1px solid var(--border-base);
  border-radius: 4px;
  font-size: 11px;
  color: var(--text-400);
  background: var(--bg-secondary);
  line-height: 1.4;
  flex-shrink: 0;
}
.cp-list { flex: 1; overflow-y: auto; padding: 8px; }
.cp-group-label {
  padding: 8px 10px 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-400);
}
.cp-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--radius-md, 8px);
  cursor: pointer;
  color: var(--text-700);
  font-size: 14px;
}
.cp-item.active { background: var(--surface-hover); color: var(--text-900); }
.cp-item-icon { display: inline-flex; width: 18px; height: 18px; color: var(--text-400); flex-shrink: 0; }
.cp-item.active .cp-item-icon { color: var(--accent-500); }
.cp-item-icon :deep(svg) { width: 100%; height: 100%; }
.cp-item-label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cp-item-enter { width: 14px; height: 14px; color: var(--accent-500); flex-shrink: 0; }
.cp-empty { padding: 24px; text-align: center; color: var(--text-400); font-size: 13px; }
.cp-footer {
  display: flex;
  gap: 16px;
  padding: 8px 16px;
  border-top: 1px solid var(--border-low);
  background: var(--bg-secondary);
  flex-shrink: 0;
}
.cp-hint { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; color: var(--text-400); }

.cp-fade-enter-active, .cp-fade-leave-active { transition: opacity 0.14s ease; }
.cp-fade-enter-from, .cp-fade-leave-to { opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .cp-fade-enter-active, .cp-fade-leave-active { transition: none; }
}
</style>
