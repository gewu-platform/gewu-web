/**
 * 模块注册表 — 全站信息架构唯一真相源（V3.0.0 UI 重构 Phase 1，2026-12-30）
 *
 * 「所有页面/表单菜单模块化」的落地：
 *   - 每个菜单模块定义：code（对齐后端 sys_module.code）、名称、所属区（工作台/控制台）、
 *     路由、图标、模块级权限点（可选）、子导航（控制台二级菜单）
 *   - 导航渲染（App.vue 顶栏 / AdminLayout 侧栏）、路由守卫、面包屑全部由本表生成
 *   - 可见性 = 租户模块开通（tenantModules，来自 /me）× 权限点（accessCodes）
 *
 * 新增页面清单：
 *   1. 在 modules 里找归属模块的 children 加条目（或新建模块——同时要在后端 V 迁移 sys_module 登记）
 *   2. router/index.js 由 resolveAdminRoutes/resolveWorkspaceRoutes 自动生成，不手写
 */

/** 工作台区（全员业务） */
export const WORKSPACE_MODULES = [
  { code: 'chat', nameKey: 'nav.chat', route: '/chat', icon: 'chat' },
  { code: 'knowledge', nameKey: 'nav.knowledge', route: '/knowledge', icon: 'book' },
  { code: 'prompt', nameKey: 'nav.prompt', route: '/prompt', icon: 'doc' },
  { code: 'monitor', nameKey: 'nav.monitor', route: '/monitor', icon: 'monitor' }
]

/** 管理控制台区（/admin，二级 sidebar）——permission 为进入该页所需权限点（任一） */
export const ADMIN_MODULES = [
  {
    code: 'overview', nameKey: 'admin.overview', route: '/admin', icon: 'grid',
    children: []
  },
  {
    code: 'agent', nameKey: 'nav.agent', route: '/admin/agent', icon: 'agent',
    permission: 'agent:definitions:manage',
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
    code: 'bot', nameKey: 'admin.bot', route: '/admin/bot', icon: 'bot',
    permission: ['agent:definitions:manage', 'settings:manage'],
    children: []
  },
  {
    code: 'enterprise', nameKey: 'settings.tabs.enterprise', route: '/admin/enterprise', icon: 'building',
    permission: 'tenant:billing:manage',
    children: []
  },
  {
    code: 'members', nameKey: 'settings.tabs.members', route: '/admin/members', icon: 'users',
    permission: 'tenant:members:manage',
    children: []
  },
  {
    code: 'roles', nameKey: 'settings.tabs.roles', route: '/admin/roles', icon: 'shield',
    permission: 'tenant:role:manage',
    children: []
  },
  {
    code: 'grants', nameKey: 'settings.tabs.grant', route: '/admin/grants', icon: 'lock',
    permission: 'agent:grants:manage',
    children: []
  },
  {
    code: 'audit', nameKey: 'settings.tabs.audit', route: '/admin/audit', icon: 'audit',
    permission: 'tenant:audit:view',
    children: []
  }
]

/** 路由 meta.permission 归一：单字符串（旧格式）→ 数组（任一满足） */
export function requiredPermissions(meta) {
  if (!meta) return []
  const p = meta.permission ?? meta.requiresPermission
  if (!p) return []
  return Array.isArray(p) ? p : [p]
}

/** 当前用户是否可见某模块条目（模块开通 × 权限点，任一权限点满足即可） */
export function isEntryVisible(entry, authStore) {
  const perms = entry.permission
    ? (Array.isArray(entry.permission) ? entry.permission : [entry.permission])
    : []
  const permOk = perms.length === 0 || perms.some(p => authStore.hasPermission(p))
  if (!permOk) return false
  // 模块开通：overview 随 admin 区；其余按模块 code（无对应模块开通行时 hasModule 返回 true，兼容空集）
  if (entry.code === 'overview') return true
  // 平台管理员：全部控制台模块可见（不受租户开通限制）
  if (authStore.user && authStore.user.admin === true) return true
  return authStore.hasModule ? authStore.hasModule(entry.code) : true
}

/** 面包屑：给定路由路径，返回 [{label, to?}]（由注册表推导） */
export function breadcrumbsFor(path, t) {
  const admin = ADMIN_MODULES.find(m => m.route === path)
  if (admin) {
    const crumbs = [{ label: t('admin.console'), to: '/admin' }]
    if (admin.code !== 'overview') crumbs.push({ label: t(admin.nameKey) })
    return crumbs
  }
  return []
}
