<template>
  <div class="settings-view">
    <div class="settings-shell">
      <!-- 左侧导航 -->
      <aside class="settings-nav">
        <div class="nav-header">
          <div class="nav-avatar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </div>
          <div class="nav-title-group">
            <span class="nav-title">{{ $t('settings.nav.title') }}</span>
            <span class="nav-subtitle">{{ $t('settings.nav.sub') }}</span>
          </div>
        </div>

        <nav class="nav-list">
          <button
            v-for="cat in categories"
            :key="cat.id"
            class="nav-item"
            :class="{ active: activeCategory === cat.id }"
            @click="scrollToSection(cat.id)"
>
            <div class="nav-item-icon" :style="`background: ${cat.color}15; color: ${cat.color}`">
              <svg v-if="cat.id === 'section-account'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <svg v-if="cat.id === 'section-model'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="4" y="4" width="16" height="16" rx="2"/>
                <rect x="9" y="9" width="6" height="6"/>
                <line x1="9" y1="1" x2="9" y2="4"/>
                <line x1="15" y1="1" x2="15" y2="4"/>
                <line x1="9" y1="20" x2="9" y2="23"/>
                <line x1="15" y1="20" x2="15" y2="23"/>
                <line x1="20" y1="9" x2="23" y2="9"/>
                <line x1="20" y1="14" x2="23" y2="14"/>
                <line x1="1" y1="9" x2="4" y2="9"/>
                <line x1="1" y1="14" x2="4" y2="14"/>
              </svg>
              <svg v-if="cat.id === 'section-skill'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
              <svg v-if="cat.id === 'section-plugin'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <path d="M9 3v18M15 3v18"/>
              </svg>
              <svg v-if="cat.id === 'section-data'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <ellipse cx="12" cy="5" rx="9" ry="3"/>
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
              </svg>
              <svg v-if="cat.id === 'section-chat'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <svg v-if="cat.id === 'section-memory'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.93 4.93l2.83 2.83"/><path d="M16.24 16.24l2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M4.93 19.07l2.83-2.83"/><path d="M16.24 7.76l2.83-2.83"/><circle cx="12" cy="12" r="4"/>
              </svg>
              <!-- 走查修复⑥：审计导航项此前无图标分支（C2.3 遗漏），补 clipboard-list -->
              <svg v-if="cat.id === 'section-audit'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                <rect x="8" y="2" width="8" height="4" rx="1"/>
                <path d="M9 12h6"/><path d="M9 16h6"/>
              </svg>
            </div>
            <span class="nav-item-label">{{ cat.label }}</span>
            <svg class="nav-item-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
              <polyline points="6 4 10 8 6 12"/>
            </svg>
          </button>
        </nav>
      </aside>

      <!-- 右侧内容区 -->
      <div class="settings-content">
        <div class="settings-scroll" ref="contentRef">
          <div class="settings-content-inner">

            <!-- 账户设置 -->
            <section v-if="activeCategory === 'section-account'" class="settings-section" id="section-account">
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
                    <GButton
      variant="primary" size="sm"
       @click="saveProfile" :disabled="!profileChanged || savingProfile"
>
                      {{ $t('settings.account.saveNickname') }}
                    </GButton>
                    <GButton
      variant="secondary" size="sm"
       @click="showPasswordModal"
>{{ $t('settings.account.changePassword') }}</GButton>
                  </a-space>
                </div>
              </div>
            </section>

            <!-- 模型设置 -->
            <section v-if="activeCategory === 'section-model'" class="settings-section" id="section-model">
              <div class="section-heading">
                <div class="section-icon tone-accent">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="4" y="4" width="16" height="16" rx="2"/>
                    <rect x="9" y="9" width="6" height="6"/>
                    <line x1="9" y1="1" x2="9" y2="4"/>
                    <line x1="15" y1="1" x2="15" y2="4"/>
                    <line x1="9" y1="20" x2="9" y2="23"/>
                    <line x1="15" y1="20" x2="15" y2="23"/>
                    <line x1="20" y1="9" x2="23" y2="9"/>
                    <line x1="20" y1="14" x2="23" y2="14"/>
                    <line x1="1" y1="9" x2="4" y2="9"/>
                    <line x1="1" y1="14" x2="4" y2="14"/>
                  </svg>
                </div>
                <div>
                  <h2 class="section-title">{{ $t('settings.modelSection.title') }}</h2>
                  <p class="section-desc">{{ $t('settings.modelSection.desc') }}</p>
                </div>
              </div>

              <div class="model-grid">
                <button
                  v-for="m in models"
                  :key="m.id"
                  class="model-card"
                  :class="{ active: m.id === activeModel, switching: switching && m.id !== activeModel }"
                  @click="switchTo(m.id)"
>
                  <div class="model-card-head">
                    <span class="model-card-id">{{ m.id }}</span>
                    <span v-if="m.id === activeModel" class="model-card-badge">{{ $t('settings.modelSection.current') }}</span>
                  </div>
                  <div class="model-card-meta">
                    <span class="provider-chip">{{ m.provider }}</span>
                    <span class="model-card-name">{{ m.modelName }}</span>
                  </div>
                  <p class="model-card-desc">{{ m.description }}</p>
                </button>
              </div>
            </section>

            <!-- 数据管理 -->            <!-- 模型服务 (T3) -->
            <section v-if="activeCategory === 'section-model'" class="settings-section" id="section-providers">
              <div class="section-heading">
                <div class="section-icon tone-accent">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                    <path d="M2 17l10 5 10-5"/>
                    <path d="M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <div>
                  <h2 class="section-title">{{ $t('settings.provider.title') }}</h2>
                  <p class="section-desc">{{ $t('settings.provider.desc') }}</p>
                </div>
              </div>

              <div class="provider-toolbar">
                <GButton
      variant="primary" size="sm"
       @click="openProviderForm()"
>{{ $t('settings.provider.newBtn') }}</GButton>
              </div>

              <a-spin :spinning="providersLoading">
                <div v-if="providers.length === 0" class="provider-empty">{{ $t('settings.provider.empty') }}</div>
                <div v-else class="provider-list">
                  <div v-for="p in providers" :key="p.id" class="provider-card">
                    <div class="provider-card-head">
                      <span class="provider-card-name">{{ p.name }}</span>
                      <span class="provider-chip" :class="p.providerType">{{ p.providerType === 'chat' ? $t('settings.provider.chat') : (p.providerType === 'rerank' ? $t('settings.provider.rerank') : $t('settings.provider.embedding')) }}</span>
                      <span v-if="p.isActive" class="model-card-badge">{{ $t('settings.provider.current') }}</span>
                    </div>
                    <div class="provider-card-meta">
                      <span class="provider-chip">{{ p.vendor }}</span>
                      <span class="model-card-name">{{ p.modelName }}</span>
                      <span v-if="p.providerType === 'embedding' && p.dimension" class="dim-chip">{{ p.dimension }}d</span>
                      <span class="key-chip">{{ p.hasApiKey ? p.apiKeyMasked : $t('settings.provider.notConfigured') }}</span>
                    </div>
                    <p v-if="p.description" class="model-card-desc">{{ p.description }}</p>
                    <div class="provider-card-actions">
                      <GButton
      variant="secondary" size="sm"
       :disabled="p.providerType === 'rerank' || testingId === p.id" :title="p.providerType === 'rerank' ? $t('settings.provider.testNotSupported') : ''" @click="testProviderConn(p)"
>{{ testingId === p.id ? $t('settings.provider.testing') : $t('settings.provider.testConn') }}</GButton>
                      <GButton
      variant="secondary" size="sm"
      v-if="!p.isActive" :disabled="actingId === p.id" @click="activateProviderRow(p)"
>{{ $t('settings.provider.activate') }}</GButton>
                      <GButton
      variant="secondary" size="sm"
       @click="openProviderForm(p)"
>{{ $t('settings.provider.edit') }}</GButton>
                      <GButton
      variant="danger" size="sm"
       @click="removeProvider(p)"
>{{ $t('settings.provider.delete') }}</GButton>
                    </div>
                  </div>
                </div>
              </a-spin>

              <a-modal
                v-model:visible="providerFormOpen"
                :title="providerForm.id ? $t('settings.provider.formEdit') : $t('settings.provider.formNew')"
                :confirm-loading="providerSaving"
                @ok="saveProviderForm"
