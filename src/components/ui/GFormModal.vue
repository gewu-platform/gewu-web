<template>
  <a-modal
    :open="open"
    :title="title"
    :width="width"
    :confirm-loading="loading"
    :ok-text="okText"
    :cancel-text="$t('common.cancel')"
    @cancel="$emit('update:open', false)"
    @ok="onOk"
  >
    <a-form class="g-form-modal" :label-col="{ style: { width: labelWidth } }" layout="horizontal">
      <a-form-item
        v-for="f in fields"
        :key="f.key"
        :label="f.label"
        :required="f.required"
        :extra="f.extra"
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
 * GFormModal — 标准表单弹窗（Phase 2b 表单标准化）：
 * labeled 字段（a-form）+ required 校验 + 类型化控件（input/password/number/textarea/select/switch）。
 *
 * 用法：v-model:open 控制显隐；v-model:value 绑定表单对象；
 * fields 定义字段；@ok 提交（父级做异步提交，失败时置 loading=false 并自行关闭）。
 */
import { reactive, computed, watch, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { message } from 'ant-design-vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  /** [{ key, label, type?, placeholder?, required?, options?, min?, max?, step?, rows?, mode?, extra?, disabled? }] */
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

const okTextResolved = computed(() => props.okText || t('common.save'))

watch(() => props.open, open => {
  if (open) Object.assign(draft, JSON.parse(JSON.stringify(props.value || {})))
})

function onOk() {
  for (const f of props.fields) {
    const v = draft[f.key]
    if (f.required && (v === undefined || v === null || v === '' ||
        (Array.isArray(v) && v.length === 0))) {
      message.warning(`${f.label} 不能为空`)
      return
    }
  }
  emit('update:value', { ...draft })
  emit('ok', { ...draft })
}
</script>
