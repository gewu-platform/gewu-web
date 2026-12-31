// 閸愭帞鍎径宥嗙壋閿涙瓫dmin 閻╃鍙фい鐢告桨闁劖瀵滈柦?閼挎粌宕熼懛顏勫З鐎孤ゎ吀
// 1) @click/@ok handler 閺勵垰鎯侀崷銊ユ倱閺傚洣娆㈢€规矮绠? 2) $t('key') 閺勵垰鎯侀崷?zh/en locale  3) router-link to 目标是否在路由表
import fs from 'fs'
import path from 'path'

const root = 'D:/projectMenu/gewu-web'
const files = [
  'src/views/admin/AdminLayout.vue', 'src/views/admin/AdminOverview.vue', 'src/views/admin/AdminSectionPage.vue',
  'src/views/admin/AdminSchedulesView.vue', 'src/views/admin/AdminBotView.vue',
  'src/views/admin/UserAccountsView.vue', 'src/views/admin/TenantManagementView.vue', 'src/views/admin/TenantConsoleLayout.vue',
  'src/views/admin/AgentToolsView.vue', 'src/views/admin/AgentApprovalsView.vue',
  'src/components/settings/SectionModel.vue', 'src/components/settings/SectionMembers.vue',
  'src/components/settings/SectionRoles.vue', 'src/components/settings/SectionGrant.vue',
  'src/components/settings/SectionAudit.vue', 'src/components/settings/SectionEnterprise.vue'
]
const zh = fs.readFileSync(path.join(root, 'src/i18n/locales/zh-CN.js'), 'utf8')
const en = fs.readFileSync(path.join(root, 'src/i18n/locales/en-US.js'), 'utf8')
const routerSrc = fs.readFileSync(path.join(root, 'src/router/index.js'), 'utf8')
const routes = [...routerSrc.matchAll(/path:\s*'([^']+)'/g)].map(m => m[1])

let issues = 0
for (const f of files) {
  const p = path.join(root, f)
  if (!fs.existsSync(p)) { console.log('MISSING FILE', f); issues++; continue }
  const src = fs.readFileSync(p, 'utf8')
  // handlers
  const handlers = new Set()
  for (const m of src.matchAll(/@(?:click|ok)(?:\.[\w.]+)?="(\w+)\(/g)) handlers.add(m[1])
  const missingFn = [...handlers].filter(h =>
    !new RegExp(`function\\s+${h}\\b`).test(src) &&
    !new RegExp(`const\\s+${h}\\s*=`).test(src) &&
    !new RegExp(`\\b${h}\\s*=`).test(src))
  if (missingFn.length) { console.log(`${f}: 閺堫亜鐣炬稊?handler -> ${missingFn.join(', ')}`); issues++ }
  // i18n keys
  const keys = new Set()
  for (const m of src.matchAll(/\$t\('([^']+)'\)/g)) keys.add(m[1])
  for (const m of src.matchAll(/(?:t|i18n\.t)\('([^']+)'\)/g)) keys.add(m[1])
  const missing = []
  for (const k of keys) {
    const leaf = k.split('.').pop()
    if (!zh.includes(`'${leaf}'`) && !zh.includes(`"${leaf}"`)) missing.push(k)
  }
  if (missing.length) { console.log(`${f}: zh 閻ゆ垳鎶€缂傚搫銇?key -> ${missing.join(', ')}`); issues++ }
  // router-link targets
  for (const m of src.matchAll(/to="([^"]+)"/g)) {
    const to = m[1]
    if (to.startsWith('/')) {
      const tail = to.replace('/admin/', '').replace('/admin', '')
      const hit = routes.some(r => r === tail || r === to)
      if (!hit) { console.log(`${f}: router-link 閻╊喗鐖ｆ稉宥呮躬鐠侯垳鏁辩悰?-> ${to}`); issues++ }
    }
  }
}
console.log(issues === 0 ? 'SMOKE OK: 閸忋劑鍎撮柅姘崇箖' : `SMOKE ISSUES: ${issues}`)
