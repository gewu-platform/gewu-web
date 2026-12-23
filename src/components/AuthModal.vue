<template>
  <a-modal
    v-model:visible="visible"
    :footer="null"
    :closable="true"
    :maskClosable="true"
    :mask="true"
    width="400px"
    centered
    @cancel="handleCancel"
    class="auth-modal"
    wrap-class-name="auth-modal-wrapper"
  >
    <div class="auth-container">
      <!-- Header -->
      <div class="auth-header">
        <div class="logo-wrapper">
          <!-- 品牌标：观察熊猫（与页头一致） -->
          <svg class="auth-logo" viewBox="0 0 256 256" width="48" height="48" aria-hidden="true" fill="none">
            <circle cx="64" cy="64" r="30" fill="var(--nav)"/>
            <circle cx="192" cy="64" r="30" fill="var(--nav)"/>
            <path fill="var(--nav)" fill-rule="evenodd" d="M40 146a88 88 0 1 0 176 0a88 88 0 1 0 -176 0 M56 146a72 72 0 1 0 144 0a72 72 0 1 0 -144 0"/>
            <path fill="var(--accent-600)" d="M120 52 C 108 48, 94 40, 84 24 C 100 30, 114 40, 120 52 Z"/>
            <path fill="var(--accent-600)" d="M136 52 C 148 48, 162 40, 172 24 C 156 30, 142 40, 136 52 Z"/>
            <path fill="var(--nav)" fill-rule="evenodd" d="M78 117a17 17 0 0 1 17-17h6a17 17 0 0 1 17 17v28a17 17 0 0 1-17 17h-6a17 17 0 0 1-17-17z M89.5 130a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0"/>
            <path fill="var(--nav)" fill-rule="evenodd" d="M138 117a17 17 0 0 1 17-17h6a17 17 0 0 1 17 17v28a17 17 0 0 1-17 17h-6a17 17 0 0 1-17-17z M149.5 130a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0"/>
            <ellipse cx="128" cy="177" rx="10" ry="8" fill="var(--nav)"/>
          </svg>
        </div>
        <h2 class="auth-title">{{ currentView === 'login' ? '欢迎回来' : '创建账户' }}</h2>
        <p class="auth-subtitle">
          {{ currentView === 'login'
            ? '请输入您的账号密码以继续'
            : '创建新账户以解锁全部功能' }}
        </p>
      </div>

      <!-- Form -->
      <div class="auth-form">
        <form @submit.prevent="handleSubmit">
          <!-- Username Field -->
          <div class="form-group">
            <label class="form-label">用户名</label>
            <div class="input-wrapper">
              <svg aria-hidden="true" class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              <input
                v-model="formData.username"
                :placeholder="currentView === 'login' ? '用户名或邮箱' : '用户名'"
                class="auth-input"
                @blur="validateField('username')"
                type="text"
              />
            </div>
            <span v-if="errors.username" class="error-msg">{{ errors.username }}</span>
          </div>

          <!-- Email Field (register only) -->
          <div v-if="currentView === 'register'" class="form-group">
            <label class="form-label">邮箱</label>
            <div class="input-wrapper">
              <svg aria-hidden="true" class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              <input
                v-model="formData.email"
                placeholder="邮箱地址"
                class="auth-input"
                @blur="validateField('email')"
                type="email"
              />
            </div>
            <span v-if="errors.email" class="error-msg">{{ errors.email }}</span>
          </div>

          <!-- Password Field -->
          <div class="form-group">
            <label class="form-label">密码</label>
            <div class="input-wrapper">
              <svg aria-hidden="true" class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              <input
                v-model="formData.password"
                placeholder="密码"
                class="auth-input"
                @blur="validateField('password')"
                :type="showPassword ? 'text' : 'password'"
              />
              <button type="button" class="toggle-pw" @click="showPassword = !showPassword">
                <svg aria-hidden="true" v-if="!showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                <svg aria-hidden="true" v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              </button>
            </div>
            <span v-if="errors.password" class="error-msg">{{ errors.password }}</span>
          </div>

          <!-- Confirm Password (register only) -->
          <div v-if="currentView === 'register'" class="form-group">
            <label class="form-label">确认密码</label>
            <div class="input-wrapper">
              <svg aria-hidden="true" class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <input
                v-model="formData.confirmPassword"
                placeholder="再次输入密码"
                class="auth-input"
                @blur="validateField('confirmPassword')"
                :type="showPassword ? 'text' : 'password'"
              />
            </div>
            <span v-if="errors.confirmPassword" class="error-msg">{{ errors.confirmPassword }}</span>
          </div>

          <!-- Options Row (login only) -->
          <div v-if="currentView === 'login'" class="auth-options">
            <label class="remember-checkbox">
              <input type="checkbox" v-model="rememberMe" class="checkbox" />
              <span class="checkmark"></span>
              <span>记住我</span>
            </label>
            <a class="forgot-link" @click="handleForgotPassword">忘记密码？</a>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            :disabled="loading"
            class="auth-button"
          >
            <span v-if="loading" class="spinner"></span>
            {{ currentView === 'login' ? '登录' : '注册' }}
          </button>

          <!-- Switch View -->
          <div class="switch-view">
            <span class="switch-text">
              {{ currentView === 'login' ? '还没有账户？' : '已有账户？' }}
              <a @click="toggleView" class="switch-link">
                {{ currentView === 'login' ? '立即注册' : '立即登录' }}
              </a>
            </span>
          </div>
        </form>
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { message } from 'ant-design-vue'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  initialView: { type: String, default: 'login' }
})

