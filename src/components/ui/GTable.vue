<template>
  <div class="g-table" :class="{ 'g-table--compact': compact }">
    <!-- V3.0.1 B1.3：loading 时渲染 3 行骨架屏（列结构对齐），替代空表格体/纯文字 -->
    <div v-if="loading" class="g-table__skeleton" aria-busy="true" role="status">
      <table class="g-table__table">
        <thead>
          <tr>
            <th v-if="selectable" class="g-table__check"></th>
            <th v-for="col in columns" :key="col.key"
                :style="{ width: col.width || undefined, textAlign: col.align || undefined }">
              {{ col.title }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="i in 3" :key="`sk-${i}`">
            <td v-if="selectable" class="g-table__check"><a-skeleton-input active size="small" block /></td>
            <td v-for="col in columns" :key="col.key">
              <a-skeleton-input active size="small" block />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else-if="error" class="g-table__state g-table__state--error" role="alert">
      {{ error }}
      <GButton variant="ghost" size="sm" @click="$emit('retry')">{{ $t('common.retry') }}</GButton>
    </div>
    <div v-else-if="!rows.length" class="g-table__state">
      <GEmpty :title="emptyText || $t('empty.title')" />
    </div>
    <template v-else>
      <div class="g-table__scroll">
        <table class="g-table__table">
          <thead>
            <tr>
              <th v-if="selectable" class="g-table__check">
                <a-checkbox :checked="allChecked" @change="onToggleAll" :aria-label="$t('common.selectAll')" />
              </th>
              <th v-for="col in columns" :key="col.key"
                  :style="{ width: col.width || undefined, textAlign: col.align || undefined }">
                {{ col.title }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, ri) in displayRows" :key="rowKey ? row[rowKey] : ri"
                :class="{ 'g-table__row--selected': selectable && selectedKeys.includes(rowKey ? row[rowKey] : ri) }">
              <td v-if="selectable" class="g-table__check">
                <a-checkbox :checked="selectedKeys.includes(rowKey ? row[rowKey] : ri)"
                            @change="e => onToggleRow(rowKey ? row[rowKey] : ri, e)" :aria-label="$t('common.selectRow')" />
              </td>
              <td v-for="col in columns" :key="col.key" :style="{ textAlign: col.align || undefined, whiteSpace: col.nowrap ? 'nowrap' : undefined }">
                <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">{{ formatCell(row[col.key]) }}</slot>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- 分页脚（New API 式：总计 + 每页行数 + 页码）；total 传值=服务端分页，pageable=客户端分页 -->
      <GTablePager
        v-if="showPager"
        :total="pagerTotal"
        :page="pagerPage"
        :page-size="pagerSize"
        @update:page="onPageChange"
        @update:page-size="onSizeChange"
      />
    </template>
  </div>
</template>

<script setup>
/**
 * GTable — 列表标准件（Phase 0）：table-first 密度 + loading/empty/error 三态 + 可选批量选择。
 *
 * columns: [{ key, title, width?, align?, nowrap? }]；行内自定义用 #cell-<key> 插槽。
 * 分页（V3.0.0 UI 重构，New API 式页脚）：
 *   - 服务端分页：传 total（+可选 page/pageSize 受控）→ 翻页 emit('update:page'/'update:pageSize')，行不切片
 *   - 客户端分页：传 pageable → 组件内部切片，rows 传全量
 *   - 两者都不传：不分页（维持旧行为）
 * 旧 memory-table 家族逐步迁到此组件（治理页优先）。
 */
import { computed, ref, watch } from 'vue'
import GButton from './GButton.vue'
import GEmpty from './GEmpty.vue'
import GTablePager from './GTablePager.vue'

const props = defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, default: () => [] },
  rowKey: { type: String, default: 'id' },
  loading: { type: Boolean, default: false },
  // B1.3：loading 时渲染骨架屏；loadingText 已废弃（骨架屏替代纯文字），保留入参避免调用点报错
  loadingText: { type: String, default: '' },
  error: { type: String, default: '' },
  emptyText: { type: String, default: '' },
  compact: { type: Boolean, default: true },
  selectable: { type: Boolean, default: false },
  // V3.0.1 B1.1：正式批量选择 API（antd 风格受控）：{ selectedRowKeys: string[], onChange?(keys, rows) }
  rowSelection: { type: Object, default: null },
  selected: { type: Array, default: () => [] },
  // 客户端分页
  pageable: { type: Boolean, default: false },
  defaultPageSize: { type: Number, default: 10 },
  // 服务端分页（受控）
  total: { type: Number, default: undefined },
  page: { type: Number, default: undefined },
  pageSize: { type: Number, default: undefined }
})
const emit = defineEmits(['update:selected', 'selection-change', 'retry', 'update:page', 'update:pageSize'])

/** B1.1：批量选择统一入口 —— rowSelection 受控优先，兼容旧 selected v-model */
const selectedKeys = computed(() =>
  props.rowSelection ? (props.rowSelection.selectedRowKeys || []) : props.selected)

function commitSelection(keys) {
  const rows = props.rows.filter(r => keys.includes(r[props.rowKey]))
  if (props.rowSelection?.onChange) props.rowSelection.onChange(keys, rows)
  emit('update:selected', keys)
  emit('selection-change', rows)
}

function clearSelection() {
  commitSelection([])
}
defineExpose({ clearSelection })

const sizeOptions = [
  { label: '10', value: 10 },
  { label: '20', value: 20 },
  { label: '50', value: 50 },
  { label: '100', value: 100 }
]

// 客户端分页内部状态
const localPage = ref(1)
const localSize = ref(props.defaultPageSize)
watch(() => props.rows, () => { localPage.value = 1 })

const isServer = computed(() => props.total !== undefined)
const showPager = computed(() => isServer.value || (props.pageable && props.rows.length > 0))
const pagerTotal = computed(() => (isServer.value ? props.total : props.rows.length))
const pagerPage = computed(() => (isServer.value ? (props.page ?? 1) : localPage.value))
const pagerSize = computed(() => (isServer.value ? (props.pageSize ?? 10) : localSize.value))
const pagerPages = computed(() => Math.max(1, Math.ceil(pagerTotal.value / Math.max(1, pagerSize.value))))

const displayRows = computed(() => {
  if (!props.pageable || isServer.value) return props.rows
  const start = (localPage.value - 1) * localSize.value
  return props.rows.slice(start, start + localSize.value)
})

function onPageChange(p) {
  if (isServer.value) emit('update:page', p)
  else localPage.value = p
}
function onSizeChange(s) {
  if (isServer.value) emit('update:pageSize', s)
  else { localSize.value = s; localPage.value = 1 }
}

/** Phase 2b 修正：数组不再渲染成 JSON 字符串（如 roles "[]"），空数组显示 '-' */
function formatCell(v) {
  if (v === null || v === undefined || v === '') return '-'
  if (Array.isArray(v)) return v.length ? v.join('、') : '-'
  return v
}

const allChecked = computed(() =>
  props.selectable && props.rows.length > 0
  && props.rows.every(r => selectedKeys.value.includes(r[props.rowKey])))

function onToggleAll(e) {
  commitSelection(e.target.checked ? props.rows.map(r => r[props.rowKey]) : [])
}

function onToggleRow(key, e) {
  const next = new Set(selectedKeys.value)
  if (e.target.checked) next.add(key)
  else next.delete(key)
  commitSelection([...next])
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
/* B1.3：骨架屏容器与真实表格同一布局 */
.g-table__skeleton { width: 100%; overflow-x: auto; }
.g-table__skeleton td { padding: 10px 12px; border-bottom: 1px solid var(--border-low); }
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
