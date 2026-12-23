<template>
  <div class="placeholder-container">
    <div class="placeholder-card">
      <div class="placeholder-icon">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="3"/>
          <path d="M12 8v8m-4-4h8"/>
        </svg>
      </div>
      <h2 class="placeholder-title">{{ placeholder }}</h2>
      <p class="placeholder-desc">{{ $t('placeholder.desc') }}</p>
      <router-link to="/" class="back-link">{{ $t('placeholder.backToChat') }}</router-link>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

const route = useRoute()
const { t } = useI18n()
const placeholder = computed(() => route.meta.placeholder || t('placeholder.developing'))
</script>

<style scoped>
.placeholder-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.placeholder-card {
  text-align: center;
  padding: 48px 64px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  border-radius: var(--radius-2xl);
  border: 1px solid rgba(var(--text-400-rgb), 0.15);
  box-shadow: var(--shadow-3);
}

.placeholder-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 20px;
  border-radius: var(--radius-xl);
  background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.1), rgba(236, 72, 153, 0.1));
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-text);
}

.placeholder-icon svg {
  width: 32px;
  height: 32px;
}

.placeholder-title {
  font-size: var(--text-xl);
  font-weight: 700;
  color: var(--text-800);
  margin: 0 0 8px;
}

.placeholder-desc {
  font-size: var(--text-base);
  color: var(--text-secondary);
  margin: 0 0 24px;
}

.back-link {
  display: inline-block;
  padding: 8px 20px;
  border-radius: var(--radius-semilg);
  background: linear-gradient(135deg, var(--accent-600), var(--accent-800));
  color: var(--paper, #FFFFFF);
  text-decoration: none;
  font-size: var(--text-base);
  font-weight: 500;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.back-link:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(var(--accent-rgb), 0.3);
}
</style>