>
                <a-form layout="vertical" style="margin-top: 12px">
                  <a-form-item :label="$t('settings.provider.name')" required>
                    <a-input v-model:value="providerForm.name" :disabled="!!providerForm.id" placeholder="my-chat-model" />
                  </a-form-item>
                  <a-form-item :label="$t('settings.provider.type')" required>
                    <a-radio-group v-model:value="providerForm.providerType" :disabled="!!providerForm.id">
                      <a-radio value="chat">{{ $t('settings.provider.chat') }}</a-radio>
                      <a-radio value="embedding">{{ $t('settings.provider.embedding') }}</a-radio>
                      <a-radio value="rerank">{{ $t('settings.provider.rerank') }}</a-radio>
                    </a-radio-group>
                  </a-form-item>
                  <a-form-item :label="'API Base URL'" required>
                    <a-input v-model:value="providerForm.baseUrl" placeholder="https://ark.cn-beijing.volces.com/api/v3" />
                  </a-form-item>
                  <a-form-item :label="$t('settings.provider.provider')" >
                    <a-select
                      v-model:value="providerForm.vendor"
                      :options="vendorOptions"
                      show-search
                      option-filter-prop="label"
                      @change="onVendorChange"
                    />
                  </a-form-item>
                  <a-form-item :label="$t('settings.provider.apiKey')" :extra="providerForm.id ? $t('settings.provider.extraKeep') : $t('settings.provider.extraNew')">
                    <a-input-password v-model:value="providerForm.apiSpecialKey" autocomplete="new-password" />
                  </a-form-item>
                  <a-form-item :label="$t('settings.provider.modelName')" required>
                    <a-input v-model:value="providerForm.modelName" placeholder="ep-xxxx / doubao-xxx" />
                  </a-form-item>
                  <template v-if="providerForm.providerType === 'embedding'">
                    <a-form-item :label="$t('settings.provider.dim')" >
                      <a-input-number v-model:value="providerForm.dimension" :min="64" :max="8192" style="width: 100%" />
                    </a-form-item>
                    <a-form-item :label="$t('settings.provider.embeddingMode')" >
                      <a-radio-group v-model:value="providerForm.mode">
                        <a-radio value="multimodal">multimodal</a-radio>
                        <a-radio value="text">text</a-radio>
                      </a-radio-group>
                    </a-form-item>
                  </template>
                  <template v-else-if="providerForm.providerType === 'chat'">
                    <a-form-item :label="$t('settings.provider.temp')" >
                      <a-slider v-model:value="providerForm.temperatureNum" :min="0" :max="2" :step="0.1" />
                    </a-form-item>
                    <a-form-item :label="$t('settings.provider.maxTokens')" >
                      <a-input-number v-model:value="providerForm.maxTokens" :min="16" :max="32768" style="width: 100%" />
                    </a-form-item>
                  </template>
                  <a-form-item :label="$t('settings.provider.desc')" >
                    <a-input v-model:value="providerForm.description" />
                  </a-form-item>
                  <a-checkbox v-model:checked="providerForm.isActive">{{ $t('settings.provider.saveActivate') }}</a-checkbox>
                </a-form>
              </a-modal>
            </section>

            <!-- 对话设置 (T3 上下文压缩，v1.0.1 自对话侧栏迁入) -->
            <section v-if="activeCategory === 'section-chat'" class="settings-section" id="section-chat">
              <div class="section-heading">
                <div class="section-icon tone-accent">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                    <line x1="12" y1="22.08" x2="12" y2="12"/>
                  </svg>
                </div>
                <div>
                  <h2 class="section-title">{{ $t('settings.chatSettings.title') }}</h2>
                  <p class="section-desc">{{ $t('settings.chatSettings.desc') }}</p>
                </div>
              </div>

              <div class="settings-panel">
                <label class="compact-opt-row">
                  <input type="checkbox" v-model="compactConf.autoCompact" @change="saveCompactConf" />
                  <div class="compact-opt-text">
                    <span class="compact-opt-label">{{ $t('settings.chatSettings.autoCompact') }}</span>
                    <span class="compact-opt-desc">{{ $t('settings.chatSettings.autoCompactDesc') }}</span>
                  </div>
                </label>
                <div class="compact-opt-row">
                  <div class="compact-opt-text">
                    <span class="compact-opt-label">{{ $t('settings.chatSettings.threshold') }}</span>
                    <span class="compact-opt-desc">{{ $t('settings.chatSettings.thresholdDesc') }}</span>
                  </div>
                  <input class="compact-opt-input" type="number" v-model.number="compactConf.compactThreshold" min="1000" max="200000" @change="saveCompactConf" />
                </div>
                <div class="compact-opt-row">
                  <div class="compact-opt-text">
                    <span class="compact-opt-label">{{ $t('settings.chatSettings.keepRecent') }}</span>
                    <span class="compact-opt-desc">{{ $t('settings.chatSettings.keepRecentDesc') }}</span>
                  </div>
                  <input class="compact-opt-input" type="number" v-model.number="compactConf.compactKeepRecent" min="2" max="200" @change="saveCompactConf" />
                </div>
                <div class="compact-manual">
                  <button class="compact-manual-btn" :disabled="compacting || !chatStore.sessionId" @click="manualCompact">
                    {{ compacting ? $t('settings.chatSettings.compacting') : $t('settings.chatSettings.compactNow') }}
                  </button>
                  <span class="compact-manual-hint">{{ chatStore.sessionId ? $t('settings.chatSettings.currentSession', { id: currentSessionLabel }) : $t('settings.chatSettings.noActiveSession') }}</span>
                  <div v-if="compactResult" class="compact-manual-result">{{ compactResult }}</div>
                </div>
              </div>
            </section>

            <section v-if="activeCategory === 'section-data'" class="settings-section" id="section-data">
              <div class="section-heading">
                <div class="section-icon tone-accent">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <ellipse cx="12" cy="5" rx="9" ry="3"/>
                    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
                  </svg>
                </div>
                <div>
                  <h2 class="section-title">{{ $t('settings.data.title') }}</h2>
                  <p class="section-desc">{{ $t('settings.data.desc') }}</p>
                </div>
              </div>

              <div class="settings-panel">
                <div class="data-grid">
                  <button class="data-card" @click="clearCurrentSession">
                    <div class="data-card-icon" style="background: rgba(var(--accent-rgb), 0.1); color: var(--accent-text)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </div>
                    <div class="data-card-text">
                      <span class="data-card-label">{{ $t('settings.data.clearCurrent') }}</span>
                      <span class="data-card-desc">{{ $t('settings.data.clearCurrentDesc') }}</span>
                    </div>
                  </button>
                  <button class="data-card danger-card" @click="clearAllSessions">
                    <div class="data-card-icon" style="background: rgba(var(--danger-rgb), 0.1); color: var(--danger-text)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
                      </svg>
                    </div>
                    <div class="data-card-text">
                      <span class="data-card-label">{{ $t('settings.data.deleteAll') }}</span>
                      <span class="data-card-desc">{{ $t('settings.data.deleteAllDesc') }}</span>
                    </div>
                  </button>
                </div>
              </div>
            </section>

          <!-- 插件仓库（V2.0.0 R3） -->
          <section v-if="activeCategory === 'section-plugin'" class="settings-section" id="section-plugin">
            <div class="section-heading">
              <div class="section-icon tone-accent">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <path d="M9 3v18M15 3v18"/>
                </svg>
              </div>
              <div>
                <h2 class="section-title">{{ $t('settings.plugin.title') }}</h2>
                <p class="section-desc">{{ $t('settings.plugin.desc') }}</p>
              </div>
            </div>

            <div class="plugin-panel">
              <div class="plugin-toolbar">
                <GButton
      variant="secondary" size="lg"
       @click="loadPlugins"
>{{ $t('settings.plugin.refresh') }}</GButton>
                <span class="plugin-hint">{{ $t('settings.plugin.hint') }}</span>
              </div>

              <div class="plugin-add-card">
                <div class="plugin-field f-code">
                  <label>{{ $t('settings.plugin.colCode') }}</label>
                  <a-input v-model:value="newPlugin.code" :placeholder="$t('settings.plugin.codePh')" />
                </div>
                <div class="plugin-field f-name">
                  <label>{{ $t('settings.plugin.colName') }}</label>
                  <a-input v-model:value="newPlugin.name" :placeholder="$t('settings.plugin.namePh')" />
                </div>
                <div class="plugin-field f-endpoint">
                  <label>{{ $t('settings.plugin.colEndpoint') }}</label>
                  <a-input v-model:value="newPlugin.endpoint" :placeholder="$t('settings.plugin.endpointPh')" />
                </div>
                <div class="plugin-field f-allow">
                  <label>{{ $t('settings.plugin.colAllow') }}</label>
                  <a-input v-model:value="newPlugin.toolAllow" :placeholder="$t('settings.plugin.allowPh')" />
                </div>
                <div class="plugin-field action">
                  <GButton
      variant="primary" size="sm"
       @click="addPluginRow"
