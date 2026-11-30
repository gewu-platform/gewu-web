// 临时脚本：校验 zh-CN 与 en-US 语言包键集合一致（仅查差异，不改动）
const fs = require('fs')
const path = require('path')

function loadKeys(file) {
  const src = fs.readFileSync(file, 'utf8')
  // 语言包为 JSON5-ish JS 模块：截取第一个 { 到最后一个 } 之间解析
  const start = src.indexOf('{')
  const end = src.lastIndexOf('}')
  // 语言包含尾逗号：先去除再 JSON 解析（只读校验，不改文件）
  const json = src.slice(start, end + 1).replace(/,\s*([}\]])/g, '$1')
  const obj = JSON.parse(json)
  const keys = []
  const walk = (o, prefix) => {
    for (const [k, v] of Object.entries(o)) {
      const p = prefix ? prefix + '.' + k : k
      if (v && typeof v === 'object') walk(v, p)
      else keys.push(p)
    }
  }
  walk(obj, '')
  return new Set(keys)
}

const dir = path.resolve(__dirname, '..', 'src', 'i18n', 'locales')
const zh = loadKeys(path.join(dir, 'zh-CN.js'))
const en = loadKeys(path.join(dir, 'en-US.js'))

const onlyZh = [...zh].filter(k => !en.has(k))
const onlyEn = [...en].filter(k => !zh.has(k))
console.log('zh keys:', zh.size, 'en keys:', en.size)
console.log('--- only in zh-CN ---')
onlyZh.forEach(k => console.log(k))
console.log('--- only in en-US ---')
onlyEn.forEach(k => console.log(k))
if (!onlyZh.length && !onlyEn.length) console.log('OK: key sets identical')
