import { createRouter, createWebHistory } from 'vue-router'
import ChatView from '@/views/ChatView.vue'
import ModelView from '@/views/ModelView.vue'
import ProfileView from '@/views/ProfileView.vue'
import { useAuthStore } from '@/stores/auth'
import { requiredPermissions } from '@/design/modules'
import { defineAsyncComponent } from 'vue'
import i18n from '@/i18n'

const routes = [
  {
    path: '/',
    name: 'home',
    component: ChatView,
    meta: { titleKey: 'nav.chat' }
  },
  {
    path: '/chat',
    redirect: '/'
  },
  {
    path: '/models',
    name: 'models',
    component: ModelView,
    meta: { titleKey: 'nav.models' }
  },
  {
    path: '/knowledge',
    name: 'knowledge',
    component: () => import('@/views/KnowledgeView.vue'),
    meta: { titleKey: 'nav.knowledge' }
  },
  {
    path: '/prompt',
    name: 'prompt',
    component: () => import('@/views/PromptView.vue'),
    meta: { titleKey: 'nav.prompt' }
  },
  {
    path: '/monitor',
    name: 'monitor',
    component: () => import('@/views/MonitorView.vue'),
    meta: { titleKey: 'nav.monitor' }
  },
  // V3.0.0 UI 重构 Phase 1：管理控制台双栏骨架（/admin 二级 sidebar，由 design/modules.js 注册表驱动）
  {
    path: '/admin',
    component: () => import('@/views/admin/AdminLayout.vue'),
    meta: { titleKey: 'admin.console', requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        name: 'admin-overview',
        component: () => import('@/views/admin/AdminOverview.vue'),
        meta: { titleKey: 'admin.overview', requiresAuth: true }
      },
      {
        path: 'agent',
        name: 'admin-agent',
        component: () => import('@/views/AgentView.vue'),
        meta: { titleKey: 'nav.agentOrch', permission: 'agent:definitions:manage', module: 'agent' }
      },
      {
        path: 'agent/tools',
        name: 'admin-agent-tools',
        component: () => import('@/views/admin/AgentToolsView.vue'),
        meta: { titleKey: 'admin.agentTools', permission: 'agent:definitions:manage', module: 'agent' }
      },
      {
        path: 'agent/approvals',
        name: 'admin-agent-approvals',
        component: () => import('@/views/admin/AgentApprovalsView.vue'),
        meta: { titleKey: 'admin.agentApprovals', permission: ['agent:approval:manage', 'agent:definitions:manage'], module: 'agent' }
      },
      {
        path: 'models',
        name: 'admin-models',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionModel.vue')), showUserModels: false },
        meta: { titleKey: 'admin.models', permission: ['settings:manage', 'tenant:model:manage'], module: 'models' }
      },
      {
        path: 'schedules',
        name: 'admin-schedules',
        component: () => import('@/views/admin/AdminSchedulesView.vue'),
        meta: { titleKey: 'admin.schedules', permission: ['settings:manage', 'schedules:manage'], module: 'schedules' }
      },
      {
        path: 'bot',
        name: 'admin-bot',
        component: () => import('@/views/admin/AdminBotView.vue'),
        meta: { titleKey: 'admin.bot', permission: ['agent:definitions:manage', 'settings:manage'], module: 'bot' }
      },
      {
        path: 'enterprise',
        name: 'admin-enterprise',
        component: () => import('@/views/admin/TenantManagementView.vue'),
        meta: { titleKey: 'admin.tenantMgmt', permission: ['settings:manage', 'tenant:billing:manage'], module: 'enterprise' }
      },
      {
        path: 'enterprise/stats',
        name: 'admin-enterprise-stats',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionEnterprise.vue')), only: 'stats' },
        meta: { titleKey: 'admin.entBilling', permission: ['settings:manage', 'tenant:billing:manage'], module: 'enterprise' }
      },
      {
        path: 'enterprise/quotas',
        name: 'admin-enterprise-quotas',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionEnterprise.vue')), only: 'quota' },
        meta: { titleKey: 'admin.entQuota', permission: ['settings:manage', 'tenant:billing:manage', 'tenant:module:manage'], module: 'enterprise' }
      },
      {
        path: 'enterprise/modules',
        name: 'admin-enterprise-modules',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionEnterprise.vue')), only: 'module' },
        meta: { titleKey: 'admin.entModules', permission: ['settings:manage', 'tenant:module:manage', 'tenant:billing:manage'], module: 'enterprise' }
      },
      {
        path: 'users',
        name: 'admin-users',
        component: () => import('@/views/admin/UserAccountsView.vue'),
        meta: { titleKey: 'admin.userAccounts', permission: ['settings:manage', 'tenant:members:manage'], module: 'enterprise' }
      },
      {
        path: 'roles',
        name: 'admin-roles',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionRoles.vue')) },
        meta: { titleKey: 'nav.roles', permission: ['settings:manage', 'tenant:role:manage'], module: 'enterprise' }
      },
      {
        path: 'grants',
        name: 'admin-grants',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionGrant.vue')) },
        meta: { titleKey: 'nav.grants', permission: ['settings:manage', 'agent:grants:manage'], module: 'agent' }
      },
      {
        path: 'audit',
        name: 'admin-audit',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionAudit.vue')) },
        meta: { titleKey: 'nav.audit', permission: ['settings:manage', 'tenant:audit:view'], module: 'enterprise' }
      }
    ]
  },
  // 旧路径兼容：/agent → /admin/agent
  {
    path: '/agent',
    redirect: '/admin/agent'
  },
  {
    path: '/profile',
    name: 'profile',
    component: ProfileView,
    meta: { titleKey: 'nav.profile' }
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { titleKey: 'nav.settings' }
  },
  {
    path: '/tenant-console/:id',
    component: () => import('@/views/admin/TenantConsoleLayout.vue'),
    meta: { titleKey: 'admin.tenantConsole', requiresAuth: true },
    children: [
      {
        path: '',
        name: 'tenant-overview',
        component: () => import('@/views/admin/TenantOverview.vue')
      },
      {
        path: 'agent',
        name: 'tenant-agent',
        component: () => import('@/views/AgentView.vue')
      },
      {
        path: 'models',
        name: 'tenant-models',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionModel.vue')), showUserModels: false }
      },
      {
        path: 'bot',
        name: 'tenant-bot',
        component: () => import('@/views/admin/AdminBotView.vue')
      },
      {
        path: 'schedules',
        name: 'tenant-schedules',
        component: () => import('@/views/admin/AdminSchedulesView.vue')
      },
      {
        path: 'billing',
        name: 'tenant-billing',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionEnterprise.vue')), only: 'stats' }
      },
      {
        path: 'quotas',
        name: 'tenant-quotas',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionEnterprise.vue')), only: 'quota' }
      },
      {
        path: 'modules',
        name: 'tenant-modules',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionEnterprise.vue')), only: 'module' }
      },
      {
        path: 'members',
        name: 'tenant-members',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionMembers.vue')) }
      },
      {
        path: 'roles',
        name: 'tenant-roles',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionRoles.vue')) }
      },
      {
        path: 'grants',
        name: 'tenant-grants',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionGrant.vue')) }
      },
      {
        path: 'audit',
        name: 'tenant-audit',
        component: () => import('@/views/admin/AdminSectionPage.vue'),
        props: { section: defineAsyncComponent(() => import('@/components/settings/SectionAudit.vue')) }
      }
    ]
  },
  {
    path: '/login',
    name: 'login',
    beforeEnter: (to, from, next) => {
      const authStore = useAuthStore()
      authStore.showLogin()
      next('/')
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// V3.0.1 B3.4：路由标题词典化——meta.titleKey → i18n（EN 切换后标签页标题跟随）。
// 动态取 t() 使语言切换后下一次导航即生效，无需刷新。
const routeTitle = (meta) => (meta && meta.titleKey ? i18n.global.t(meta.titleKey) : (meta && meta.title) || '')

router.beforeEach((to, from, next) => {
  const title = routeTitle(to.meta)
  document.title = title ? `${title} · Gewu` : 'Gewu'
  // V3.0.0 冒烟 AUTH-05 实证修复：requiresAuth/requiresAdmin 判定独立于 permission 检查——
  // 原实现被 if (perms.length > 0) 包裹，/admin 父路由（仅 requiresAuth+requiresAdmin）
  // perms 为空 → 判定死代码，匿名/成员直航渲染空壳。另用 to.matched 使父路由 meta 对子路由生效。
  const metaChain = to.matched.map(r => r.meta || {})
  const requiresAuth = metaChain.some(m => m.requiresAuth)
  const requiresAdmin = metaChain.some(m => m.requiresAdmin)
  const perms = requiredPermissions(to.meta)
  if (requiresAuth || requiresAdmin || perms.length > 0) {
    const authStore = useAuthStore()
    authStore.checkAuthStatus()
    if (!authStore.isLoggedIn) {
      authStore.showLogin()
      next(from.fullPath || '/')
      return
    }
    // V3.0.0 冒烟 AUTH-07：默认凭据强制改密引导（R2 T2.5）——mustChangePassword=true
    // 时仅放行 /settings（账户页含改密表单）与 /profile，其余路由重定向
    const mustChange = authStore.user && authStore.user.mustChangePassword === true
    if (mustChange && to.path !== '/settings' && to.path !== '/profile') {
      next('/settings')
      setTimeout(() => {
        import('ant-design-vue').then(({ message }) => message.warning({ content: i18n.global.t('common.guard.firstChangePwd'), duration: 8 }))
      }, 50)
      return
    }
    if (requiresAdmin && !authStore.isAdmin) {
      next('/')
      setTimeout(() => {
        import('ant-design-vue').then(({ message }) => message.warning(i18n.global.t('common.guard.adminOnly')))
      }, 50)
      return
    }
    if (perms.length > 0 && !perms.some(p => authStore.hasPermission(p))) {
      next('/')
      setTimeout(() => {
        import('ant-design-vue').then(({ message }) => message.warning(t2(perms[0])))
      }, 50)
      return
    }
  }
  // 租户模块开通守卫（R4.6）：路由声明了 module 时需该模块已开通
  if (to.meta.module) {
    const authStore = useAuthStore()
    if (authStore.hasModule && !authStore.hasModule(to.meta.module)) {
      next('/')
      setTimeout(() => {
        import('ant-design-vue').then(({ message }) => message.warning(i18n.global.t('common.guard.moduleNotEnabled')))
      }, 50)
      return
    }
  }
  next()
})

// 权限拒绝提示（TC2）：按权限点映射 i18n key，未知 key 走通用文案（V3.0.1 B3.4 词典化）
function t2(permissionKey) {
  const map = {
    'agent:definitions:manage': 'common.guard.agentPerm',
    'settings:manage': 'common.guard.settingsPerm',
    'schedules:manage': 'common.guard.schedulesPerm'
  }
  return i18n.global.t(map[permissionKey] || 'common.guard.denied')
}

export default router
