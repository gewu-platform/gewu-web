<template>
  <div class="g-table" :class="{ 'g-table--compact': compact }">
    <div v-if="loading" class="g-table__state" role="status">{{ loadingText || '加载中…' }}</div>
    <div v-else-if="error" class="g-table__state g-table__state--error" role="alert">
      {{ error }}
      <GButton variant="ghost" size="sm" @click="$emit('retry')">重试</GButton>
    </div>
    <div v-else-if="!rows.length" class="g-table__state">
      <GEmpty :title="emptyText || '暂无数据'" />
    </div>
    <div v-else class="g-table__scroll">
      <table class="g-table__table">
        <thead>
          <tr>
            <th v-if="selectable" class="g-table__check">
              <a-checkbox :checked="allChecked" @change="onToggleAll" aria-label="全选" />
            </th>
            <th v-for="col in columns" :key="col.key"
                :style="{ width: col.width || undefined, textAlign: col.align || undefined }">
              {{ col.title }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, ri) in rows" :key="rowKey ? row[rowKey] : ri"
              :class="{ 'g-table__row--selected': selectable && selected.includes(rowKey ? row[rowKey] : ri) }">
            <td v-if="selectable" class="g-table__check">
              <a-checkbox :checked="selected.includes(rowKey ? row[rowKey] : ri)"
                          @change="e => onToggleRow(rowKey ? row[rowKey] : ri, e)" :aria-label="'选择行'" />
            </td>
            <td v-for="col in columns" :key="col.key" :style="{ textAlign: col.align || undefined, whiteSpace: col.nowrap ? 'nowrap' : undefined }">
              <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">{{ formatCell(row[col.key]) }}</slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
/**
 * GTable — 列表标准件（Phase 0）：table-first 密度 + loading/empty/error 三态 + 可选批量选择。
 *
 * columns: [{ key, title, width?, align? }]；行内自定义用 #cell-<key> 插槽。
 * 旧 memory-table 家族逐步迁到此组件（治理页优先）。
 */
import { computed } from 'vue'
import GButton from './GButton.vue'
import GEmpty from './GEmpty.vue'

const props = defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, default: () => [] },
  rowKey: { type: String, default: 'id' },
  loading: { type: Boolean, default: false },
  loadingText: { type: String, default: '' },
  error: { type: String, default: '' },
  emptyText: { type: String, default: '' },
  compact: { type: Boolean, default: true },
  selectable: { type: Boolean, default: false },
  selected: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:selected', 'retry'])

/** Phase 2b 修正：数组不再渲染成 JSON 字符串（如 roles "[]"），空数组显示 '-' */
function formatCell(v) {
  if (v === null || v === undefined || v === '') return '-'
  if (Array.isArray(v)) return v.length ? v.join('、') : '-'
  return v
}

const allChecked = computed(() =>
  props.selectable && props.rows.length > 0
  && props.rows.every(r => props.selected.includes(r[props.rowKey])))

function onToggleAll(e) {
  if (e.target.checked) {
    emit('update:selected', props.rows.map(r => r[props.rowKey]))
  } else {
    emit('update:selected', [])
  }
}

function onToggleRow(key, e) {
  const next = new Set(props.selected)
  if (e.target.checked) next.add(key)
  else next.delete(key)
  emit('update:selected', [...next])
}
</script>

<style scoped>
.g-table { width: 100%; min-width: 0; }
.g-table__scroll { overflow-x: auto; }
.g-table__table { width: 100%; border-collapse: collapse; font-size: var(--text-sm, 13px); }
.g-table__table th {
  text-align: left;
  font-weight: 500;
  color: var(--text-500);
  padding: 8px 12px;
  border-bottom: 1px solid var(--border-color);
  white-space: nowrap;
  font-size: 12px;
}
.g-table__table td {
  padding: 8px 12px;
  border-bottom: 1px solid var(--border-low);
  color: var(--text-800);
  vertical-align: middle;
}
.g-table--compact .g-table__table td { padding: 6px 12px; }
.g-table__row--selected { background: var(--accent-a1); }
.g-table__check { width: 36px; }
.g-table__state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-8, 32px) var(--space-4);
  color: var(--text-500);
  font-size: var(--text-sm, 13px);
}
.g-table__state--error { color: var(--danger-text, var(--danger)); }
</style>
