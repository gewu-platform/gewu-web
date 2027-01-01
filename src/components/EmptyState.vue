<template>
  <GEmpty :title="title" :desc="desc">
    <template #icon>
      <slot name="icon">
        <!-- 字符串图标名 → 仓内 Feather 体系（24 网格 / 2px stroke，无 emoji） -->
        <svg v-if="paths" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             :stroke-width="iconStroke" stroke-linecap="round" stroke-linejoin="round">
          <component :is="el.tag" v-for="(el, i) in paths" :key="i" v-bind="el.attrs" />
        </svg>
        <!-- SVG 组件（如 DocIcon） -->
        <component :is="resolvedIcon" v-else-if="resolvedIcon" v-bind="iconProps" />
      </slot>
    </template>
    <template v-if="hasAction" #action>
      <slot name="action">
        <GButton variant="primary" size="sm" @click="$emit('action')">{{ action }}</GButton>
      </slot>
    </template>
  </GEmpty>
</template>

<script setup>
/**
 * EmptyState — 统一空态入口（UI 重构 T4）
 *
 * 在 GEmpty（视觉/令牌/动效单源）之上补齐 API：
 *   icon     — Feather 图标名（'inbox' | 'search' | 'chart' | 'file-text' | 'grid' | 'shield'）
 *              或 SVG 组件（如 DocIcon）；缺省 'inbox'。禁止 emoji。
 *   iconProps— 透传给 SVG 组件的属性（如 DocIcon 的 variant）。
 *   title    — 主标题（走 i18n）。
 *   desc     — 一句话说明（走 i18n）。
 *   action   — 可选主行动按钮文案；点击 emit('action')。自定义按钮用 #action 插槽。
 *
 * 文案规范：新增 key 一律放 i18n `empty.*` 命名空间。
 */
import { computed, useSlots } from 'vue'
import GEmpty from './ui/GEmpty.vue'
import GButton from './ui/GButton.vue'

const props = defineProps({
  icon: { type: [String, Object, Function], default: 'inbox' },
  iconProps: { type: Object, default: null },
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
  action: { type: String, default: '' }
})
defineEmits(['action'])

// Feather 体系内置图标集（与 DocIcon 同源规范：24 网格、stroke 2、round cap）
const FEATHER_ICONS = {
  inbox: [
    ['polyline', { points: '22 12 16 12 14 15 10 15 8 12 2 12' }],
    ['path', { d: 'M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z' }]
  ],
  search: [
    ['circle', { cx: 11, cy: 11, r: 8 }],
    ['line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 }]
  ],
  chart: [
    ['line', { x1: 18, y1: 20, x2: 18, y2: 10 }],
    ['line', { x1: 12, y1: 20, x2: 12, y2: 4 }],
    ['line', { x1: 6, y1: 20, x2: 6, y2: 14 }]
  ],
  'file-text': [
    ['path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }],
    ['polyline', { points: '14 2 14 8 20 8' }],
    ['line', { x1: 16, y1: 13, x2: 8, y2: 13 }],
    ['line', { x1: 16, y1: 17, x2: 8, y2: 17 }]
  ],
  grid: [
    ['rect', { x: 3, y: 3, width: 7, height: 7 }],
    ['rect', { x: 14, y: 3, width: 7, height: 7 }],
    ['rect', { x: 14, y: 14, width: 7, height: 7 }],
    ['rect', { x: 3, y: 14, width: 7, height: 7 }]
  ],
  shield: [
    ['path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' }]
  ]
}

const isName = computed(() => typeof props.icon === 'string')
const paths = computed(() => (isName.value ? FEATHER_ICONS[props.icon] || FEATHER_ICONS.inbox : null))
const resolvedIcon = computed(() => (isName.value ? null : props.icon))
const iconStroke = computed(() => (props.iconProps && props.iconProps.strokeWidth) || 2)

const slots = useSlots()
const hasAction = computed(() => !!props.action || !!slots.action)
</script>
