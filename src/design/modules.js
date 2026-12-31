/**
 * 模块注册表 — 全站信息架构唯一真相源（V3.0.0 UI 重构 Phase 1/2b，2026-12-31）
 *
 * 「所有页面/表单菜单模块化」的落地：
 *   - 每个菜单模块定义：code（对齐后端 sys_module.code）、名称、路由、图标、模块级权限点
 *   - 支持多级：children 为子模块（AdminLayout 渲染为可展开树节点）
 *   - 导航渲染（App.vue 顶栏 / AdminLayout 侧栏）、路由守卫、面包屑全部由本表生成
 *   - 可见性 = 租户模块开通（tenantModules，来自 /me）× 权限点（accessCodes）
 *
 * 治理树：企业化管理为父节点（计费统计为默认页），成员/角色权限/Agent 授权/审计日志为其子模块。
 */

/** 工作台区（全员业务） */
export const WORKSPACE_MODULES = [
  { code: 'chat', nameKey: 'nav.chat', route: '/chat', icon: 'chat' },
  { code: 'knowledge', nameKey: 'nav.knowledge', route: '/knowledge', icon: 'book' },
  { code: 'prompt', nameKey: 'nav.prompt', route: '/prompt', icon: 'doc' },
  { code: 'monitor', nameKey: 'nav.monitor', route: '/monitor', icon: 'monitor' }
]

/** 管理控制台区（/admin，树状侧栏）——permission 为进入该页所需权限点（任一） */
export const ADMIN_MODULES = [
  {
    code: 'overview', nameKey: 'admin.overview', route: '/admin', icon: 'grid',
    children: []
  },
  {
    code: 'agent', nameKey: 'nav.agent', route: '/admin/agent', icon: 'agent',
    permission: 'agent:definitions:manage',
    children: [
      { code: 'agent', nameKey: 'admin.agentList', route: '/admin/agent', permission: 'agent:definitions:manage' },
      { code: 'agentTools', nameKey: 'admin.agentTools', route: '/admin/agent/tools', permission: 'agent:definitions:manage' },
      { code: 'agentApprovals', nameKey: 'admin.agentApprovals', route: '/admin/agent/approvals', permission: ['agent:approval:manage', 'agent:definitions:manage'] }
    ]
  },
  {
    code: 'bot', nameKey: 'admin.bot', route: '/admin/bot', icon: 'bot',
    permission: ['agent:definitions:manage', 'settings:manage'],
    children: []
  },
  {
    code: 'models', nameKey: 'admin.models', route: '/admin/models', icon: 'model',
    permission: 'tenant:model:manage',
    children: []
  },
  {
    code: 'schedules', nameKey: 'admin.schedules', route: '/admin/schedules', icon: 'clock',
    permission: 'schedules:manage',
    children: []
  },
  {
    code: 'enterprise', nameKey: 'settings.tabs.enterprise', route: '/admin/enterprise', icon: 'building',
    permission: 'tenant:billing:manage',
    children: [
      { code: 'entTenants', nameKey: 'admin.tenantMgmt', route: '/admin/enterprise', permission: 'tenant:billing:manage' },
      { code: 'entBilling', nameKey: 'admin.entBilling', route: '/admin/enterprise/stats', permission: 'tenant:billing:manage' },
      { code: 'entQuota', nameKey: 'admin.entQuota', route: '/admin/enterprise/quotas', permission: ['tenant:billing:manage', 'tenant:module:manage'] },
      { code: 'entModules', nameKey: 'admin.entModules', route: '/admin/enterprise/modules', permission: ['tenant:module:manage', 'tenant:billing:manage'] },
      { code: 'members', nameKey: 'settings.tabs.members', route: '/admin/members', permission: 'tenant:members:manage' },
      { code: 'roles', nameKey: 'settings.tabs.roles', route: '/admin/roles', permission: 'tenant:role:manage' },
      { code: 'grants', nameKey: 'settings.tabs.grant', route: '/admin/grants', permission: 'agent:grants:manage' },
      { code: 'audit', nameKey: 'settings.tabs.audit', route: '/admin/audit', permission: 'tenant:audit:view' }
    ]
  }
]

/** 路由 meta.permission 归一：单字符串（旧格式）→ 数组（任一满足） */
export function requiredPermissions(meta) {
  if (!meta) return []
  const p = meta.permission ?? meta.requiresPermission
  if (!p) return []
  return Array.isArray(p) ? p : [p]
}

/** 当前用户是否可见某模块条目（模块开通 × 权限点，任一权限点满足即可；平台管理员旁路） */
export function isEntryVisible(entry, authStore) {
  const perms = entry.permission
    ? (Array.isArray(entry.permission) ? entry.permission : [entry.permission])
    : []
  const permOk = perms.length === 0 || perms.some(p => authStore.hasPermission(p))
  if (!permOk) return false
  if (entry.code === 'overview') return true
  if (authStore.user && authStore.user.admin === true) return true
  return authStore.hasModule ? authStore.hasModule(entry.code) : true
}

/** 面包屑：给定路由路径，返回 [{label, to?}]（由注册表推导，含树状父节点） */
export function breadcrumbsFor(path, t) {
  const crumbs = [{ label: t('admin.console'), to: '/admin' }]
  // 先扫子级（父节点自身可能同时是默认子页，如 /admin/enterprise = 企业化管理/计费统计）
  for (const m of ADMIN_MODULES) {
    const child = (m.children || []).find(c => c.route === path)
    if (child) {
      crumbs.push({ label: t(m.nameKey), to: m.route })
      if (child.route !== m.route) crumbs.push({ label: t(child.nameKey) })
      return crumbs
    }
  }
  for (const m of ADMIN_MODULES) {
    if (m.route === path) {
      if (m.code !== 'overview') crumbs.push({ label: t(m.nameKey) })
      return crumbs
    }
  }
  return crumbs
}
