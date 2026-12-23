<template>
  <section class="settings-section" id="section-skill">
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
        <GButton variant="secondary" size="lg" @click="applySkillDir">{{ $t('settings.skill.apply') }}</GButton>
        <GButton variant="secondary" size="lg" @click="loadSkillDir">{{ $t('settings.skill.refresh') }}</GButton>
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
</template>

<script setup>
// P2-b 拆分：公共 Skill 目录（自 SettingsView 迁出）
import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { message, Modal } from 'ant-design-vue'
import GButton from '@/components/ui/GButton.vue'
import { listSkills, rescanSkills, getSkillsDir, setSkillsDir } from '@/api/settings'

const { t } = useI18n()
void rescanSkills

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

onMounted(loadSkillDir)
</script>
