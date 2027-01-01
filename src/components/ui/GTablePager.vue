<template>
  <div class="g-table-pager">
    <span class="g-table-pager__total">{{ $t('common.total') }}: {{ total }}</span>
    <div class="g-table-pager__nav">
      <span class="g-table-pager__label">{{ $t('common.perPage') }}</span>
      <a-select
        :value="pageSize"
        class="g-table-pager__size"
        :options="sizeOptions"
        @change="s => $emit('update:pageSize', s)"
      />
      <a-pagination
        :current="page"
        :page-size="pageSize"
        :total="total"
        size="small"
        @change="p => $emit('update:page', p)"
      />
    </div>
  </div>
</template>

<script setup>
/**
 * GTablePager — 表格分页脚标准件（V3.0.0，New API 式）：总计 + 每页行数 + 页码。
 * 受控组件：total/page/pageSize 由父级管理（客户端或服务端分页皆可）。
 */
defineProps({
  total: { type: Number, required: true },
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 10 }
})
defineEmits(['update:page', 'update:pageSize'])

const sizeOptions = [
  { label: '10', value: 10 },
  { label: '20', value: 20 },
  { label: '50', value: 50 },
  { label: '100', value: 100 }
]
</script>

<style scoped>
.g-table-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-1) 0;
  flex-wrap: wrap;
}
.g-table-pager__total { font-size: 12px; color: var(--text-500); }
.g-table-pager__nav { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
.g-table-pager__label { font-size: 12px; color: var(--text-500); }
.g-table-pager__size { width: 72px; }
</style>
