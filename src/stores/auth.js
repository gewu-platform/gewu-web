import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import { login as loginApi, register as registerApi, getCurrentUser, logout as logoutApi } from '@/api/chat'

export const useAuthStore = defineStore('auth', () => {
  // State
  const isAuthenticated = ref(false)
  const user = ref(null)
  const token = ref(null)
  const refreshToken = ref(null)
  const loading = ref(false)
  const error = ref(null)
  const showModal = ref(false)
  const authMode = ref('login')
  const autoShowLoginAttempted = ref(false)

  // Computed
  const isLoggedIn = computed(() => isAuthenticated.value)
  const currentUser = computed(() => user.value)
  const authToken = computed(() => token.value)
  const hasError = computed(() => !!error.value)
  // P8b 权限管控：管理员（Agent 管理/审批可见性）——后端 /me 与 login 返回 admin 字段
  // V2.22.0 TC2：权限判断统一收敛到 accessCodes（TB3 透出，ADMIN = 全部权限点）；
  // 旧 admin 字段/用户名回退保留，兼容未升级的登录态缓存
  const accessCodes = computed(() => (user.value && Array.isArray(user.value.accessCodes)) ? user.value.accessCodes : [])
  const isAdmin = computed(() =>
    accessCodes.value.length > 0 ||
    !!(user.value && (user.value.admin === true || user.value.username === 'admin'))
  )
  // V3.0.0 R4.6：本租户已开通菜单模块 code 集（/me 透出；空集=未启用模块治理，全放行兼容）
  const tenantModules = computed(() => (user.value && Array.isArray(user.value.tenantModules)) ? user.value.tenantModules : [])

  /** TC2 单点权限判断：后端权限点 key（如 agent:definitions:manage / settings:manage） */
  function hasPermission(code) {
    return accessCodes.value.includes(code)
  }
  /** R4.6：模块开通判断——空集（未启用治理）或包含即通过 */
  function hasModule(code) {
    if (user.value && user.value.admin === true) return true // 平台管理员不受租户模块开通限制
    return tenantModules.value.length === 0 || tenantModules.value.includes(code)
  }


  // Actions
  async function login(credentials) {
    loading.value = true
    error.value = null

    try {
      const response = await loginApi(
        credentials.username || credentials.email,
        credentials.password
      )

      // R<T> 格式: { code: 200, message: "xxx", data: { token, refreshToken, user } }
      if (response.code === 200 && response.data) {
        const { token: newToken, refreshToken: newRefreshToken, user: userInfo } = response.data

        isAuthenticated.value = true
        user.value = userInfo
        token.value = newToken
        refreshToken.value = newRefreshToken

        localStorage.setItem('auth-token', token.value)
        if (refreshToken.value) {
          localStorage.setItem('auth-refresh-token', refreshToken.value)
        }
        localStorage.setItem('user', JSON.stringify(user.value))

        message.success(response.message || '登录成功！')
        return { success: true }
      } else {
        error.value = response.message || '登录失败'
        message.error(error.value)
        return { success: false, error: error.value }
      }
    } catch (err) {
      if (err.isAuthError) return { success: false, error: err.message }
      error.value = err.message || '登录失败'
      message.error('登录失败: ' + error.value)
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  async function register(credentials) {
    loading.value = true
    error.value = null

    try {
      const response = await registerApi(
        credentials.username || credentials.email.split('@')[0],
        credentials.email,
        credentials.password
      )

      if (response.code === 200 && response.data) {
        const { token: newToken, refreshToken: newRefreshToken, user: userInfo } = response.data

        isAuthenticated.value = true
        user.value = userInfo
        token.value = newToken
        refreshToken.value = newRefreshToken

        localStorage.setItem('auth-token', token.value)
        if (refreshToken.value) {
          localStorage.setItem('auth-refresh-token', refreshToken.value)
        }
        localStorage.setItem('user', JSON.stringify(user.value))

        message.success(response.message || '注册成功！')
        return { success: true }
      } else {
        error.value = response.message || '注册失败'
        message.error(error.value)
        return { success: false, error: error.value }
      }
    } catch (err) {
      if (err.isAuthError) return { success: false, error: err.message }
      error.value = err.message || '注册失败'
      message.error('注册失败: ' + error.value)
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    try {
      await logoutApi()
    } catch {
      // 后端登出失败不阻塞前端清理
    }
    clearSession()
    message.success('已退出登录')
  }

  /**
   * 清除登录态（不弹提示，用于 token 过期场景）
   */
  function clearSession() {
    isAuthenticated.value = false
    user.value = null
    token.value = null
    refreshToken.value = null

    localStorage.removeItem('auth-token')
    localStorage.removeItem('auth-refresh-token')
    localStorage.removeItem('user')
  }

  /**
   * R4.6/R4.7：登录态挂载后从 /api/auth/me 刷新用户快照——
   * localStorage 缓存的 accessCodes/tenantModules 是登录时刻的快照，
   * 后端权限点/模块开通变更后需刷新（否则导航停留在旧权限）。静默失败不阻断。
   */
  async function refreshProfile() {
    if (!token.value) return
    try {
      const res = await getCurrentUser()
      const data = res && res.data ? res.data : null
      if (data && data.username) {
        user.value = data
        localStorage.setItem('user', JSON.stringify(data))
      }
    } catch (e) {
      // 401 由 auth-expired 事件统一处理；此处静默
    }
  }

  function checkAuthStatus() {
    const storedToken = localStorage.getItem('auth-token')
    const storedUser = localStorage.getItem('user')
    const storedRefreshToken = localStorage.getItem('auth-refresh-token')

    if (storedToken && storedUser) {
      token.value = storedToken
      refreshToken.value = storedRefreshToken
      user.value = JSON.parse(storedUser)
      isAuthenticated.value = true
    }
  }

  function showLogin() {
    if (!showModal.value) {
      authMode.value = 'login'
      showModal.value = true
    }
  }

  function showRegister() {
    if (!showModal.value) {
      authMode.value = 'register'
      showModal.value = true
    }
  }

  function hideModal() {
    showModal.value = false
    autoShowLoginAttempted.value = false
  }

  function clearError() {
    error.value = null
  }

  function smartShowLogin() {
    if (!autoShowLoginAttempted.value && !isAuthenticated.value) {
      autoShowLoginAttempted.value = true
      showLogin()
    }
  }

  function resetAutoShowFlag() {
    autoShowLoginAttempted.value = false
  }

  checkAuthStatus()

  return {
    // State
    isAuthenticated,
    user,
    token,
    refreshToken,
    loading,
    error,
    showModal,
    authMode,
    autoShowLoginAttempted,

    // Computed
    isLoggedIn,
    currentUser,
    authToken,
    hasError,
    isAdmin,
    accessCodes,
    hasModule,
    tenantModules,
    hasPermission,

    // Actions
    login,
    register,
    logout,
    clearSession,
    checkAuthStatus,
    refreshProfile,
    showLogin,
    showRegister,
    hideModal,
    clearError,
    smartShowLogin,
    resetAutoShowFlag
  }
})
