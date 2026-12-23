import { createRouter, createWebHistory } from 'vue-router'
import ChatView from '@/views/ChatView.vue'
import ModelView from '@/views/ModelView.vue'
import ProfileView from '@/views/ProfileView.vue'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    name: 'home',
    component: ChatView,
    meta: { title: 'AI 对话' }
  },
  {
    path: '/chat',
    redirect: '/'
  },

  {
    path: '/models',
    name: 'models',
    component: ModelView,
    meta: { title: '模型管理' }
  },
  {
    path: '/knowledge',
    name: 'knowledge',
    component: () => import('@/views/KnowledgeView.vue'),
    meta: { title: '知识库' }
  },
  {
    path: '/prompt',
    name: 'prompt',
    component: () => import('@/views/PromptView.vue'),
    meta: { title: 'Prompt 模板' }
  },
  {
    path: '/monitor',
    name: 'monitor',
    component: () => import('@/views/MonitorView.vue'),
    meta: { title: '监控' }
  },
  {
    path: '/agent',
    name: 'agent',
    component: () => import('@/views/AgentView.vue'),
    meta: { title: 'Agent', requiresPermission: 'agent:definitions:manage' }
  },
  {
    path: '/profile',
    name: 'profile',
    component: ProfileView,
    meta: { title: '个人中心' }
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { title: '设置' }
  },
  {
    path: '/models',
    redirect: '/settings'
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

router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} · Gewu` : 'Gewu'
  // V2.22.0 TC2：权限守卫单点——统一 requiresPermission meta（accessCodes 判断），不再手写 isAdmin
  if (to.meta.requiresPermission) {
    const authStore = useAuthStore()
    authStore.checkAuthStatus()
    if (!authStore.isLoggedIn) {
      authStore.showLogin()
      next(from.fullPath || '/')
      return
    }
    if (!authStore.hasPermission(to.meta.requiresPermission)) {
      next('/')
      setTimeout(() => {
        import('ant-design-vue').then(({ message }) => message.warning(t2(to.meta.requiresPermission)))
      }, 50)
      return
    }
  }
  next()
})

// 权限拒绝提示（TC2）：按权限点映射提示文案，未知 key 走通用文案
function t2(permissionKey) {
  const map = {
    'agent:definitions:manage': 'Agent 管理与审批仅管理员可用，请联系管理员',
    'settings:manage': '系统设置仅管理员可用，请联系管理员',
    'schedules:manage': '调度管理仅管理员可用，请联系管理员'
  }
  return map[permissionKey] || '您没有访问该页面的权限'
}

// 移除全局认证守卫，避免应用启动时强制弹出登录框
// 由业务逻辑（401 → auth-expired 事件）决定何时需要登录

export default router