>{{ $t('settings.plugin.add') }}</GButton>
                </div>
              </div>

              <table v-if="plugins.length" class="plugin-table">
                <thead>
                  <tr>
                    <th>{{ $t('settings.plugin.colCode') }}</th>
                    <th>{{ $t('settings.plugin.colName') }}</th>
                    <th>{{ $t('settings.plugin.colDesc') }}</th>
                    <th>{{ $t('settings.plugin.colEndpoint') }}</th>
                    <th>{{ $t('settings.plugin.colAllow') }}</th>
                    <th>{{ $t('settings.plugin.colStatus') }}</th>
                    <th>{{ $t('settings.plugin.colAction') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in plugins" :key="p.id">
                    <td class="td-code">{{ p.code }}</td>
                    <td>{{ p.name }}</td>
                    <td class="td-desc">{{ p.description || '—' }}</td>
                    <td class="td-endpoint">

                      <span v-if="p.builtin" class="ep-placeholder" :title="$t('settings.plugin.placeholderTip')">{{ $t('settings.plugin.placeholder') }}</span>

                      {{ p.endpoint }}

                    </td>

                    <td class="td-endpoint">{{ p.endpoint }}</td>
                    <td class="td-allow">{{ p.toolAllow || $t('settings.plugin.allowAll') }}</td>
                    <td>
                      <span class="plugin-status" :class="p.installed ? (p.health && p.health.status === 'connected' ? 'on' : 'warn') : 'off'">
                        {{ p.installed ? (p.health && p.health.status === 'connected' ? $t('settings.plugin.bridged') : $t('settings.plugin.unreachable')) : $t('settings.plugin.notInstalled') }}
                      </span>
                    </td>
                    <td class="td-actions">
                      <GButton
      variant="primary" size="sm"
      v-if="!p.installed" @click="installPluginRow(p)"
>{{ $t('settings.plugin.install') }}</GButton>
                      <GButton
      variant="secondary" size="sm"
      v-else @click="uninstallPluginRow(p)"
>{{ $t('settings.plugin.uninstall') }}</GButton>
                      <GButton
      variant="secondary" size="sm"
      v-if="p.installed && (!p.health || p.health.status !== 'connected')" @click="reconnectPluginRow(p)"
>{{ $t('settings.plugin.reconnect') }}</GButton>
                      <GButton
      variant="danger" size="sm"
      v-if="!p.builtin" @click="deletePluginRow(p)"
>{{ $t('settings.plugin.delete') }}</GButton>
                    </td>
                  </tr>
                </tbody>
              </table>
              <p v-else class="plugin-empty">{{ $t('settings.plugin.empty') }}</p>
            </div>
          </section>

          <!-- 公共 Skill（V2.0.0 R2 / v2.0.1 T2.3 目录可配置） -->
          <section v-if="activeCategory === 'section-skill'" class="settings-section" id="section-skill">
            <div class="section-heading">
              <div class="section-icon tone-accent">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                </svg>
              </div>
              <div>
                <h2 class="section-title">{{ $t('settings.skill.title') }}</h2>
                <p class="section-desc">{{ $t('settings.skill.desc') }}</p>
              </div>
            </div>

            <div class="skill-panel">
              <div class="skill-dir-row">
                <label class="skill-dir-label">{{ $t('settings.skill.dir') }}</label>
                <a-input v-model:value="skillDirInput" :placeholder="$t('settings.skill.dirPh')" style="flex: 1" />
                <GButton
      variant="secondary" size="lg"
       @click="applySkillDir"
>{{ $t('settings.skill.apply') }}</GButton>
                <GButton
      variant="secondary" size="lg"
       @click="loadSkillDir"
>{{ $t('settings.skill.refresh') }}</GButton>
              </div>
              <div class="skill-meta">
                <span>{{ $t('settings.skill.current', { dir: skillDirInfo.dir || '—' }) }}</span>
                <span class="skill-readable" :class="skillDirInfo.readable ? 'on' : 'off'">
                  {{ skillDirInfo.readable ? $t('settings.skill.readable') : $t('settings.skill.notReadable') }}
                </span>
                <span>{{ $t('settings.skill.count', { n: skillDirInfo.count !== undefined ? skillDirInfo.count : '—' }) }}</span>
              </div>
              <div v-if="skillsList.length" class="skill-list">
                <div v-for="s in skillsList" :key="s.id" class="skill-item" @click="toggleSkillDetail(s.id)">
                  <span class="skill-item-id">{{ s.id }}</span>
                  <span class="skill-item-name">{{ s.name || s.id }}</span>
                  <span class="skill-item-desc" :title="s.description">{{ s.description || '—' }}</span>
                  <span class="skill-item-expand-hint">{{ expandedSkillId === s.id ? '▲ 收起' : '▼ 展开指令段' }}</span>
                  <pre v-if="expandedSkillId === s.id && s.instructions" class="skill-item-exp">{{ s.instructions }}</pre>
                </div>
              </div>
              <p v-else-if="skillDirInfo.readable" class="skill-empty">该目录下未扫描到 SKILL.md</p>
              <p class="skill-hint">{{ $t('settings.skill.hint') }}</p>
            </div>
          </section>

          <!-- 长期记忆（V2.11.0 R4 T4.4）：本人记忆条目列表 + 手动新增 + 删除 -->
          <section v-if="activeCategory === 'section-memory'" class="settings-section" id="section-memory">
            <div class="section-heading">
              <div class="section-icon tone-accent">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.93 4.93l2.83 2.83"/><path d="M16.24 16.24l2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M4.93 19.07l2.83-2.83"/><path d="M16.24 7.76l2.83-2.83"/><circle cx="12" cy="12" r="4"/>
                </svg>
              </div>
              <div>
                <h2 class="section-title">{{ $t('settings.memory.title') }}</h2>
                <p class="section-desc">{{ $t('settings.memory.desc') }}</p>
              </div>
            </div>

            <div class="memory-panel">
              <div class="memory-toolbar">
                <GButton
      variant="secondary" size="lg"
       @click="loadMemoryEntries"
>{{ $t('settings.memory.refresh') }}</GButton>
                <span class="memory-hint">{{ $t('settings.memory.hint') }}</span>
              </div>

              <!-- 手动新增：内容 + 类别单选（fact/preference/decision，后端缺省 fact） -->
              <div class="memory-add-card">
                <div class="memory-add-content">
                  <label>{{ $t('settings.memory.colContent') }}</label>
                  <a-textarea
                    v-model:value="newMemory.content"
                    :placeholder="$t('settings.memory.contentPh')"
                    :rows="2"
                    :maxlength="2000"
                  />
                </div>
                <div class="memory-add-side">
                  <div class="memory-category">
                    <label>{{ $t('settings.memory.category') }}</label>
                    <a-radio-group v-model:value="newMemory.category">
                      <a-radio value="fact">{{ $t('settings.memory.catFact') }}</a-radio>
                      <a-radio value="preference">{{ $t('settings.memory.catPreference') }}</a-radio>
                      <a-radio value="decision">{{ $t('settings.memory.catDecision') }}</a-radio>
                    </a-radio-group>
                  </div>
                  <GButton
      variant="secondary" size="lg" class="memory-add-btn"
      :disabled="memoryAdding" @click="addMemoryEntryRow"
>
                    {{ memoryAdding ? $t('settings.memory.adding') : $t('settings.memory.add') }}
                  </GButton>
                </div>
              </div>

              <!-- 条目列表（content/category/source/createTime；字段缺省即隐藏不造假） -->
              <table v-if="memoryEntries.length" class="plugin-table memory-table">
                <thead>
                  <tr>
                    <th>{{ $t('settings.memory.colContent') }}</th>
                    <th>{{ $t('settings.memory.colCategory') }}</th>
                    <th>{{ $t('settings.memory.colSource') }}</th>
                    <th>{{ $t('settings.memory.colTime') }}</th>
                    <th>{{ $t('settings.memory.colAction') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="m in memoryEntries" :key="m.id">
                    <td class="memory-td-content" :title="m.content">{{ m.content }}</td>
                    <td>
                      <span class="memory-cat" :class="`cat-${m.category}`">
                        {{ $t(`settings.memory.cat_${m.category || 'unknown'}`) }}
                      </span>
                    </td>
                    <td>{{ m.source ? $t(`settings.memory.source_${m.source}`) : '—' }}</td>
                    <td class="memory-td-time">{{ formatMemoryTime(m.createTime) }}</td>
                    <td class="td-actions">
                      <GButton
      variant="danger" size="sm"
       @click="removeMemoryEntry(m)"
>{{ $t('settings.memory.delete') }}</GButton>
                    </td>
                  </tr>
                </tbody>
              </table>
              <p v-else class="plugin-empty">{{ memoryLoading ? $t('settings.memory.loading') : $t('settings.memory.empty') }}</p>
            </div>
          </section>

            <section v-if="activeCategory === 'section-audit'" class="settings-section" id="section-audit">
              <div class="section-heading">
                <div class="section-icon tone-accent">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
                  </svg>
                </div>
                <div>
                  <h2 class="section-title">{{ $t('settings.audit.title') }}</h2>
                  <p class="section-desc">{{ $t('settings.audit.desc') }}</p>
                </div>
              </div>

              <div class="memory-panel">
                <div class="memory-toolbar audit-toolbar">
                  <a-input v-model:value="auditFilter.actor" :placeholder="$t('settings.audit.actorPh')" style="width: 220px" allow-clear />
                  <a-input v-model:value="auditFilter.action" :placeholder="$t('settings.audit.actionPh')" style="width: 220px" allow-clear />
                  <a-input v-model:value="auditFilter.targetType" :placeholder="$t('settings.audit.targetPh')" style="width: 220px" allow-clear />
                  <GButton variant="primary" size="md" @click="loadAuditLogs">{{ $t('settings.audit.refresh') }}</GButton>
                </div>

                <table v-if="auditLogs.length" class="memory-table">
                  <thead>
                    <tr>
                      <th>{{ $t('settings.audit.colTime') }}</th>
                      <th>{{ $t('settings.audit.colActor') }}</th>
                      <th>{{ $t('settings.audit.colAction') }}</th>
                      <th>{{ $t('settings.audit.colTarget') }}</th>
                      <th>{{ $t('settings.audit.colDetail') }}</th>
                      <th>{{ $t('settings.audit.colStatus') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in auditLogs" :key="row.id">
                      <td class="memory-td-time">{{ formatAuditTime(row.createTime) }}</td>
                      <td>{{ row.actor }}</td>
                      <td><span class="memory-cat cat-fact">{{ row.action }}</span></td>
                      <td>{{ row.targetType }}{{ row.targetId ? ':' + row.targetId : '' }}</td>
                      <td class="audit-detail-cell" :title="row.detail">{{ row.detail || '—' }}</td>
                      <td>
                        <span class="memory-cat" :class="row.success === 1 ? 'cat-fact' : 'cat-preference'">
                          {{ row.success === 1 ? $t('settings.audit.ok') : $t('settings.audit.fail') }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p v-else class="plugin-empty">{{ auditLoading ? $t('settings.memory.loading') : $t('settings.audit.empty') }}</p>
              </div>
            </section>


        <!-- 固定底部操作栏 -->
          </div>
        </div>
        <div class="action-bar-fixed">
          <GButton
      variant="secondary" size="lg"
       @click="resetSettings"
>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="1 4 1 10 7 10"/>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
            </svg>
            {{ $t('settings.restore.btn') }}
          </GButton>
        </div>
      </div>
    </div>

    <!-- 修改密码弹窗 -->
    <a-modal
      v-model:visible="pwdModalOpen"
      :title="$t('settings.pwd.modalTitle')"
      :confirm-loading="changingPwd"
      :ok-text="$t('settings.pwd.okConfirm')"
      :cancel-text="$t('common.cancel')"
      @ok="submitPassword"
>
      <div class="pwd-form">
        <a-form layout="vertical">
          <a-form-item :label="$t('settings.pwd.oldPwd')" required>
            <a-input-password v-model:value="pwdForm.oldPassword" :placeholder="$t('settings.pwd.oldPwdPh')" />
          </a-form-item>
          <a-form-item :label="$t('settings.pwd.newPwd')" required>
            <a-input-password v-model:value="pwdForm.newPassword" :placeholder="$t('settings.pwd.newPwdPh')" />
          </a-form-item>
          <a-form-item :label="$t('settings.pwd.confirmPwd')" required>
            <a-input-password v-model:value="pwdForm.confirmPassword" :placeholder="$t('settings.pwd.confirmPwdPh')" />
          </a-form-item>
        </a-form>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { MODULE_COLORS } from '@/design/palette'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { useAuthStore } from '@/stores/auth'
import GButton from '@/components/ui/GButton.vue'
import { useChatStore } from '@/stores/chat'
import { getModelList, switchModel as apiSwitchModel, getCompactSettings, saveCompactSettings, compactSession as apiCompactSession } from '@/api/chat'
import { listProviders, createProvider, updateProvider, deleteProvider, activateProvider, testProvider as apiTestProvider } from '@/api/settings'
import { getProfile, updateProfile, changePassword } from '@/api/user'
import { listPlugins, createPlugin, installPlugin, uninstallPlugin, deletePlugin, reconnectPlugin } from '@/api/settings'
import { listSkills, rescanSkills, getSkillsDir, setSkillsDir } from '@/api/settings'
// V2.11.0 R4 T4.4 前端：长期记忆管理
import { listMemoryEntries, createMemoryEntry, deleteMemoryEntry } from '@/api/memory'
import { listAuditLogs } from '@/api/settings'
const { t } = useI18n()

const router = useRouter()
const authStore = useAuthStore()
const chatStore = useChatStore()

// chat store 的 setModel 是本地状态同步（真正切换走 apiSwitchModel）
void router

const contentRef = ref(null)
const activeCategory = ref('section-account')

const categories = computed(() => [
  { id: 'section-account', label: t('settings.tabs.account'), color: MODULE_COLORS.settingAccount },
  { id: 'section-model', label: t('settings.tabs.model'), color: MODULE_COLORS.settingModel },
  { id: 'section-chat', label: t('settings.tabs.chat'), color: MODULE_COLORS.settingChat },
  { id: 'section-data', label: t('settings.tabs.data'), color: MODULE_COLORS.settingData },
  { id: 'section-plugin', label: t('settings.tabs.plugin'), color: MODULE_COLORS.settingPlugin },
  { id: 'section-skill', label: t('settings.tabs.skill'), color: MODULE_COLORS.settingSkill },
  { id: 'section-memory', label: t('settings.tabs.memory'), color: MODULE_COLORS.settingMemory },
  { id: 'section-audit', label: t('settings.tabs.audit'), color: MODULE_COLORS.settingAudit }
])


// ==================== 对话设置（T3 上下文压缩，自对话侧栏迁入） ====================
const compactConf = reactive({ autoCompact: true, compactThreshold: 8000, compactKeepRecent: 20 })
const compacting = ref(false)
const compactResult = ref('')
// 走查修复④：会话名显示 remark/title（原实现硬切 sessionId 前 8 位）
const currentSessionLabel = computed(() => {
  const sid = chatStore.sessionId
  const s = chatStore.sessions.find(x => (x.sessionId || x.id) === sid)
  return s?.remark || s?.title || (sid ? sid.slice(0, 8) : '')
})

async function loadCompactConf() {
  try {
    const r = await getCompactSettings()
    let d = r && (r.data !== undefined ? r.data : r)
    if (d && d.data !== undefined) d = d.data
    if (d) {
      compactConf.autoCompact = !!d.autoCompact
      compactConf.compactThreshold = d.compactThreshold ?? 8000
      compactConf.compactKeepRecent = d.compactKeepRecent ?? 20
    }
  } catch (e) {
    console.warn('[Settings] 压缩配置加载失败（用默认）', e)
  }
}

async function saveCompactConf() {
  try {
    await saveCompactSettings({
      autoCompact: compactConf.autoCompact,
      compactThreshold: Number(compactConf.compactThreshold),
      compactKeepRecent: Number(compactConf.compactKeepRecent)
    })
    message.success(t('settings.chatSettings.saved'))
  } catch (e) {
    message.error(e.response?.data?.message || e.message || t('settings.chatSettings.saveFailed'))
  }
}

async function manualCompact() {
  if (!chatStore.sessionId) {
    message.warning(t('settings.chatSettings.noSession'))
    return
  }
  compacting.value = true
  compactResult.value = ''
  try {
    const r = await apiCompactSession(chatStore.sessionId)
    let d = r && (r.data !== undefined ? r.data : r)
    if (d && d.data !== undefined) d = d.data
    const len = d && d.summary ? d.summary.length : 0
    compactResult.value = t('settings.chatSettings.summaryDone', { n: len, keep: d?.keepRecent ?? '-' })
    message.success(t('settings.chatSettings.compactDone'))
  } catch (e) {
    message.error(e.response?.data?.message || e.message || t('settings.chatSettings.compactFailed'))
    compactResult.value = t('settings.chatSettings.compactFailedRetry')
  } finally {
    compacting.value = false
  }
}

onMounted(() => { loadCompactConf(); loadMemoryEntries() })

// ==================== 长期记忆管理（V2.11.0 R4 T4.4 前端） ====================
const memoryEntries = ref([])
const memoryLoading = ref(false)
const memoryAdding = ref(false)
const newMemory = reactive({ content: '', category: 'fact' })

// ==================== 审计日志查询（V2.21.0/C2.3，ADMIN） ====================
const auditLogs = ref([])
const auditLoading = ref(false)
const auditFilter = reactive({ actor: '', action: '', targetType: '' })

async function loadAuditLogs() {
  auditLoading.value = true
  try {
    const params = {}
    if (auditFilter.actor) params.actor = auditFilter.actor
    if (auditFilter.action) params.action = auditFilter.action
    if (auditFilter.targetType) params.targetType = auditFilter.targetType
    const r = await listAuditLogs(params)
    let d = r && (r.data !== undefined ? r.data : r)
    if (d && d.data !== undefined) d = d.data
    auditLogs.value = Array.isArray(d) ? d : []
  } catch (e) {
    auditLogs.value = []
    message.error(t('settings.audit.loadFailed') + (e.message || t('common.failed')))
  } finally {
    auditLoading.value = false
  }
}

function formatAuditTime(s) {
  if (!s) return '—'
  return String(s).replace('T', ' ').slice(0, 19)
}

async function loadMemoryEntries() {
  memoryLoading.value = true
  try {
    const r = await listMemoryEntries()
    const d = r && r.data !== undefined ? r.data : r
    memoryEntries.value = Array.isArray(d) ? d : []
  } catch (e) {
    memoryEntries.value = []
    message.error(t('settings.memory.loadFailed') + (e.message || t('common.failed')))
  } finally {
    memoryLoading.value = false
  }
}

async function addMemoryEntryRow() {
  const content = (newMemory.content || '').trim()
  if (!content) { message.warning(t('settings.memory.contentRequired')); return }
  memoryAdding.value = true
  try {
    await createMemoryEntry({ content, category: newMemory.category || 'fact' })
    newMemory.content = ''
    message.success(t('settings.memory.added'))
    await loadMemoryEntries()
  } catch (e) {
    message.error(t('settings.memory.addFailed') + (e.message || t('common.failed')))
  } finally {
    memoryAdding.value = false
  }
}

function removeMemoryEntry(m) {
  Modal.confirm({
    title: t('settings.memory.deleteTitle'),
    content: t('settings.memory.deleteContent', { content: (m.content || '').slice(0, 60) }),
    okText: t('settings.memory.delete'),
    okType: 'danger',
    cancelText: t('common.cancel'),
    async onOk() {
      try {
        await deleteMemoryEntry(m.id)
        message.success(t('settings.memory.deleted'))
        await loadMemoryEntries()
      } catch (e) {
        message.error(t('settings.memory.deleteFailed') + (e.message || t('common.failed')))
      }
    }
  })
}

/** createTime 为 ISO 字符串或 epoch，均可展示；缺省显示破折号（不造假） */
function formatMemoryTime(v) {
  if (v == null || v === '') return '—'
  const d = new Date(v)
  if (isNaN(d.getTime())) return String(v)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

// ==================== 插件仓库（V2.0.0 R3） ====================
const plugins = ref([])
const newPlugin = reactive({ code: '', name: '', endpoint: '', toolAllow: '' })
async function addPluginRow() {
  if (!newPlugin.code || !newPlugin.endpoint) { message.warning(t('settings.plugin.codeRequired')); return }
  try {
    const res = await createPlugin({
      code: newPlugin.code,
      name: newPlugin.name || newPlugin.code,
      transport: 'http_sse',
      endpoint: newPlugin.endpoint,
      toolAllow: newPlugin.toolAllow || null
    })
    if (res.code === 200) { message.success(t('settings.plugin.added', { code: newPlugin.code })); newPlugin.code = ''; newPlugin.name = ''; newPlugin.endpoint = ''; newPlugin.toolAllow = ''; await loadPlugins() }
    else message.error(res.message || t('settings.plugin.addFailed'))
  } catch (e) { message.error(t('settings.plugin.exception') + e.message) }
}
async function loadPlugins() {
  try {
    const res = await listPlugins()
    const data = res?.data !== undefined ? res.data : res
    plugins.value = Array.isArray(data) ? data : []
  } catch (e) { console.error('[Gewu] 插件清单加载失败:', e) }
}
async function installPluginRow(p) {
  try {
    const res = await installPlugin(p.id)
    if (res.code === 200) {
      const d = res.data || {}
      if (d.connected === false) message.warning(t('settings.plugin.installedNoConnect', { code: p.code }), 5)
      else message.success(t('settings.plugin.installedMsg', { code: p.code }))
      await loadPlugins()
    }
    else message.error(res.message || t('settings.plugin.installFailed'))
  } catch (e) { message.error(t('common.exception') + e.message) }
}
async function uninstallPluginRow(p) {
  try {
    const res = await uninstallPlugin(p.id)
    if (res.code === 200) { message.success(t('settings.plugin.uninstalledMsg', { code: p.code })); await loadPlugins() }
    else message.error(res.message || t('settings.plugin.uninstallFailed'))
  } catch (e) { message.error(t('common.exception') + e.message) }
}
async function deletePluginRow(p) {
  if (!window.confirm(t('settings.plugin.deleteConfirm', { code: p.code }))) return
  try {
    const res = await deletePlugin(p.id)
    if (res.code === 200) { message.success(t('settings.provider.deleted')); await loadPlugins() }
    else message.error(res.message || t('settings.plugin.deleteFailed'))
  } catch (e) { message.error(t('common.exception') + e.message) }
}
loadPlugins()

// ==================== 公共 Skill 目录（v2.0.1 T2.3） ====================
const skillDirInput = ref('')
const skillDirInfo = reactive({ dir: '', hostDir: '', readable: false, count: undefined })
const skillsList = ref([])
const expandedSkillId = ref('')
function toggleSkillDetail(id) {
  expandedSkillId.value = expandedSkillId.value === id ? '' : id
}
async function loadSkillDir() {
  try {
    const res = await getSkillsDir()
    const d = res?.data !== undefined ? res.data : res
    skillDirInfo.hostDir = d.hostDir || ''
    // 变更项：配置目录（hostDir）优先展示——容器部署下不再显示容器内路径
    skillDirInfo.dir = d.hostDir || d.dir || ''
    skillDirInfo.readable = !!d.readable
    skillDirInput.value = d.hostDir || d.dir || ''
    const sl = await listSkills()
    const arr = sl?.data !== undefined ? sl.data : sl
    skillDirInfo.count = Array.isArray(arr) ? arr.length : 0
    skillsList.value = Array.isArray(arr) ? arr : []
  } catch (e) { console.error('[Gewu] Skill 目录加载失败:', e) }
}
async function applySkillDir() {
  if (!skillDirInput.value) { message.warning(t('settings.skill.dirRequired')); return }
  if (skillDirInfo.hostDir) {
    // 容器部署：目录由挂载映射决定（ro），运行时切换容器内路径通常无效
    Modal.confirm({
      title: t('settings.skill.hostDirConfirmTitle'),
      content: t('settings.skill.hostDirConfirm'),
      okText: t('chat.msgs.ok'),
      cancelText: t('common.cancel'),
      onOk: () => doApplySkillDir()
    })
    return
  }
  doApplySkillDir()
}
async function doApplySkillDir() {
  try {
    const res = await setSkillsDir(skillDirInput.value)
    const d = res?.data !== undefined ? res.data : res
    if (d.changed) { message.success(t('settings.skill.switched', { dir: d.dir })); await loadSkillDir() }
    else message.error(d.message || t('settings.skill.switchFailed'))
  } catch (e) { message.error(t('common.exception') + e.message) }
}
loadSkillDir()

// ==================== 账户 ====================
const isLoggedIn = computed(() => authStore.isLoggedIn)
const accountInfo = reactive({ username: '', email: '' })
const profileForm = reactive({ nickname: '' })
const savingProfile = ref(false)
const profileChanged = computed(() => profileForm.nickname !== (accountInfo.nickname || ''))

async function loadAccountInfo() {
  if (!authStore.isLoggedIn) return
  // 优先用 store 缓存，同时拉取后端最新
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

// ==================== 修改密码 ====================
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

// ==================== 模型设置 ====================
// ---- T3 模型服务配置中心 ----
const providers = ref([])
const providersLoading = ref(false)
const testingId = ref(null)
const actingId = ref(null)
const providerFormOpen = ref(false)
const providerSaving = ref(false)
const providerForm = reactive({
  id: null, name: '', providerType: 'chat', vendor: 'volcengine', baseUrl: '',
  apiSpecialKey: '', modelName: '', dimension: 2048, mode: 'multimodal',
  temperatureNum: 0.7, maxTokens: 1024, description: '', isActive: false
})

// ==================== 服务商预设（参考 magpie provider presets；均为 OpenAI 兼容端点） ====================
const VENDOR_PRESETS = [
  // 国内
  { value: 'volcengine', label: '火山方舟（豆包）', baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', group: '国内服务商' },
  { value: 'aliyun', label: '阿里云百炼（通义千问）', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', group: '国内服务商' },
  { value: 'deepseek', label: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', group: '国内服务商' },
  { value: 'moonshot', label: 'Kimi（月之暗面）', baseUrl: 'https://api.moonshot.cn/v1', group: '国内服务商' },
  { value: 'zhipu', label: '智谱 GLM', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', group: '国内服务商' },
  { value: 'zai', label: 'Z.ai（智谱国际）', baseUrl: 'https://api.z.ai/api/paas/v4', group: '国内服务商' },
  { value: 'minimax', label: 'MiniMax', baseUrl: 'https://api.minimaxi.com/v1', group: '国内服务商' },
  { value: 'stepfun', label: '阶跃星辰', baseUrl: 'https://api.stepfun.com/v1', group: '国内服务商' },
  { value: 'baidu-qianfan', label: '百度千帆', baseUrl: 'https://qianfan.baidubce.com/v2', group: '国内服务商' },
  { value: 'tencent-cloud', label: '腾讯混元', baseUrl: 'https://api.hunyuan.cloud.tencent.com/v1', group: '国内服务商' },
  { value: 'siliconflow', label: '硅基流动', baseUrl: 'https://api.siliconflow.cn/v1', group: '国内服务商' },
  { value: 'modelscope', label: '魔搭 ModelScope', baseUrl: 'https://api-inference.modelscope.cn/v1', group: '国内服务商' },
  { value: 'longcat', label: 'LongCat（美团）', baseUrl: 'https://api.longcat.chat/openai/v1', group: '国内服务商' },
  // 海外
  { value: 'openai', label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', group: '海外服务商' },
  { value: 'xai', label: 'xAI（Grok）', baseUrl: 'https://api.x.ai/v1', group: '海外服务商' },
  { value: 'mistral', label: 'Mistral AI', baseUrl: 'https://api.mistral.ai/v1', group: '海外服务商' },
  { value: 'groq', label: 'Groq', baseUrl: 'https://api.groq.com/openai/v1', group: '海外服务商' },
  { value: 'openrouter', label: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', group: '海外服务商' },
  { value: 'together', label: 'Together AI', baseUrl: 'https://api.together.xyz/v1', group: '海外服务商' },
  { value: 'fireworks', label: 'Fireworks AI', baseUrl: 'https://api.fireworks.ai/inference/v1', group: '海外服务商' },
  { value: 'nvidia', label: 'NVIDIA NIM', baseUrl: 'https://integrate.api.nvidia.com/v1', group: '海外服务商' },
  // 本地
  { value: 'ollama', label: 'Ollama（本地）', baseUrl: 'http://localhost:11434/v1', group: '本地与私有化' }
]

const vendorOptions = computed(() => {
  const groups = []
  for (const g of ['国内服务商', '海外服务商', '本地与私有化']) {
    groups.push({ label: g, options: VENDOR_PRESETS.filter(p => p.group === g).map(p => ({ value: p.value, label: p.label })) })
  }
  return groups
})

// 选择服务商时自动填充 Base URL：仅当 baseUrl 为空或仍是另一预设默认值时，不覆盖用户手输值
let prevVendorPreset = null
function onVendorChange(v) {
  const preset = VENDOR_PRESETS.find(p => p.value === v)
  if (!preset || !preset.baseUrl) return
  const cur = providerForm.baseUrl
  if (!cur || (prevVendorPreset && cur === prevVendorPreset.baseUrl)) {
    providerForm.baseUrl = preset.baseUrl
  }
  prevVendorPreset = preset
}

async function loadProviders() {
  providersLoading.value = true
  try {
    const res = await listProviders()
    providers.value = res?.data !== undefined ? res.data : (res || [])
  } catch (e) {
    console.error('[Gewu] 加载模型服务失败:', e)
  } finally {
    providersLoading.value = false
  }
}

function openProviderForm(row) {
  if (row) {
    Object.assign(providerForm, {
      id: row.id, name: row.name, providerType: row.providerType, vendor: row.vendor || 'volcengine',
      baseUrl: row.baseUrl || '', apiSpecialKey: '', modelName: row.modelName || '',
      dimension: row.dimension || 2048, mode: row.mode || 'multimodal',
      temperatureNum: row.temperature != null ? Number(row.temperature) : 0.7,
      maxTokens: row.maxTokens || 1024, description: row.description || '',
      isActive: !!row.isActive
    })
  } else {
    Object.assign(providerForm, {
      id: null, name: '', providerType: 'chat', vendor: 'volcengine', baseUrl: '',
      apiSpecialKey: '', modelName: '', dimension: 2048, mode: 'multimodal',
      temperatureNum: 0.7, maxTokens: 1024, description: '', isActive: false
    })
  }
  providerFormOpen.value = true
}

async function saveProviderForm() {
  if (!providerForm.name || !providerForm.baseUrl || !providerForm.modelName) {
    message.warning(t('settings.provider.nameRequired'))
    return
  }
  if (!providerForm.id && !providerForm.apiSpecialKey) {
    message.warning(t('settings.provider.apiKeyRequired'))
    return
  }
  providerSaving.value = true
  try {
    const payload = {
      name: providerForm.name.trim(), providerType: providerForm.providerType, vendor: providerForm.vendor,
      baseUrl: providerForm.baseUrl.trim(), modelName: providerForm.modelName.trim(),
      description: providerForm.description, isActive: providerForm.isActive
    }
    if (providerForm.apiSpecialKey) payload.apiSpecialKey = providerForm.apiSpecialKey
    if (providerForm.providerType === 'embedding') {
      payload.dimension = providerForm.dimension
      payload.mode = providerForm.mode
    } else if (providerForm.providerType === 'chat') {
      payload.temperature = providerForm.temperatureNum
      payload.maxTokens = providerForm.maxTokens
    }
    // rerank：仅基础字段，无维度/模式/温度
    if (providerForm.id) { await updateProvider(providerForm.id, payload) }
    else { await createProvider(payload) }
    message.success(t('settings.provider.saved'))
    providerFormOpen.value = false
    await loadProviders()
    await loadModels()
  } catch (e) {
    message.error(e.message || t('settings.provider.saveFailed'))
  } finally {
    providerSaving.value = false
  }
}

async function removeProvider(row) {
  Modal.confirm({
    title: t('settings.provider.deleteTitle'),
    content: t('settings.provider.deleteContent', { name: row.name }),
    okType: 'danger',
    async onOk() {
      try {
        await deleteProvider(row.id)
        message.success(t('settings.plugin.deletedMsg'))
        await loadProviders()
        await loadModels()
      } catch (e) {
        message.error(e.message || t('settings.provider.deleteFailed'))
      }
    }
  })
}

async function activateProviderRow(row) {
  actingId.value = row.id
  try {
    await activateProvider(row.id)
    message.success(t('settings.provider.activated', { name: row.name }))
    await loadProviders()
    await loadModels()
  } catch (e) {
    message.error(e.message || t('settings.provider.activateFailed'))
  } finally {
    actingId.value = null
  }
}

async function testProviderConn(row) {
  testingId.value = row.id
  try {
    const res = await apiTestProvider(row.id)
    const d = res?.data !== undefined ? res.data : res
    if (d && d.success) {
      message.success(d.message || t('settings.provider.testOk'), 4)
    } else {
      message.error((d && d.message) || t('settings.provider.testFailed'), 6)
    }
  } catch (e) {
    message.error(e.message || t('settings.provider.testError'), 6)
  } finally {
    testingId.value = null
  }
}

const models = ref([])
const activeModel = ref('')
const switching = ref(false)

async function loadModels() {
  try {
    const res = await getModelList()
    const data = res?.data !== undefined ? res.data : res
    models.value = data.models || []
    activeModel.value = data.activeModel || ''
  } catch (e) {
    console.error(t('settings.model.loadFailed'), e)
  }
}

async function switchTo(modelId) {
  if (modelId === activeModel.value || switching.value) return
  switching.value = true
  try {
    const res = await apiSwitchModel(modelId)
    const data = res?.data !== undefined ? res.data : res
    activeModel.value = data.newModel || modelId
    // 同步 chat store 本地状态（setModel 会重复调 API，直接改值避免双写）
    if (chatStore.currentModel !== undefined) {
      chatStore.currentModel = data.currentModel || modelId
    }
    message.success(t('settings.model.switched', { id: modelId }))
  } catch (e) {
    message.error(t('settings.model.switchFailed') + (e.message || t('common.failed')))
  } finally {
    switching.value = false
  }
}

// ==================== 数据管理 ====================
function clearCurrentSession() {
  Modal.confirm({
    title: t('settings.data.clearTitle'),
    okText: t('settings.data.okClear'),
    cancelText: t('common.cancel'),
    async onOk() {
      try {
        await chatStore.clearHistory()
        message.success(t('settings.data.cleared'))
      } catch (e) {
        message.error(e.message || t('settings.data.clearFailed'))
      }
    }
  })
}

function clearAllSessions() {
  Modal.confirm({
    title: t('settings.data.deleteAllTitle'),
    okText: t('settings.data.okDeleteAll'),
    okType: 'danger',
    cancelText: t('common.cancel'),
    async onOk() {
      try {
        const sessions = chatStore.sessions || []
        for (const s of sessions) {
          await chatStore.removeSession(s.sessionId || s.id)
        }
        localStorage.removeItem('lc4j_session_id')
        message.success(t('settings.data.allDeleted'))
      } catch (e) {
        message.error(t('settings.data.deleteFailed') + (e.message || t('common.failed')))
      }
    }
  })
}

async function reconnectPluginRow(p) {
  try {
    const res = await reconnectPlugin(p.id)
    const d = res?.data !== undefined ? res.data : res
    if (d.ok) message.success(t('settings.plugin.reconnected', { code: d.code }))
    else message.error(d.message || t('settings.plugin.reconnectFailed'))
    await loadPlugins()
  } catch (e) { message.error(t('common.exception') + e.message) }
}

// ==================== 恢复默认 ====================
function resetSettings() {
  Modal.confirm({
    title: t('settings.restore.title'),
    content: t('settings.restore.content'),
    okText: t('chat.msgs.ok'),
    cancelText: t('common.cancel'),
    async onOk() {
      localStorage.removeItem('auth-token')
      localStorage.removeItem('auth-refresh-token')
      localStorage.removeItem('user')
      localStorage.removeItem('lc4j_session_id')
      window.location.reload()
    }
  })
}

// 走查修复⑤：各模块配置页独立——左侧导航切换单一分区，不再右侧长滚动
function scrollToSection(id) {
  activeCategory.value = id
  contentRef.value?.scrollTo({ top: 0 })
}

onMounted(async () => {
  loadProviders()
  await Promise.all([loadAccountInfo(), loadModels()])
})
</script>

<style scoped>
.settings-view {
  height: 100%;
  width: 100%;
  background: var(--bg-primary);
}

.settings-shell {
  display: flex;
  height: 100%;
  width: 100%;
  overflow: hidden;
}

/* ===== 左侧导航 ===== */
.settings-nav {
  width: 280px;
  flex-shrink: 0;
  background: var(--bg-secondary);
  border-right: 1px solid var(--shadow-color-soft);
  display: flex;
  flex-direction: column;
  padding: 28px 0;
  overflow-y: auto;
}

.nav-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 20px 24px;
  margin-bottom: 4px;
  border-bottom: 1px solid var(--shadow-color-soft);
}

.nav-avatar {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-lg);
  /* V2.13.2 UI 统一：实色渐变底白图标 → 软色底 + 语义色描边 */
  background: var(--accent-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-text);
  flex-shrink: 0;
}

.nav-avatar svg {
  width: 20px;
  height: 20px;
}

.nav-title-group {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.nav-title {
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--text-800);
  letter-spacing: -0.3px;
}

.nav-subtitle {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

.nav-list {
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-semilg);
  border: none;
  background: transparent;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
  font-family: inherit;
  color: var(--text-secondary);
  font-size: var(--text-base);
  font-weight: 500;
  text-align: left;
}

.nav-item:hover {
  background: var(--bg-primary);
  color: var(--text-800);
}

.nav-item.active {
  background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.08), rgba(43,95,217,0.06));
  color: var(--accent-text);
  font-weight: 600;
}

.nav-item-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.nav-item-icon svg {
  width: 16px;
  height: 16px;
}

.nav-item-label {
  flex: 1;
}

.nav-item-arrow {
  width: 16px;
  height: 16px;
  opacity: 0;
  transition: opacity 0.2s ease;
  color: var(--text-tertiary);
}

.nav-item:hover .nav-item-arrow,
.nav-item.active .nav-item-arrow {
  opacity: 1;
}

/* ===== 右侧内容 ===== */
.settings-content {
  flex: 1;
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.settings-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 32px 40px 32px;
  scroll-behavior: smooth;
}

.settings-content-inner {
  width: 100%;
}

/* ===== 区块 ===== */

/* ---- T3 模型服务配置中心 ---- */
.provider-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

/* .provider-btn 已归一 → GButton（V2.22.1 P0-b） */

.provider-empty {
  text-align: center;
  color: var(--text-secondary, var(--text-secondary));
  padding: 32px 0;
  font-size: var(--text-sm);
}

.provider-list {
  display: grid;
  gap: 12px;
}

.provider-card {
  border: 1px solid var(--border-color, var(--border-base));
  border-radius: var(--radius-lg);
  padding: 14px 16px;
  background: var(--bg-secondary, #ffffff);
  transition: border-color 0.2s ease;
}

.provider-card:hover {
  border-color: var(--accent-text);
}

.provider-card-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.provider-card-name {
  font-weight: 600;
  font-size: var(--text-base);
  color: var(--text-primary, var(--text-800));
}

.provider-card-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.dim-chip,
.key-chip {
  font-size: var(--text-2xs);
  color: var(--text-secondary, var(--text-secondary));
  background: var(--bg-tertiary);
  border-radius: var(--radius-xs);
  padding: 2px 6px;
  font-family: monospace;
}

.provider-card-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.settings-section {
  width: 100%;
  margin-bottom: 36px;
  animation: section-fade 0.4s ease;
}

.settings-section:last-child {
  margin-bottom: 0;
}

@keyframes section-fade {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}

.section-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  /* V2.13.2 UI 统一：色块白图标 → 软色底 + 语义色描边（与全站 Lucide 线性风格一致） */
  flex-shrink: 0;

  &.tone-accent { background: var(--accent-soft); color: var(--accent-text); }
  &.tone-success { background: var(--success-soft); color: var(--success); }
  &.tone-warning { background: var(--warning-soft); color: var(--warning); }
}

.section-icon svg {
  width: 20px;
  height: 20px;
}

.section-title {
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--text-800);
  margin: 0;
  letter-spacing: -0.3px;
  overflow-wrap: break-word;
  min-width: 0;
}

.section-desc {
  font-size: var(--text-sm);
  color: var(--text-tertiary);
  margin: 2px 0 0;
}

/* 设置面板 */
.settings-panel {
  width: 100%;
  box-sizing: border-box;
  background: var(--bg-secondary);
  border-radius: var(--radius-xl);
  border: 1px solid rgba(0,0,0,0.05);
  box-shadow: var(--shadow-1);
  padding: 24px;
  transition: box-shadow 0.2s ease;
}

.settings-panel:hover {
  box-shadow: var(--shadow-3);
}

/* 表单字段 */
.panel-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.field-label {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--text-600);
}

.field-badge {
  font-size: var(--text-2xs);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  font-weight: 600;
}

.field-badge.optional {
  background: rgba(var(--success-rgb), 0.08);
  color: var(--success);
}

.field-input {
  width: 100%;
}

.field-divider {
  height: 1px;
  background: var(--shadow-color-soft);
  margin: 20px 0;
}

/* ===== 模型卡片网格 ===== */
.model-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 14px;
}

.model-card {
  text-align: left;
  font-family: inherit;
  background: var(--bg-secondary);
  border: 1.5px solid var(--border-base);
  border-radius: var(--radius-mdlg);
  padding: 18px 20px;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.model-card:hover {
  border-color: var(--accent-400);
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(var(--accent-rgb), 0.1);
}

.model-card.active {
  border-color: var(--accent-text);
  background: linear-gradient(135deg, rgba(var(--accent-rgb), 0.05), rgba(43,95,217,0.04));
  box-shadow: 0 4px 16px rgba(var(--accent-rgb), 0.12);
}

.model-card.switching {
  opacity: 0.6;
  pointer-events: none;
}

.model-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.model-card-id {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-900);
  font-family: 'JetBrains Mono', Consolas, monospace;
}

.model-card-badge {
  font-size: var(--text-2xs);
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(var(--accent-rgb), 0.12);
  color: var(--accent-text);
}

.model-card-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.provider-chip {
  font-size: var(--text-2xs);
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  background: rgba(100, 116, 139, 0.1);
  color: var(--text-600);
}

.model-card-name {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  font-family: 'JetBrains Mono', Consolas, monospace;
}

.model-card-desc {
  font-size: 12.5px;
  color: var(--text-tertiary);
  margin: 0;
  line-height: 1.5;
}

/* ===== 数据卡片 ===== */
.data-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.data-card {
  padding: 20px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border-base);
  background: var(--bg-secondary);
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  display: flex;
  align-items: center;
  gap: 14px;
  text-align: left;
  font-family: inherit;
}

.data-card:hover {
  border-color: var(--accent-400);
  transform: translateY(-2px);
}

.data-card.danger-card {
  /* V2.13.2 暗色 parity：浅红硬编码 → danger 半透明 token */
  border-color: rgba(var(--danger-rgb), 0.35);
}

.data-card.danger-card:hover {
  border-color: rgba(var(--danger-rgb), 0.55);
  background: rgba(var(--danger-rgb), 0.08);
}

.data-card-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-semilg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.data-card-icon svg {
  width: 20px;
  height: 20px;
}

.data-card-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.data-card-label {
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--text-800);
}

.data-card-desc {
  font-size: var(--text-xs);
  color: var(--text-tertiary);
}

/* Ant Design 对齐 */
:deep(.ant-input),
:deep(.ant-input-password input),
:deep(.ant-select-selector) {
  border-radius: var(--radius-semilg) !important;
  border-color: var(--border-base) !important;
}

:deep(.ant-input:hover),
:deep(.ant-input-password:hover input),
:deep(.ant-select-selector:hover) {
  border-color: var(--accent-400) !important;
}

:deep(.ant-input:focus),
:deep(.ant-input-password input:focus),
:deep(.ant-select-focused .ant-select-selector) {
  border-color: var(--accent-text) !important;
  box-shadow: 0 0 0 3px rgba(var(--accent-rgb), 0.08) !important;
}

/* 固定底部操作栏 */
.action-bar-fixed {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding: 16px 40px 24px;
  background: var(--bg-primary);
  border-top: 1px solid var(--shadow-color-soft);
  flex-shrink: 0;
}

/* .btn/.btn-secondary 已归一 → GButton（V2.22.1 P0-b） */

/* 密码表单 */
.pwd-form {
  padding-top: 4px;
}

/* 响应式 */
@media (max-width: 1024px) {
  .settings-shell { flex-direction: column; }
  .settings-nav {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid var(--shadow-color-soft);
    padding: 16px 0;
  }
  .nav-list { flex-direction: row; padding: 0 12px; overflow-x: auto; }
  .nav-item { white-space: nowrap; }
  .settings-scroll { padding: 24px 20px 40px; }
  .data-grid { grid-template-columns: 1fr; }
  .model-grid { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .action-bar-fixed { flex-direction: column; }
  .btn { justify-content: center; }
}

/* ==================== 对话设置（T3 上下文压缩） ==================== */
.compact-opt-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 0;
  border-bottom: 1px dashed rgba(128, 128, 128, 0.22);
}

.compact-opt-row input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: var(--module-indigo-text);
  cursor: pointer;
  flex-shrink: 0;
}

.compact-opt-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.compact-opt-label {
  font-size: var(--text-sm);
  font-weight: 600;
}

.compact-opt-desc {
  font-size: var(--text-xs);
  opacity: 0.65;
}

.compact-opt-input {
  width: 110px;
  padding: 6px 10px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  background: transparent;
}

.compact-opt-input:focus {
  outline: none;
  border-color: var(--module-indigo);
}

.compact-manual {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 14px;
}

.compact-manual-btn {
  padding: 8px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--module-indigo);
  background: transparent;
  color: var(--module-indigo-text);
  font-size: var(--text-sm);
  cursor: pointer;
}

.compact-manual-btn:hover:not(:disabled) {
  background: rgba(var(--module-indigo-rgb), 0.08);
}

.compact-manual-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.compact-manual-hint {
  font-size: var(--text-xs);
  opacity: 0.65;
}

.compact-manual-result {
  width: 100%;
  font-size: var(--text-xs);
  opacity: 0.75;
}
.plugin-panel { display: flex; flex-direction: column; gap: 12px; }
.plugin-toolbar { display: flex; align-items: center; gap: 12px; }
.plugin-hint { font-size: var(--text-xs); color: var(--text-tertiary); line-height: 1.5; }
/* 新增插件表单：字段卡片化，label 上置，与列表列名对齐 */
.plugin-add-card {
  display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap;
  padding: 12px 14px; border: 1px solid var(--border-base); border-radius: var(--radius-semilg); background: var(--bg-primary);
}
.plugin-field { display: flex; flex-direction: column; gap: 4px; }
.plugin-field label { font-size: var(--text-xs); color: var(--text-secondary); font-weight: 500; }
.plugin-field.f-code { width: 150px; }
.plugin-field.f-name { width: 140px; }
.plugin-field.f-endpoint { flex: 1; min-width: 240px; }
.plugin-field.f-allow { width: 200px; }
.plugin-field.action { padding-bottom: 1px; }
.plugin-field.action .btn-sm { height: 32px; }
.plugin-table { width: 100%; border-collapse: collapse; font-size: var(--text-sm); }
.plugin-table th, .plugin-table td { padding: 8px 10px; text-align: left; border-bottom: 1px solid var(--border-base); }
.plugin-table th { font-weight: 600; color: var(--text-secondary); }
.td-code { font-family: monospace; }
.td-endpoint { font-size: var(--text-xs); color: var(--text-tertiary); max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.plugin-status { padding: 2px 8px; border-radius: var(--radius-semilg); font-size: var(--text-xs); font-weight: 600; }

.ep-placeholder { display: inline-block; margin-right: 6px; padding: 1px 8px; border-radius: var(--radius-semilg); font-size: var(--text-xs); font-weight: 600; background: rgba(var(--warning-rgb), 0.15); color: var(--warning); cursor: help; }
.plugin-status.on { background: rgba(var(--success-rgb), 0.15); color: var(--success); }
.plugin-status.off { background: rgba(var(--text-400-rgb), 0.15); color: var(--text-tertiary); }
.plugin-status.warn { background: rgba(var(--warning-rgb), 0.15); color: var(--warning); }
/* 表格内小按钮（安装/卸载/删除）：此前无定义导致原生按钮畸形 */
.td-actions {
  /* V2.13.2 对齐修复：td 上 display:flex 破坏 table-cell 布局，
     行内底边框错位——改回 table-cell，间距用 margin */
  vertical-align: middle;
  white-space: nowrap;
}
.td-actions .g-btn + .g-btn { margin-left: 6px; }
/* .btn-sm 组已归一 → GButton（V2.22.1 P0-b） */
.plugin-empty { font-size: var(--text-sm); color: var(--text-tertiary); }
/* Skill 清单：目录扫描产物只读展示（FastGPT 风格浅底列表） */
.skill-list {
  display: flex; flex-direction: column;
  border: 1px solid var(--border-base); border-radius: var(--radius-semilg); background: var(--bg-secondary);
  max-height: 360px; overflow-y: auto;
}
.skill-item { cursor: pointer;
.skill-item-expand-hint { margin-left: auto; font-size: var(--text-2xs); color: var(--text-tertiary); flex-shrink: 0; }
.skill-item-exp {
  width: 100%;
  margin: 8px 0 2px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  color: var(--text-700);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 320px;
  overflow-y: auto;
}
  display: flex; align-items: baseline; gap: 12px; font-size: var(--text-sm);
  padding: 9px 14px;
  border-bottom: 1px solid var(--border-low);
  transition: background 0.12s ease;
}
.skill-item:last-child { border-bottom: none; }
.skill-item:hover { background: var(--bg-primary); }
.skill-item-id {
  font-family: monospace; color: var(--accent-text); flex-shrink: 0;
  font-size: var(--text-xs); font-weight: 600;
}
.skill-item-name { font-weight: 500; color: var(--text-800); flex-shrink: 0; }
.skill-item-desc {
  color: var(--text-tertiary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;
  font-size: var(--text-xs);
}
.skill-empty { font-size: var(--text-sm); color: var(--text-tertiary); }

.skill-panel { display: flex; flex-direction: column; gap: 10px; }
.skill-dir-row { display: flex; align-items: center; gap: 10px; }
.skill-dir-label { min-width: 72px; font-size: var(--text-sm); color: var(--text-secondary); }
.skill-meta { display: flex; gap: 16px; font-size: var(--text-xs); color: var(--text-secondary); }
.skill-readable { padding: 1px 8px; border-radius: var(--radius-semilg); font-weight: 600; }
.skill-readable.on { background: rgba(var(--success-rgb), 0.15); color: var(--success); }
.skill-readable.off { background: rgba(var(--danger-rgb), 0.15); color: var(--danger-text); }
.skill-hint { font-size: var(--text-xs); color: var(--text-tertiary); }

.td-allow { font-size: var(--text-xs); color: var(--text-secondary); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ==================== 长期记忆管理（V2.11.0 R4 T4.4 前端） ==================== */
.memory-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-base);
  border-radius: var(--radius-lg);
}

/* 走查修复⑥：memory/audit 列表此前无基础表格样式（裸 HTML 表） */
.memory-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}

.memory-table th {
  text-align: left;
  padding: 10px 14px;
  background: var(--bg-tertiary);
  color: var(--text-600);
  font-weight: 600;
  border-bottom: 1px solid var(--border-color);
  white-space: nowrap;
}

.memory-table td {
  padding: 9px 14px;
  border-bottom: 1px solid var(--border-low);
  color: var(--text-700);
  vertical-align: middle;
}

.memory-table tbody tr:last-child td { border-bottom: none; }
.memory-table tbody tr:hover td { background: var(--surface-hover); }
.memory-toolbar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }

/* 走查修复②：审计筛选行与摘要列 */
.audit-toolbar { padding-bottom: 4px; }
.audit-detail-cell {
  max-width: 360px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-500);
  font-size: var(--text-xs);
  font-family: var(--font-mono);
}
.memory-hint { font-size: var(--text-xs); color: var(--text-tertiary); }

.memory-add-card {
  display: flex;
  gap: 14px;
  padding: 12px;
  border: 1px solid var(--border-base);
  border-radius: var(--radius-md);
  background: var(--bg-primary);
}

.memory-add-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.memory-add-content label {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.memory-add-side {
  width: 220px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.memory-category {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.memory-category label {
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.memory-add-btn { align-self: flex-start; }

.memory-table .memory-td-content {
  max-width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-700);
}

.memory-table .memory-td-time {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  color: var(--text-500);
  white-space: nowrap;
}

.memory-cat {
  display: inline-block;
  padding: 1px 8px;
  border-radius: var(--radius-semilg);
  font-size: var(--text-xs);
  font-weight: 600;
}

.memory-cat.cat-fact { background: rgba(var(--accent-rgb), 0.12); color: var(--accent-text); }
.memory-cat.cat-preference { background: rgba(var(--warning-rgb), 0.12); color: var(--warning); }
.memory-cat.cat-decision { background: rgba(var(--success-rgb), 0.14); color: var(--success); }
.memory-cat.cat_unknown { background: var(--bg-tertiary); color: var(--text-tertiary); }

</style>
