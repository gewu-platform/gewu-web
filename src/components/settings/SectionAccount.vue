<template>
  <section class="settings-section" id="section-account">
    <div class="section-heading">
      <div class="section-icon tone-accent">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
      </div>
      <div>
        <h2 class="section-title">{{ $t('settings.account.title') }}</h2>
        <p class="section-desc">{{ $t('settings.account.desc') }}</p>
      </div>
    </div>

    <div class="settings-panel">
      <div class="panel-field">
        <div class="field-label-row">
          <label class="field-label">{{ $t('settings.account.username') }}</label>
        </div>
        <a-input
          :value="accountInfo.username"
          :placeholder="$t('settings.account.notLoggedIn')"
          size="large"
          class="field-input"
          disabled
        />
      </div>

      <div class="field-divider" />

      <div class="panel-field">
        <div class="field-label-row">
          <label class="field-label">{{ $t('settings.account.nickname') }}</label>
          <span class="field-badge optional">{{ $t('settings.account.editable') }}</span>
        </div>
        <a-input
          v-model:value="profileForm.nickname"
          :placeholder="$t('settings.account.nicknamePh')"
          size="large"
          class="field-input"
          :disabled="!isLoggedIn"
        />
      </div>

      <div class="field-divider" />

      <div class="panel-field">
        <label class="field-label">{{ $t('settings.account.email') }}</label>
        <a-input
          :value="accountInfo.email"
          :placeholder="$t('settings.account.notSet')"
          size="large"
          class="field-input"
          disabled
        />
      </div>

      <div class="field-divider" />

      <div class="panel-field">
        <label class="field-label">{{ $t('settings.account.password') }}</label>
        <a-space>
          <GButton variant="primary" size="sm" @click="saveProfile" :disabled="!profileChanged || savingProfile">
            {{ $t('settings.account.saveNickname') }}
          </GButton>
          <GButton variant="secondary" size="sm" @click="showPasswordModal">
            {{ $t('settings.account.changePassword') }}
          </GButton>
        </a-space>
      </div>
    </div>

    <a-modal v-model:visible="pwdModalOpen" :title="$t('settings.pwd.title')" :footer="null" :width="400">
      <a-form layout="vertical" class="pwd-form">
        <a-form-item :label="$t('settings.pwd.old')">
          <a-input-password v-model:value="pwdForm.oldPassword" autocomplete="current-password" />
        </a-form-item>
        <a-form-item :label="$t('settings.pwd.new')">
          <a-input-password v-model:value="pwdForm.newPassword" autocomplete="new-password" />
        </a-form-item>
        <a-form-item :label="$t('settings.pwd.confirm')">
          <a-input-password v-model:value="pwdForm.confirmPassword" autocomplete="new-password" />
        </a-form-item>
        <GButton variant="primary" size="lg" block :loading="changingPwd" @click="submitPassword">
          {{ $t('settings.pwd.submit') }}
        </GButton>
      </a-form>
    </a-modal>
  </section>
</template>

<script setup>
// P2-b 拆分：账户设置 + 修改密码（自 SettingsView 迁出）
import { reactive, ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from '@/stores/auth'
import GButton from '@/components/ui/GButton.vue'
import { getProfile, updateProfile, changePassword } from '@/api/user'

const { t } = useI18n()
const router = useRouter()
const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)
const accountInfo = reactive({ username: '', email: '' })
const profileForm = reactive({ nickname: '' })
const savingProfile = ref(false)
const profileChanged = computed(() => profileForm.nickname !== (accountInfo.nickname || ''))

async function loadAccountInfo() {
  if (!authStore.isLoggedIn) return
  try {
    const res = await getProfile()
    const data = res?.data !== undefined ? res.data : res
    if (data) {
      accountInfo.username = data.username || t('settings.account.notSet')
      accountInfo.email = data.email || t('settings.account.notSet')
      accountInfo.nickname = data.nickname || ''
      profileForm.nickname = data.nickname || ''
    }
  } catch (e) {
    // /profile 401 时回退 store
    const u = authStore.currentUser
    if (u) {
      accountInfo.username = u.username || t('settings.account.notSet')
      accountInfo.email = u.email || t('settings.account.notSet')
      accountInfo.nickname = u.nickname || ''
      profileForm.nickname = u.nickname || ''
    }
  }
}

async function saveProfile() {
  savingProfile.value = true
  try {
    await updateProfile({ nickname: profileForm.nickname })
    message.success(t('settings.account.nicknameUpdated'))
    await loadAccountInfo()
  } catch (e) {
    message.error(t('settings.account.updateFailed') + (e.message || t('common.failed')))
  } finally {
    savingProfile.value = false
  }
}

const pwdModalOpen = ref(false)
const changingPwd = ref(false)
const pwdForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })

function showPasswordModal() {
  if (!authStore.isLoggedIn) {
    authStore.showLogin()
    return
  }
  pwdForm.oldPassword = ''
  pwdForm.newPassword = ''
  pwdForm.confirmPassword = ''
  pwdModalOpen.value = true
}

async function submitPassword() {
  if (!pwdForm.oldPassword || !pwdForm.newPassword) {
    message.warning(t('settings.pwd.fillAll'))
    return
  }
  if (pwdForm.newPassword.length < 6) {
    message.warning(t('settings.pwd.tooShort'))
    return
  }
  if (pwdForm.newPassword !== pwdForm.confirmPassword) {
    message.warning(t('settings.pwd.mismatch'))
    return
  }
  changingPwd.value = true
  try {
    await changePassword({ oldPassword: pwdForm.oldPassword, newPassword: pwdForm.newPassword })
    message.success(t('settings.pwd.changed'))
    pwdModalOpen.value = false
    setTimeout(() => {
      authStore.logout()
      router.push('/')
    }, 1200)
  } catch (e) {
    message.error(t('settings.pwd.failed') + (e.message || t('common.failed')))
  } finally {
    changingPwd.value = false
  }
}

onMounted(loadAccountInfo)
</script>
