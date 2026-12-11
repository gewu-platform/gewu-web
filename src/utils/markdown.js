/**
 * 统一 Markdown 渲染（P0/sec-02：XSS 防线单点收敛）
 *
 * 所有模型输出/知识库内容渲染前必须经过本模块——marked 只负责解析，
 * DOMPurify 负责 HTML 净化（剥离 script/onerror 等活动内容）。
 * 任何视图不得直接 `v-html="marked.parse(...)"`。
 */
import { marked } from 'marked'
import DOMPurify from 'dompurify'

marked.setOptions({ breaks: true, gfm: true })

// 允许常见文档标签，剥离事件属性与 script/style/iframe；链接强制 rel 安全属性
const PURIFY_CONFIG = {
  ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'target', 'colspan', 'rowspan', 'start'],
  ADD_ATTR: ['target'],
  FORBID_TAGS: ['style', 'script', 'iframe', 'object', 'embed', 'form'],
  FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur']
}

function sanitize(html) {
  return DOMPurify.sanitize(html, PURIFY_CONFIG)
}

/**
 * 渲染 Markdown 为净化后的 HTML（对话/Agent/引用内容统一入口）
 */
export function renderMarkdown(content) {
  return sanitize(marked.parse(content || '', { breaks: true, gfm: true }))
}

/**
 * 渲染纯文本片段（默认配置，Prompt 预览等场景）
 */
export function renderMarkdownPlain(text) {
  return sanitize(marked.parse(text || ''))
}

/**
 * 外部链接安全加固：target=_blank 时补 rel=noopener noreferrer
 * （DOMPurify ADD_ATTR target 后由本函数统一补 rel）
 */
export function hardenLinks(container) {
  if (!container) return
  container.querySelectorAll('a[target="_blank"]').forEach(a => {
    a.setAttribute('rel', 'noopener noreferrer')
  })
}
