<template>
  <!-- 模型卡片（用户个人默认模型切换，仅个人设置页显示） + 模型服务（管理员/租户级） -->
  <section v-if="showUserModels" class="settings-section" id="section-model">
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

  <section class="settings-section" id="section-providers">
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
        <p class="section-desc">{{ $t('settings.provider.sectionDesc') }}</p>
      </div>
    </div>

    <div class="provider-toolbar">
      <GButton variant="primary" size="sm" @click="openProviderForm()">{{ $t('settings.provider.newBtn') }}</GButton>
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
            <!-- V2.24.0：能力徽标（capabilities 从后端透出） -->
            <span v-for="cap in (p.capabilities || [])" :key="cap" class="cap-chip" :class="cap">{{ capLabel(cap) }}</span>
            <span v-if="p.providerType === 'embedding' && p.dimension" class="dim-chip">{{ p.dimension }}d</span>
            <span class="key-chip">{{ p.hasApiKey ? p.apiKeyMasked : $t('settings.provider.notConfigured') }}</span>
          </div>
          <p v-if="p.description" class="model-card-desc">{{ p.description }}</p>
          <div class="provider-card-actions">
            <GButton variant="secondary" size="sm" :disabled="p.providerType === 'rerank' || testingId === p.id" :title="p.providerType === 'rerank' ? $t('settings.provider.testNotSupported') : ''" @click="testProviderConn(p)">
              {{ testingId === p.id ? $t('settings.provider.testing') : $t('settings.provider.testConn') }}
            </GButton>
            <GButton variant="secondary" size="sm" v-if="!p.isActive" :disabled="actingId === p.id" @click="activateProviderRow(p)">
              {{ $t('settings.provider.activate') }}
            </GButton>
            <GButton variant="secondary" size="sm" @click="openProviderForm(p)">{{ $t('settings.provider.edit') }}</GButton>
            <GButton variant="danger" size="sm" @click="removeProvider(p)">{{ $t('settings.provider.delete') }}</GButton>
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
        <a-form-item :label="$t('settings.provider.provider')">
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
          <a-form-item :label="$t('settings.provider.dim')">
            <a-input-number v-model:value="providerForm.dimension" :min="64" :max="8192" style="width: 100%" />
          </a-form-item>
          <a-form-item :label="$t('settings.provider.embeddingMode')">
            <a-radio-group v-model:value="providerForm.mode">
              <a-radio value="multimodal">multimodal</a-radio>
              <a-radio value="text">text</a-radio>
            </a-radio-group>
          </a-form-item>
        </template>
        <template v-else-if="providerForm.providerType === 'chat'">
          <a-form-item :label="$t('settings.provider.temp')">
            <a-slider v-model:value="providerForm.temperatureNum" :min="0" :max="2" :step="0.1" />
          </a-form-item>
          <a-form-item :label="$t('settings.provider.maxTokens')">
            <a-input-number v-model:value="providerForm.maxTokens" :min="16" :max="32768" style="width: 100%" />
          </a-form-item>
          <!-- V2.24.0：模型能力声明（vision 校验读 DB）+ 目录预填 -->
          <a-form-item :label="$t('settings.provider.capabilities')" :extra="$t('settings.provider.capabilitiesHint')">
            <a-checkbox-group v-model:value="providerForm.capabilities" :options="capabilityOptions" />
          </a-form-item>
        </template>
        <template v-if="providerForm.providerType === 'chat' && providerForm.id">
          <!-- V2.24.0 R4：fallback 链（有序回退模型；主模型瞬时失败时自动切换） -->
          <a-form-item :label="$t('settings.provider.fallbackChain')" :extra="$t('settings.provider.fallbackHint')">
            <a-select
              v-model:value="providerForm.fallbackNames"
              mode="multiple"
              :placeholder="$t('settings.provider.fallbackPlaceholder')"
              style="width: 100%"
              :options="chatModelOptions"
            />
            <!-- V2.24.0：已选链顺序控制（尝试顺序 = 列表顺序，上移/下移） -->
            <div v-if="providerForm.fallbackNames.length > 1" class="fb-chain-order">
              <div v-for="(name, idx) in providerForm.fallbackNames" :key="name" class="fb-chain-item">
                <span class="fb-chain-idx">{{ idx + 1 }}</span>
                <span class="fb-chain-name">{{ fbLabel(name) }}</span>
                <span class="fb-chain-btns">
                  <a-button type="text" size="small" :disabled="idx === 0" @click="moveChain(idx, -1)">↑</a-button>
                  <a-button type="text" size="small" :disabled="idx === providerForm.fallbackNames.length - 1" @click="moveChain(idx, 1)">↓</a-button>
                </span>
              </div>
            </div>
          </a-form-item>
        </template>
        <a-form-item :label="$t('settings.provider.desc')">
          <a-input v-model:value="providerForm.description" />
        </a-form-item>
        <a-checkbox v-model:checked="providerForm.isActive">{{ $t('settings.provider.saveActivate') }}</a-checkbox>
      </a-form>
    </a-modal>
  </section>
</template>

<script setup>
// P2-b 拆分：模型卡片 + 模型服务配置（自 SettingsView 迁出）
// showUserModels=false（管理控制台 /admin/models）：隐藏用户个人模型切换，仅保留租户模型服务配置
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { useChatStore } from '@/stores/chat'
import { getModelList, switchModel as apiSwitchModel } from '@/api/chat'
import { moveChainItem } from '@/utils/model.js'
import { listProviders, createProvider, updateProvider, deleteProvider, activateProvider, testProvider as apiTestProvider } from '@/api/settings'

const { t } = useI18n()
const chatStore = useChatStore()

