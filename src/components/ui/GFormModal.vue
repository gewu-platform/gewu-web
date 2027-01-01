<template>
  <a-modal
    :open="open"
    :title="title"
    :width="width"
    :confirm-loading="loading"
    :ok-text="okTextResolved"
    :cancel-text="$t('common.cancel')"
    @cancel="$emit('update:open', false)"
    @ok="onOk"
  >
    <a-form
      ref="formRef"
      class="g-form-modal"
      :model="draft"
      :label-col="{ style: { width: labelWidth } }"
      layout="horizontal"
    >
      <a-form-item
        v-for="f in fields"
        :key="f.key"
        :label="f.label"
        :name="f.key"
        :required="f.required"
        :extra="f.extra"
        :rules="rulesFor(f)"
      >
        <a-input
          v-if="!f.type || f.type === 'input'"
          v-model:value="draft[f.key]"
          :placeholder="f.placeholder"
          :disabled="f.disabled"
          allow-clear
        />
        <a-input-password
          v-else-if="f.type === 'password'"
          v-model:value="draft[f.key]"
          :placeholder="f.placeholder"
        />
        <a-input-number
          v-else-if="f.type === 'number'"
          v-model:value="draft[f.key]"
          :placeholder="f.placeholder"
          :min="f.min"
          :max="f.max"
          :step="f.step"
          style="width: 100%"
        />
        <a-textarea
          v-else-if="f.type === 'textarea'"
          v-model:value="draft[f.key]"
          :placeholder="f.placeholder"
          :rows="f.rows || 3"
        />
        <a-select
          v-else-if="f.type === 'select'"
          v-model:value="draft[f.key]"
          :placeholder="f.placeholder"
          :options="f.options || []"
          :mode="f.mode || undefined"
          style="width: 100%"
        />
        <a-switch
          v-else-if="f.type === 'switch'"
          v-model:checked="draft[f.key]"
        />
      </a-form-item>
      <slot />
    </a-form>
  </a-modal>
</template>

<script setup>
/**
 * GFormModal — 标准表单弹窗（Phase 2b 表单标准化 / V3.0.1 B1.2 内联校验升级）：
 * labeled 字段（a-form）+ 类型化控件（input/password/number/textarea/select/switch）。
 *
 * 用法：v-model:open 控制显隐；v-model:value 绑定表单对象；
 * fields 定义字段；@ok 提交（父级做异步提交，失败时置 loading=false 并自行关闭）。
 *
 * B1.2 内联校验：
 *   - fields 支持 rules 属性（数组，透传 a-form-item rules）
 *   - required: true 自动生成默认 inline rule（trigger blur，文案走词典 common.required）
 *   - 提交前 formRef.validate() 内联报错，不再 toast-only；服务端错误仍由父级 toast
 */
import { reactive, computed, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  /** [{ key, label, type?, placeholder?, required?, rules?, options?, min?, max?, step?, rows?, mode?, extra?, disabled? }] */
  fields: { type: Array, required: true },
  value: { type: Object, default: () => ({}) },
  width: { type: [String, Number], default: 520 },
  labelWidth: { type: String, default: '128px' },
  okText: { type: String, default: '' },
  loading: { type: Boolean, default: false }
})
const emit = defineEmits(['update:open', 'update:value', 'ok'])

const { t } = useI18n()
const draft = reactive({ ...props.value })
const submitting = ref(false)
const formRef = ref(null)

const okTextResolved = computed(() => props.okText || t('common.save'))

/** 字段校验规则：显式 rules 优先；required 自动补默认 inline rule（blur 触发，文案走词典） */
function rulesFor(f) {
  const rules = Array.isArray(f.rules) ? [...f.rules] : []
  const hasRequired = rules.some(r => r && r.required)
  if (f.required && !hasRequired) {
    rules.unshift({
      required: true,
      trigger: 'blur',
      // 多选 select 需数组类型校验；switch 布尔无需 required
      ...(f.type === 'select' && f.mode ? { type: 'array' } : {}),
      message: t('common.required', { field: f.label })
    })
  }
  return rules.length ? rules : undefined
}

watch(() => props.open, open => {
  if (open) {
    Object.assign(draft, JSON.parse(JSON.stringify(props.value || {})))
    // 重新打开时清空上一次的内联校验错误
    nextTick(() => formRef.value?.clearValidate())
  }
})

async function onOk() {
  // B1.2：提交前内联校验（不再依赖 toast-only）
  try {
    await formRef.value?.validate()
  } catch {
    return // 校验失败：错误已内联展示在字段下方
  }
  emit('update:value', { ...draft })
  emit('ok', { ...draft })
}
</script>
