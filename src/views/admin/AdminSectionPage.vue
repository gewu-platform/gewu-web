<template>
  <component :is="section" :show-user-models="showUserModels" :only="only" />
</template>

<script setup>
/**
 * AdminSectionPage — 控制台分区页壳（Phase 1）：把既有 settings 分区组件
 * （SectionMembers/SectionRoles/SectionEnterprise/SectionGrant/SectionAudit/SectionModel）
 * 挂入 /admin 骨架；后续 Phase 2 各分区按模块拆成独立页。
 */
defineProps({
  section: { type: Object, required: true },
  showUserModels: { type: Boolean, default: true },
  only: { type: String, default: 'all' }
})
</script>