defineProps({
  showUserModels: { type: Boolean, default: true }
})

const models = ref([])
const activeModel = ref('')
const switching = ref(false)

// V2.24.0 R4：链顺序调整 + 名称映射
function moveChain(idx, delta) {
  providerForm.fallbackNames = moveChainItem(providerForm.fallbackNames, idx, delta)
}
function fbLabel(name) {
  const opt = chatModelOptions.value.find(o => o.value === name)
  return opt ? opt.label : name
}

// V2.24.0 R4：fallback 链候选（仅 chat 模型，排除自身）
const chatModelOptions = computed(() =>
  (providers.value || [])
    .filter(p => p.providerType === 'chat' && p.id !== providerForm.id)
    .map(p => ({ label: p.name + '（' + (p.modelName || '') + '）', value: p.name }))
)

// V2.24.0：模型能力声明（vision 校验读 DB llm_provider.capabilities）
// 统一解包 R<T>（同 ModelView 先例）
function unwrap(response) {
  if (response?.data !== undefined) return response.data
  return response
}
const capabilityOptions = [
  { label: '文本', value: 'text' },
  { label: '图片输入', value: 'image' },
  { label: '音频输入', value: 'audio' },
  { label: '视频输入', value: 'video' },
  { label: '工具调用', value: 'tool_call' },
  { label: '深度推理', value: 'reasoning' }
]
// 内置目录预填：modelName 变化时按 ref 匹配（防抖 400ms；仅在新增模式且用户未手改能力时预填）
import { resolveModelCatalog } from '@/api/settings'
let catalogTimer = null
function prefetchCatalog() {
  if (providerForm.id || providerForm.providerType !== 'chat') return
  const ref = (providerForm.modelName || '').trim()
  if (!ref) return
  clearTimeout(catalogTimer)
  catalogTimer = setTimeout(async () => {
    try {
      const hit = unwrap(await resolveModelCatalog(ref))
      if (hit && hit.matched && providerForm.capabilities.length === 1 && providerForm.capabilities[0] === 'text') {
        providerForm.capabilities = Array.isArray(hit.capabilities) ? hit.capabilities : ['text']
      }
    } catch (e) { /* 预填失败静默（不打断输入） */ }
  }, 400)
}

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

// ---- 模型服务配置 ----
const providers = ref([])
const providersLoading = ref(false)
const testingId = ref(null)
const actingId = ref(null)
const providerFormOpen = ref(false)
const providerSaving = ref(false)
const providerForm = reactive({
  id: null, name: '', providerType: 'chat', vendor: 'volcengine', baseUrl: '',
  apiSpecialKey: '', modelName: '', dimension: 2048, mode: 'multimodal',
  temperatureNum: 0.7, maxTokens: 1024, description: '', isActive: false,
  capabilities: ['text'], fallbackNames: []
})

// V2.24.0：能力徽标文案（复用 options 标签）
function capLabel(cap) {
  const opt = capabilityOptions.find(o => o.value === cap)
  return opt ? opt.label : cap
}

// V2.24.0：modelName 输入触发目录预填（防抖在 prefetchCatalog 内）
watch(() => providerForm.modelName, () => prefetchCatalog())

const VENDOR_PRESETS = [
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
  { value: 'openai', label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', group: '海外服务商' },
  { value: 'xai', label: 'xAI（Grok）', baseUrl: 'https://api.x.ai/v1', group: '海外服务商' },
  { value: 'mistral', label: 'Mistral AI', baseUrl: 'https://api.mistral.ai/v1', group: '海外服务商' },
  { value: 'groq', label: 'Groq', baseUrl: 'https://api.groq.com/openai/v1', group: '海外服务商' },
  { value: 'openrouter', label: 'OpenRouter', baseUrl: 'https://openrouter.ai/api/v1', group: '海外服务商' },
  { value: 'together', label: 'Together AI', baseUrl: 'https://api.together.xyz/v1', group: '海外服务商' },
  { value: 'fireworks', label: 'Fireworks AI', baseUrl: 'https://api.fireworks.ai/inference/v1', group: '海外服务商' },
  { value: 'nvidia', label: 'NVIDIA NIM', baseUrl: 'https://integrate.api.nvidia.com/v1', group: '海外服务商' },
  { value: 'ollama', label: 'Ollama（本地）', baseUrl: 'http://localhost:11434/v1', group: '本地与私有化' }
]

const vendorOptions = computed(() => {
  const groups = []
  for (const g of ['国内服务商', '海外服务商', '本地与私有化']) {
    groups.push({ label: g, options: VENDOR_PRESETS.filter(p => p.group === g).map(p => ({ value: p.value, label: p.label })) })
  }
  return groups
})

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
      isActive: !!row.isActive,
      capabilities: Array.isArray(row.capabilities) && row.capabilities.length ? [...row.capabilities] : ['text'],
      fallbackNames: Array.isArray(row.fallbackNames) ? [...row.fallbackNames] : []
    })
  } else {
    Object.assign(providerForm, {
      id: null, name: '', providerType: 'chat', vendor: 'volcengine', baseUrl: '',
      apiSpecialKey: '', modelName: '', dimension: 2048, mode: 'multimodal',
      temperatureNum: 0.7, maxTokens: 1024, description: '', isActive: false,
      capabilities: ['text']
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
      // V2.24.0：能力声明随保存落库（vision 校验读 DB）
      payload.capabilities = providerForm.capabilities.length ? providerForm.capabilities : ['text']
      // V2.24.0 R4：fallback 链随编辑保存
      payload.fallbackNames = providerForm.fallbackNames
    }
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

function removeProvider(row) {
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

onMounted(() => { loadProviders(); loadModels() })
</script>