const emit = defineEmits(['update:modelValue', 'login', 'register'])

const authStore = useAuthStore()

const visible = ref(props.modelValue)
const currentView = ref(props.initialView)
const loading = ref(false)
const rememberMe = ref(false)

// U3 记住我：localStorage 持久化凭据便于回填（口令仅便利存储，非安全方案）
const REMEMBER_KEY = 'remember-me-user'
function restoreRemembered() {
  try {
    const raw = localStorage.getItem(REMEMBER_KEY)
    if (!raw) return
    const saved = JSON.parse(raw)
    if (saved && saved.username) {
      formData.username = saved.username
      rememberMe.value = true
      if (typeof saved.secret === 'string') formData.password = saved.secret
    }
  } catch (e) {
    try { localStorage.removeItem(REMEMBER_KEY) } catch (e2) {}
  }
}
function saveRememberMe(username, password) {
  try {
    if (rememberMe.value && username) {
      localStorage.setItem(REMEMBER_KEY, JSON.stringify({ username, secret: password, savedAt: Date.now() }))
    } else {
      localStorage.removeItem(REMEMBER_KEY)
    }
  } catch (e) { /* 存储异常静默 */ }
}
const showPassword = ref(false)

const formData = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const errors = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

watch(() => props.modelValue, (newVal) => {
  visible.value = newVal
  if (!newVal && formData.username) {
    saveRememberMe(formData.username, formData.password)
  }
  if (newVal) {
    currentView.value = props.initialView
    Object.keys(formData).forEach(key => formData[key] = '')
    Object.keys(errors).forEach(key => errors[key] = '')
    restoreRemembered()
  }
})

watch(visible, (newVal) => {
  emit('update:modelValue', newVal)
})

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

const validateField = (field) => {
  switch (field) {
    case 'username':
      if (!formData.username) errors.username = '请输入用户名'
      else if (formData.username.length < 2) errors.username = '用户名至少2个字符'
      else errors.username = ''
      break
    case 'email':
      if (currentView.value === 'register') {
        if (!formData.email) errors.email = '请输入邮箱地址'
        else if (!validateEmail(formData.email)) errors.email = '请输入有效的邮箱地址'
        else errors.email = ''
      }
      break
    case 'password':
      if (!formData.password) errors.password = '请输入密码'
      else if (formData.password.length < 6) errors.password = '密码至少需要6个字符'
      else errors.password = ''
      break
    case 'confirmPassword':
      if (currentView.value === 'register') {
        if (!formData.confirmPassword) errors.confirmPassword = '请确认密码'
        else if (formData.password !== formData.confirmPassword) errors.confirmPassword = '两次输入的密码不一致'
        else errors.confirmPassword = ''
      }
      break
  }
}

const validateForm = () => {
  validateField('username')
  validateField('password')
  if (currentView.value === 'register') {
    validateField('email')
    validateField('confirmPassword')
  }
  return !Object.values(errors).some(e => e)
}

