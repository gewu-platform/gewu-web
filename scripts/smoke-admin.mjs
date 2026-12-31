// 鍐掔儫澶嶆牳锛歛dmin 鐩稿叧椤甸潰閫愭寜閽?鑿滃崟鑷姩瀹¤
// 1) @click/@ok handler 鏄惁鍦ㄥ悓鏂囦欢瀹氫箟  2) $t('key') 鏄惁鍦?zh/en locale  3) router-link to 鏄惁鍦ㄨ矾鐢辫〃
import fs from 'fs'
import path from 'path'

const root = 'D:/projectMenu/gewu-web'
const files = [
  'src/views/admin/AdminLayout.vue', 'src/views/admin/AdminOverview.vue', 'src/views/admin/AdminSectionPage.vue',
  'src/views/admin/AdminSchedulesView.vue', 'src/views/admin/AdminBotView.vue',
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
  if (missingFn.length) { console.log(`${f}: 鏈畾涔?handler -> ${missingFn.join(', ')}`); issues++ }
  // i18n keys
  const keys = new Set()
  for (const m of src.matchAll(/\$t\('([^']+)'\)/g)) keys.add(m[1])
  for (const m of src.matchAll(/(?:t|i18n\.t)\('([^']+)'\)/g)) keys.add(m[1])
  const missing = []
  for (const k of keys) {
    const leaf = k.split('.').pop()
    if (!zh.includes(`'${leaf}'`) && !zh.includes(`"${leaf}"`)) missing.push(k)
  }
  if (missing.length) { console.log(`${f}: zh 鐤戜技缂哄け key -> ${missing.join(', ')}`); issues++ }
  // router-link targets
  for (const m of src.matchAll(/to="([^"]+)"/g)) {
    const to = m[1]
    if (to.startsWith('/')) {
      const tail = to.replace('/admin/', '').replace('/admin', '')
      const hit = routes.some(r => r === tail || r === to)
      if (!hit) { console.log(`${f}: router-link 鐩爣涓嶅湪璺敱琛?-> ${to}`); issues++ }
    }
  }
}
console.log(issues === 0 ? 'SMOKE OK: 鍏ㄩ儴閫氳繃' : `SMOKE ISSUES: ${issues}`)