const handleSubmit = async () => {
  if (!validateForm()) return

  loading.value = true
  try {
    if (currentView.value === 'login') {
      const result = await authStore.login({
        username: formData.username,
        password: formData.password
      })
      if (result.success) {
        saveRememberMe(formData.username, formData.password)
        emit('login', formData)
        emit('update:modelValue', false)
      }
    } else {
      const result = await authStore.register({
        username: formData.username,
        email: formData.email,
        password: formData.password
      })
      if (result.success) {
        try { localStorage.removeItem(REMEMBER_KEY) } catch (e) {}
        emit('register', formData)
        emit('update:modelValue', false)
      }
    }
  } catch (error) {
    message.error(currentView.value === 'login' ? '登录失败: ' + error.message : '注册失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const toggleView = () => {
  currentView.value = currentView.value === 'login' ? 'register' : 'login'
  Object.keys(formData).forEach(key => formData[key] = '')
  Object.keys(errors).forEach(key => errors[key] = '')
}

const handleCancel = () => {
  emit('update:modelValue', false)
}

const handleForgotPassword = () => {
  message.info('请联系管理员重置密码')
}
</script>

<style scoped>
.auth-modal :deep(.ant-modal-content) {
  border-radius: var(--radius-xl);
  padding: 0;
  overflow: hidden;
  box-shadow: var(--shadow-7);
}

.auth-modal :deep(.ant-modal-body) {
  padding: 0;
}

.auth-modal :deep(.ant-modal-close) {
  color: var(--text-tertiary);
}

.auth-modal :deep(.ant-modal-close:hover) {
  color: var(--accent-text);
}

.auth-container {
  padding: 36px 32px 32px;
}

/* Header */
.auth-header {
  text-align: center;
  margin-bottom: 28px;
}

.logo-wrapper {
  display: inline-block;
  margin-bottom: 16px;
}

.auth-logo {
  width: 48px;
  height: 48px;
  display: block;
  margin: 0 auto;
}

.auth-title {
  font-size: var(--text-xl);
  font-weight: 700;
  color: var(--text-800);
  margin: 0 0 6px 0;
  letter-spacing: -0.3px;
}

.auth-subtitle {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  margin: 0;
}

/* Form */
.auth-form {
  width: 100%;
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-600);
  margin-bottom: 6px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 14px;
  width: 18px;
  height: 18px;
  color: var(--text-tertiary);
  pointer-events: none;
  z-index: 1;
}

.auth-input {
  width: 100%;
  height: 44px;
  padding: 0 14px 0 44px;
  border: 1.5px solid var(--border-base);
  border-radius: var(--radius-semilg);
  font-size: var(--text-base);
  color: var(--text-800);
  background: var(--bg-secondary);
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  outline: none;
  font-family: inherit;
}

.auth-input:hover {
  border-color: var(--accent-200);
}

.auth-input:focus {
  border-color: var(--accent-text);
  box-shadow: var(--shadow-focus);
}

.auth-input::placeholder {
  color: var(--border-strong, #CBD5E1);
}

.toggle-pw {
  position: absolute;
  right: 12px;
  width: 20px;
  height: 20px;
  border: none;
  background: none;
  cursor: pointer;
  color: var(--text-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: color 0.2s ease;
}

.toggle-pw:hover {
  color: var(--accent-text);
}

.toggle-pw svg {
  width: 18px;
  height: 18px;
}

.error-msg {
  display: block;
  font-size: var(--text-xs);
  color: var(--danger-text);
  margin-top: 4px;
}

/* Options */
.auth-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.remember-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: var(--text-sm);
  color: var(--text-secondary);
  user-select: none;
}

.remember-checkbox .checkbox {
  display: none;
}

.checkmark {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 1px solid var(--border-base);
  display: inline-block;
  position: relative;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
}

.remember-checkbox .checkbox:checked + .checkmark {
  background: var(--accent-600);
  border-color: var(--accent-text);
}

.remember-checkbox .checkbox:checked + .checkmark::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 1px;
  width: 5px;
  height: 10px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.forgot-link {
  font-size: var(--text-sm);
  color: var(--accent-text);
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s ease;
}

.forgot-link:hover {
  color: var(--accent-text);
}

/* Submit Button */
.auth-button {
  width: 100%;
  height: 46px;
  border-radius: var(--radius-md);
  border: none;
  background: var(--accent);
  color: var(--paper, #FFFFFF);
  font-size: var(--text-base);
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  box-shadow: 0 4px 12px rgba(var(--accent-rgb), 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 20px;
  font-family: inherit;
}

.auth-button:hover:not(:disabled) {
  box-shadow: 0 6px 20px rgba(var(--accent-rgb), 0.35);
  transform: translateY(-1px);
}

.auth-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: var(--paper, #FFFFFF);
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Switch View */
.switch-view {
  text-align: center;
}

.switch-text {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
}

.switch-link {
  color: var(--accent-text);
  text-decoration: none;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s ease;
}

.switch-link:hover {
  color: var(--accent-text);
}
</style>
