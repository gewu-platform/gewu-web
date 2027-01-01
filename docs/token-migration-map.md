# 令牌迁移映射表（UI 重构方案 T5 前置）

- 日期：2027-01-01
- 分支：`enterprise`（工作区，未做任何提交）
- 范围：全仓 `src/`，**排除 `src/design/`**（令牌源文件本身）；品牌 SVG（`src/assets/brand/*.svg`）为品牌资产，字面量有意保留，不在迁移范围（共 60 处 hex，本文档仅登记不计入迁移批次）。
- 令牌源：`src/design/tokens.css`（CSS 层）、`src/design/palette.js`（JS 层）。

---

## 1. 扫描方法与总数统计

### 1.1 扫描命令原文（git grep，POSIX ERE，跨平台可复现）

```bash
# A. hex 色值字面量（含 var() 回退值）
git grep -nE "#[0-9a-fA-F]{3,8}\b" -- "src" ":(exclude)src/design" ":(exclude)src/assets"

# B. rgba()/rgb() 字面量（排除 var() 引用与 rgb 三元组变量引用）
#    PowerShell：
git grep -nE "rgba?\(" -- "src" ":(exclude)src/design" ":(exclude)src/assets" |
  Where-Object { $_ -notmatch "var\(--" -and $_ -notmatch "rgba\(var\(--" }
#    Linux 等价：
# git grep -nE "rgba?\(" -- "src" ":(exclude)src/design" ":(exclude)src/assets" |
#   grep -Ev 'var\(--' | grep -Ev 'rgba\(var\(--'

# C. px 字号
git grep -nE "font-size:\s*[0-9.]+px" -- "src" ":(exclude)src/design"
```

> 注意：git grep 为 POSIX 正则，`\d` 无效，必须写 `[0-9]`。

### 1.2 色值总数（本次口径）

| 口径 | 处数 | 说明 |
|---|---|---|
| hex 字面量（含 var() 回退） | 44 | 其中**真硬编码** 8 处（含 1 处注释提及，实际待改 7 处）；var() 回退 36 处 |
| rgba()/rgb() 真硬编码 | 21 | 不含 `rgba(var(--xxx-rgb), α)` 这类已令牌化引用 |
| **合计（迁移对象）** | **65** | 本表逐条清单口径 |

### 1.3 色值按文件分组计数

| 文件 | hex（含回退） | rgba 硬编码 | 小计 |
|---|---|---|---|
| src/App.vue | 10 | 0 | 10 |
| src/components/AuthModal.vue | 4 | 1 | 5 |
| src/components/chat/SessionSidebar.vue | 1 | 0 | 1 |
| src/components/ui/GButton.vue | 2 | 0 | 2 |
| src/components/ui/GFilterBar.vue | 0 | 1 | 1 |
| src/components/ui/GStatusTag.vue | 0 | 3 | 3 |
| src/views/AgentView.vue | 5 | 0 | 5 |
| src/views/ChatView.vue | 7 | 2 | 9 |
| src/views/KnowledgeView.vue | 6 | 3 | 9 |
| src/views/ModelView.vue | 1 | 1 | 2 |
| src/views/MonitorView.vue | 4 | 1 | 5 |
| src/views/PromptView.vue | 1 | 1 | 2 |
| src/views/settings/settings.css | 2 | 5 | 7 |
| src/views/admin/AdminLayout.vue | 0 | 2 | 2 |
| src/views/admin/TenantConsoleLayout.vue | 0 | 1 | 1 |
| src/views/admin/TenantOverview.vue | 0 | 1 | 1 |
| **合计** | **44** | **21** | **65** |

### 1.4 px 字号总数（本次口径）

**86 处**，按文件分组：

| 文件 | 处数 | | 文件 | 处数 |
|---|---|---|---|---|
| src/views/admin/AdminLayout.vue | 12 | | src/components/ui/GStatCard.vue | 3 |
| src/views/admin/TenantOverview.vue | 8 | | src/components/chat/EvidencePanel.vue | 3 |
| src/views/AgentView.vue | 8 | | src/components/chat/RunCard.vue | 3 |
| src/views/admin/AdminOverview.vue | 7 | | src/components/settings/SectionMembers.vue | 2 |
| src/components/chat/CitationIndex.vue | 5 | | src/components/ui/GFormSection.vue | 2 |
| src/views/admin/TenantConsoleLayout.vue | 5 | | src/components/ui/GTablePager.vue | 2 |
| src/components/settings/SectionEnterprise.vue | 1 | | src/components/agent/ReasoningTimeline.vue | 2 |
| src/components/chat/SessionStrip.vue | 1 | | src/components/chat/ChatWelcome.vue | 2 |
| src/components/chat/SubagentRunGroup.vue | 1 | | src/components/ui/GFilterBar.vue | 1 |
| src/components/ui/GPageHeader.vue | 1 | | src/components/ui/GStatusTag.vue | 1 |
| src/components/ui/GTable.vue | 1 | | src/views/ChatView.vue | 1 |
| src/views/KnowledgeView.vue | 1 | | src/views/ModelView.vue | 1 |
| src/views/MonitorView.vue | 2 | | src/views/PromptView.vue | 1 |
| src/views/admin/AdminBotView.vue | 1 | | src/views/admin/AgentApprovalsView.vue | 1 |
| src/views/admin/AgentToolsView.vue | 2 | | src/views/admin/TenantManagementView.vue | 1 |
| src/views/admin/UserAccountsView.vue | 2 | | src/views/settings/settings.css | 2 |
| **合计** | | | | **86** |

### 1.5 与 51/64 基准的差异核对

| 基准 | 本次扫描 | 差异原因（按可能性） |
|---|---|---|
| 色值 51 处 | 65 处（全字面量口径）/ 29 处（仅真硬编码：hex 真硬编码 8 + rgba 21） | ① 是否把 var() 回退值计入（36 处，计入与否落在 29~65 区间，51 无法用单一口径精确复现）；② 是否包含品牌 SVG（src/assets 60 处，本表有意排除）；③ 注释中的色值 1 处；④ 基准可能出自更早快照（此后 G* 组件迁移已消化部分）或按「唯一色值数」统计 |
| px 字号 64 处 | 86 处（含小数 px）/ 68 处（仅整数 px） | ① 小数 px（11.5/12.5/13.5 共 18 处）是否计入（整数口径 68，最接近 64）；② 基准可能只覆盖部分目录或为更早快照 |

**结论**：本次 T5 批次划分以下文的 65/86 全量清单为准；review 时请确认基准口径，若基准另有隐藏排除项（如目录级），可在批次表上直接划掉对应行，不影响映射关系本身。

---

## 2. 色值逐条清单（65 处）

图例：上下文 = 背景 / 文字 / 边框 / 阴影 / JS。标 **[新令牌]** 的为 tokens.css 现有令牌无法覆盖、建议新增的项（亮暗成对建议值见 2.3）。

### 2.1 真硬编码（无令牌引用，迁移主目标，16 处）

| 文件:行号 | 硬编码值 | 上下文 | 建议映射 |
|---|---|---|---|
| src/App.vue:226 | `#3370FF` | JS（antd themeConfig colorPrimary） | 改从 `design/palette.js` 导入 `COLORS.brand`（JS 层唯一色源，= --accent-600） |
| src/App.vue:227 | `#3370FF` | JS（colorInfo） | 同上 `COLORS.brand` |
| src/App.vue:228 | `#12B76A` | JS（colorSuccess） | `COLORS.green`（= --success） |
| src/App.vue:229 | `#F79009` | JS（colorWarning） | `COLORS.amber`（= --warning） |
| src/App.vue:230 | `#D92D20` | JS（colorError） | `COLORS.red`（= --danger） |
| src/components/AuthModal.vue:503 | `#fff` | 边框（头像白色描边） | `var(--paper)` |
| src/components/ui/GButton.vue:121 | `#B42318`（作为回退） | 背景（danger 按钮 hover） | 令牌 `--danger-hover` **亮色块未定义**（暗色已有 #F87171）：建议 :root 补 `--danger-hover: #B42318`，然后删回退 |
| src/components/ui/GButton.vue:136 | `#0E9F5B`（作为回退） | 背景（success 按钮 hover） | **[新令牌] --success-hover**：亮 `#0E9F5B` / 暗建议 `#34D399`（待设计复核），删回退 |
| src/views/settings/settings.css:871 | `rgba(82, 196, 26, 0.15)` | 背景（成功提示底） | `rgba(var(--success-rgb), 0.15)`（#52C41A→#12B76A 微移，视觉复核） |
| src/views/settings/settings.css:872 | `#52c41a` | 文字（成功提示） | `var(--success)`（同上微移复核） |
| src/views/ChatView.vue:1313 | `rgba(63, 185, 80, 0.5)` | 阴影（在线指示灯辉光） | `rgba(var(--success-rgb), 0.5)` |
| src/views/KnowledgeView.vue:1130 | `rgba(229, 72, 77, 0.1)` | 背景（danger 态底） | `rgba(var(--danger-rgb), 0.1)`（#E5484D→#D92D20 微移复核） |
| src/views/KnowledgeView.vue:1249 | `rgba(59, 130, 246, 0.1)` | 背景（docx 文件图标底） | `var(--accent-a1)`（#3B82F6→#3370FF 微移复核） |
| src/views/KnowledgeView.vue:1251 | `rgba(100, 116, 139, 0.12)` | 背景（txt 文件图标底） | **[新令牌] --text-500-rgb: 102, 112, 133** → `rgba(var(--text-500-rgb), 0.12)` |
| src/views/PromptView.vue:741 | `rgba(241, 245, 249, 0.8)` | 背景（浮层毛玻璃底） | **[新令牌] --bg-glass**：亮 `rgba(241,245,249,0.8)` / 暗 `rgba(18,25,38,0.8)`（待复核）；或降级 `var(--bg-tertiary)` |
| src/views/ModelView.vue:213 | `rgba(255,255,255,0.2)` | 边框（spinner 环） | **[新令牌] --spinner-ring**（见 2.3；0.2/0.3 两档可先并一档复核） |

### 2.2 rgba 硬编码——企业化域（Admin/Tenant，5 处）

| 文件:行号 | 硬编码值 | 上下文 | 建议映射 |
|---|---|---|---|
| src/views/admin/AdminLayout.vue:369 | `rgba(217, 119, 6, 0.1)` | 背景（警示条底） | `rgba(var(--warning-rgb), 0.1)`（#D97706→#F79009 色相微移，视觉复核） |
| src/views/admin/AdminLayout.vue:370 | `rgba(217, 119, 6, 0.35)` | 边框（警示条描边） | `rgba(var(--warning-rgb), 0.35)`（同上） |
| src/views/admin/TenantConsoleLayout.vue:157 | `rgba(253, 230, 138, 0.14)` | 背景（警示条底） | `rgba(var(--warning-rgb), 0.14)`（#FDE68A→#F79009 微移复核） |
| src/views/admin/TenantOverview.vue:125 | `rgba(15, 23, 42, 0.06)` | 阴影（模块卡 hover） | 归档 `--shadow-2`（或 `--shadow-color-soft` 0.05 近似） |
| src/components/AuthModal.vue:554 | `rgba(255, 255, 255, 0.3)` | 边框（spinner 环） | **[新令牌] --spinner-ring** |

### 2.3 rgba 硬编码——其余（settings 域与基础组件，5 处）

| 文件:行号 | 硬编码值 | 上下文 | 建议映射 |
|---|---|---|---|
| src/components/ui/GStatusTag.vue:30 | `rgba(18, 183, 106, 0.12)` | 背景（success 标签底） | `rgba(var(--success-rgb), 0.12)` |
| src/components/ui/GStatusTag.vue:31 | `rgba(247, 144, 9, 0.14)` | 背景（warning 标签底） | `rgba(var(--warning-rgb), 0.14)` |
| src/components/ui/GStatusTag.vue:32 | `rgba(217, 45, 32, 0.12)` | 背景（danger 标签底） | `rgba(var(--danger-rgb), 0.12)` |
| src/components/ui/GFilterBar.vue:54 | `rgba(15, 23, 42, 0.04)` | 阴影（过滤条） | **[新令牌] --shadow-color-faint**：亮 `rgba(15,23,42,0.04)` / 暗 `rgba(0,0,0,0.25)`；或归档 `--shadow-1` |
| src/views/settings/settings.css:295 | `rgba(0, 0, 0, 0.05)` | 边框（分隔线） | `var(--border-low)`（暗色自动翻转，微移复核） |
| src/views/settings/settings.css:417 | `rgba(100, 116, 139, 0.1)` | 背景 | `rgba(var(--text-500-rgb), 0.1)`（依赖新增 --text-500-rgb）或 `var(--surface-inset)` |
| src/views/settings/settings.css:568 | `rgba(128, 128, 128, 0.22)` | 边框（虚线分隔） | `var(--border-base)` |
| src/views/settings/settings.css:599 | `rgba(128, 128, 128, 0.35)` | 边框 | `var(--border-high)` |

### 2.4 var() 回退值字面量（36 处，低优先级：令牌已引用，仅清理回退 / 校正不一致回退）

| 文件:行号 | 回退值 | 上下文 | 建议 |
|---|---|---|---|
| src/App.vue:554 | `#FFFFFF` | 文字 | 删回退 |
| src/App.vue:687 | `#FFFFFF` | 文字 | 删回退 |
| src/App.vue:743 | `#FEE2E2` | 背景（danger 态底） | 删回退；注意回退值 ≠ 令牌真值 `#FEF3F2`，删除后以令牌为准（视觉复核） |
| src/App.vue:755 | `#FFFFFF` | 文字 | 删回退 |
| src/App.vue:766 | `#FFFFFF` | 文字 | 删回退 |
| src/components/AuthModal.vue:424 | `#CBD5E1` | 文字（图标色） | 删回退 |
| src/components/AuthModal.vue:527 | `#FFFFFF` | 文字（spinner） | 删回退 |
| src/components/AuthModal.vue:555 | `#FFFFFF` | 边框（spinner 环头） | 删回退 |
| src/components/chat/SessionSidebar.vue:403 | `#fff` | 背景 | 删回退 |
| src/views/AgentView.vue:1476 | `#FFFFFF` | 文字 | 删回退 |
| src/views/AgentView.vue:1559 | `#3370ff` | 文字（accent 链接） | 删回退 |
| src/views/AgentView.vue:1561 | `#eee` | 边框 | 删回退 |
| src/views/AgentView.vue:1579 | `#fff` | 背景 | 删回退 |
| src/views/AgentView.vue:1656 | `#AD6800` | 文字（warning 强调） | 删回退 |
| src/views/ChatView.vue:1290 | `#D29922` | 描边（曲线 lvl-warn） | 删回退；**回退值与令牌真值 `#AD6800` 不一致**，需复核该处本意 |
| src/views/ChatView.vue:1324 | `#fff` | 背景 | 删回退 |
| src/views/ChatView.vue:1377 | `#D29922` | 背景（lvl-warn 标记） | 删回退（同 1290） |
| src/views/ChatView.vue:1584 | `#0000EE` | 注释（非样式值） | 无需迁移；建议改写注释措辞避免扫描误报 |
| src/views/ChatView.vue:1732 | `#FFFFFF` | 文字 | 删回退 |
| src/views/ChatView.vue:1820 | `#FFFFFF` | 文字 | 删回退 |
| src/views/ChatView.vue:1840 | `#FFFFFF` | 边框 | 删回退 |
| src/views/KnowledgeView.vue:1060 | `#bbb` | 边框（虚线拖放区） | 删回退（回退值偏浅，以令牌为准） |
| src/views/KnowledgeView.vue:1074 | `#3370ff` | 文字 | 删回退 |
| src/views/KnowledgeView.vue:1075 | `#3370ff` | 边框 | 删回退 |
| src/views/KnowledgeView.vue:1097 | `#3370ff` | 文字 | 删回退 |
| src/views/KnowledgeView.vue:1114 | `#999` | 文字 | 删回退 |
| src/views/KnowledgeView.vue:1309 | `#CBD5E1` | 边框（虚线拖放区） | 删回退 |
| src/views/ModelView.vue:162 | `#FFFFFF` | 文字 | 删回退 |
| src/views/MonitorView.vue:361 | `#fff` | 背景 | 删回退 |
| src/views/MonitorView.vue:594 | `#FFFFFF` | 文字（排名徽章 rank-1） | 删回退 |
| src/views/MonitorView.vue:595 | `#FFFFFF` | 文字（rank-2） | 删回退 |
| src/views/MonitorView.vue:596 | `#FFFFFF` | 文字（rank-3） | 删回退 |
| src/views/MonitorView.vue:669 | `#B45309` | 文字（timeout 标记） | 删回退；**回退值 ≠ 真值 `#AD6800`**，复核 |
| src/views/PromptView.vue:424 | `#FFFFFF` | 文字 | 删回退 |
| src/views/settings/settings.css:186 | `#ffffff` | 背景 | 删回退 |

### 2.5 建议新增令牌汇总（亮暗成对，全部待设计复核）

| 令牌 | 亮色值 | 暗色值 | 来源场景 |
|---|---|---|---|
| `--success-hover` | `#0E9F5B` | `#34D399`（建议） | GButton 成功按钮 hover |
| `--danger-hover`（补亮色定义） | `#B42318` | `#F87171`（已存在） | GButton 危险按钮 hover |
| `--text-500-rgb` | `102, 112, 133` | 沿用现有 rgb 三元组策略（仅在 :root 定义） | KnowledgeView/settings 灰底 |
| `--spinner-ring` | `rgba(255,255,255,0.3)` | `rgba(255,255,255,0.25)`（建议） | 加载环（AuthModal/ChatView/ModelView） |
| `--bg-glass` | `rgba(241,245,249,0.8)` | `rgba(18,25,38,0.8)`（建议） | PromptView 浮层毛玻璃 |
| `--shadow-color-faint` | `rgba(15,23,42,0.04)` | `rgba(0,0,0,0.25)`（建议） | GFilterBar 轻阴影 |

---

## 3. px 字号逐条清单（86 处）

现有字阶令牌：`--text-2xs 11px / --text-xs 12px / --text-sm 13px / --text-base 14px / --text-md 16px / --text-lg 18px / --text-xl 20px / --text-2xl 24px`。
「归档」= 迁移到最近刻度令牌，标注 Δ 为与现值差，需视觉复核；半像素值（11.5/12.5/13.5）统一归档到最近整数刻度。

### 3.1 企业化域（views/admin + settings）

| 文件:行号 | px 值 | 建议映射 |
|---|---|---|
| AdminLayout.vue:253 | 13px | `var(--text-sm)` |
| AdminLayout.vue:254 | 11px | `var(--text-2xs)` |
| AdminLayout.vue:255 | 16px | `var(--text-md)` |
| AdminLayout.vue:259 | 11px | `var(--text-2xs)` |
| AdminLayout.vue:305 | 13px | `var(--text-sm)` |
| AdminLayout.vue:327 | 12px | `var(--text-xs)` |
| AdminLayout.vue:334 | 12px | `var(--text-xs)` |
| AdminLayout.vue:335 | 11px | `var(--text-2xs)` |
| AdminLayout.vue:353 | 12px | `var(--text-xs)` |
| AdminLayout.vue:372 | 12px | `var(--text-xs)` |
| AdminLayout.vue:379 | 12px | `var(--text-xs)` |
| AdminLayout.vue:387 | 12px | `var(--text-xs)` |
| TenantConsoleLayout.vue:151 | 13px | `var(--text-sm)` |
| TenantConsoleLayout.vue:152 | 12px | `var(--text-xs)` |
| TenantConsoleLayout.vue:159 | 11px | `var(--text-2xs)` |
| TenantConsoleLayout.vue:183 | 12px | `var(--text-xs)` |
| TenantConsoleLayout.vue:199 | 12px | `var(--text-xs)` |
| TenantOverview.vue:91 | 20px | `var(--text-xl)` |
| TenantOverview.vue:92 | 13px | `var(--text-sm)` |
| TenantOverview.vue:108 | 12px | `var(--text-xs)` |
| TenantOverview.vue:109 | 20px | `var(--text-xl)` |
| TenantOverview.vue:110 | 14px | `var(--text-base)` |
| TenantOverview.vue:126 | 14px | `var(--text-base)` |
| TenantOverview.vue:127 | 12px | `var(--text-xs)` |
| TenantOverview.vue:128 | 13px | `var(--text-sm)` |
| AdminOverview.vue:214 | 12px | `var(--text-xs)` |
| AdminOverview.vue:216 | 24px | `var(--text-2xl)` |
| AdminOverview.vue:222 | 12px | `var(--text-xs)` |
| AdminOverview.vue:234 | 14px | `var(--text-base)` |
| AdminOverview.vue:256 | 14px | `var(--text-base)` |
| AdminOverview.vue:257 | 12px | `var(--text-xs)` |
| AdminOverview.vue:258 | 11px | `var(--text-2xs)` |
| AdminBotView.vue:242 | 12px | `var(--text-xs)` |
| AgentApprovalsView.vue:98 | 12px | `var(--text-xs)` |
| AgentToolsView.vue:73 | 12px | `var(--text-xs)` |
| AgentToolsView.vue:79 | 12px | `var(--text-xs)` |
| TenantManagementView.vue:234 | 12px | `var(--text-xs)` |
| UserAccountsView.vue:272 | 12px | `var(--text-xs)` |
| UserAccountsView.vue:287 | 12px | `var(--text-xs)` |
| SectionEnterprise.vue:325 | 13px | `var(--text-sm)` |
| SectionMembers.vue:233 | 12px | `var(--text-xs)` |
| SectionMembers.vue:239 | 12px | `var(--text-xs)` |
| settings.css:391 | 15px | 归档 `var(--text-base)`（14px，Δ1px 复核） |
| settings.css:428 | 12.5px | 归档 `var(--text-xs)`（12px，Δ0.5px） |

### 3.2 Chat 域组件

| 文件:行号 | px 值 | 建议映射 |
|---|---|---|
| ChatWelcome.vue:53 | 56px | 非字阶（图标/插图字号）：保留或对齐 `ICON_SIZES` 体系（另立展示档），暂不改 |
| ChatWelcome.vue:54 | 26px | 归档 `var(--text-2xl)`（24px，Δ2px 复核） |
| CitationIndex.vue:69 | 13.5px | 归档 `var(--text-sm)`（13px，Δ0.5px） |
| CitationIndex.vue:96 | 12.5px | 归档 `var(--text-xs)`（12px，Δ0.5px） |
| CitationIndex.vue:113 | 12.5px | 归档 `var(--text-xs)` |
| CitationIndex.vue:124 | 13.5px | 归档 `var(--text-sm)` |
| CitationIndex.vue:132 | 13.5px | 归档 `var(--text-sm)` |
| EvidencePanel.vue:154 | 12.5px | 归档 `var(--text-xs)` |
| EvidencePanel.vue:183 | 13.5px | 归档 `var(--text-sm)` |
| EvidencePanel.vue:242 | 12.5px | 归档 `var(--text-xs)` |
| RunCard.vue:287 | 11.5px | 归档 `var(--text-2xs)`（11px，Δ0.5px） |
| RunCard.vue:313 | 12.5px | 归档 `var(--text-xs)` |
| RunCard.vue:358 | 12.5px | 归档 `var(--text-xs)` |
| SessionStrip.vue:68 | 12.5px | 归档 `var(--text-xs)` |
| SubagentRunGroup.vue:175 | 12.5px | 归档 `var(--text-xs)` |
| ReasoningTimeline.vue:82 | 10px | **[新令牌] 建议新增 `--text-3xs: 10px`**（徽标/时间线极小字，6 处共用） |
| ReasoningTimeline.vue:105 | 10px | 同上 |
| ChatView.vue:1497 | 10px | 同上 `--text-3xs` |
| MonitorView.vue:541 | 10px | 同上 `--text-3xs` |
| AgentView.vue:1016 | 10px | 同上 `--text-3xs` |
| AgentView.vue:1392 | 10px | 同上 `--text-3xs` |
| AgentView.vue:1415 | 10px | 同上 `--text-3xs` |

### 3.3 基础 UI 组件（components/ui）

| 文件:行号 | px 值 | 建议映射 |
|---|---|---|
| GFilterBar.vue:95 | 12px | `var(--text-xs)` |
| GFormSection.vue:44 | 14px | `var(--text-base)` |
| GFormSection.vue:50 | 12px | `var(--text-xs)` |
| GPageHeader.vue:63 | 20px | `var(--text-xl)` |
| GStatCard.vue:32 | 12px | `var(--text-xs)` |
| GStatCard.vue:34 | 22px | 归档 `var(--text-2xl)`（24px，Δ2px 复核；或保留 22px 另立档） |
| GStatCard.vue:39 | 12px | `var(--text-xs)` |
| GStatusTag.vue:25 | 12px | `var(--text-xs)` |
| GTable.vue:161 | 12px | `var(--text-xs)` |
| GTablePager.vue:52 | 12px | `var(--text-xs)` |
| GTablePager.vue:54 | 12px | `var(--text-xs)` |

### 3.4 其余视图

| 文件:行号 | px 值 | 建议映射 |
|---|---|---|
| AgentView.vue:1001 | 12.5px | 归档 `var(--text-xs)` |
| AgentView.vue:1012 | 12.5px | 归档 `var(--text-xs)` |
| AgentView.vue:1203 | 48px | 非字阶（welcome 插图字号）：保留，暂不改 |
| AgentView.vue:1204 | 22px | 归档 `var(--text-2xl)`（24px，Δ2px 复核） |
| AgentView.vue:1620 | 12.5px | 归档 `var(--text-xs)` |
| KnowledgeView.vue:1168 | 19px | 归档 `var(--text-lg)`（18px，Δ1px 复核） |
| ModelView.vue:109 | 22px | 归档 `var(--text-2xl)`（24px，Δ2px 复核） |
| MonitorView.vue:365 | 12.5px | 归档 `var(--text-xs)` |
| PromptView.vue:588 | 22px | 归档 `var(--text-2xl)`（24px，Δ2px 复核） |

### 3.5 字号值分布小结

| px 值 | 处数 | 归档去向 |
|---|---|---|
| 10px | 7 | 新增 `--text-3xs` |
| 11px | 5 | `--text-2xs` |
| 11.5px | 1 | `--text-2xs` |
| 12px | 31 | `--text-xs` |
| 12.5px | 13 | `--text-xs` |
| 13px | 6 | `--text-sm` |
| 13.5px | 4 | `--text-sm` |
| 14px | 5 | `--text-base` |
| 15px | 1 | `--text-base` |
| 16px | 1 | `--text-md` |
| 19px | 1 | `--text-lg` |
| 20px | 3 | `--text-xl` |
| 22px | 4 | `--text-2xl`（复核） |
| 24px | 1 | `--text-2xl` |
| 26px | 1 | `--text-2xl`（复核） |
| 48px / 56px | 2 | 图标/插图字号，保留 |

---

## 4. 迁移批次建议（每批 ≤15 处）

优先级：**企业化文件（AdminLayout、TenantConsoleLayout、admin/*）> settings/G* 基础组件 > C 端视图**。色值批次中「删回退」类改动风险低，可与 rgba 令牌化混排。

### 4.1 色值批次（共 65 处，6 批）

| 批次 | 内容 | 处数 |
|---|---|---|
| C1 | 企业化壳层：AdminLayout:369,370；TenantConsoleLayout:157；TenantOverview:125；App.vue:226–230（antd 主色改 palette.js 导入） | 9 |
| C2 | settings + 基础组件：settings.css:186,295,417,568,599,871,872；GStatusTag:30–32；GButton:121,136（含新增 --danger-hover 亮值 / --success-hover）；GFilterBar:54 | 13 |
| C3 | 壳层杂项：AuthModal:424,503,527,554,555；SessionSidebar:403；App.vue:554,687,743,755,766（纯删回退） | 11 |
| C4 | Chat 域：ChatView:1290,1313,1324,1377,1584,1732,1820,1839,1840；PromptView:424,741（含 --spinner-ring/--bg-glass 新令牌落地） | 11 |
| C5 | Knowledge + Agent：KnowledgeView:1060,1074,1075,1097,1114,1130,1249,1251,1309；AgentView:1476,1559,1561,1579,1656 | 14 |
| C6 | Monitor + Model：MonitorView:361,594,595,596,669；ModelView:162,213（可与 C4 合并执行） | 7 |

### 4.2 字号批次（共 86 处，7 批）

| 批次 | 内容 | 处数 |
|---|---|---|
| F1 | AdminLayout 全部 12 处 + TenantConsoleLayout:151,152,159 | 15 |
| F2 | TenantConsoleLayout:183,199 + TenantOverview 8 处 + UserAccountsView 2 处 + AdminBotView 1 处 + AgentApprovalsView 1 处 | 14 |
| F3 | AgentToolsView 2 + AdminOverview 7 + TenantManagementView 1 + settings.css 2 + SectionEnterprise 1 + SectionMembers 2 | 15 |
| F4 | chat 组件：CitationIndex 5 + EvidencePanel 3 + RunCard 3 + ChatWelcome 2 + ReasoningTimeline 2（先落地 --text-3xs） | 15 |
| F5 | SessionStrip 1 + SubagentRunGroup 1 + GStatCard 3 + GFormSection 2 + GTablePager 2 + GFilterBar 1 + GStatusTag 1 + GTable 1 + GPageHeader 1 | 13 |
| F6 | AgentView 8 + MonitorView 2 + ChatView 1 + KnowledgeView 1 + ModelView 1 + PromptView 1 | 14 |

执行注意：
- 每批独立可 review、可回滚；涉及视觉变化的项（表内标「复核」）单独列检查点。
- 新令牌（2.5 节 + `--text-3xs`）应在用到它的批次之前先落入 tokens.css，且亮暗成对。
- C4/F4/F5/F6 涉及 C 端视图，建议在亮暗两主题下过一遍截图对比。

---

## 5. stylelint declaration-strict-value 防回潮配置草案

> 状态：草案，**暂不接入 CI**。接入前需 `pnpm add -D stylelint stylelint-declaration-strict-value`（不碰 pnpm-lock 的前提下先不动）。

```js
// stylelint.config.js（草案，接入前仅评审）
module.exports = {
  plugins: ['stylelint-declaration-strict-value'],
  rules: {
    // 颜色类属性：值必须来自 var() 令牌；仅放行以下无色关键字
    'declaration-strict-value': [
      [
        'color',
        'background',
        'background-color',
        'border',
        'border-top-color',
        'border-right-color',
        'border-bottom-color',
        'border-left-color',
        'outline-color',
        'text-decoration-color',
        'fill',
        'stroke',
        'box-shadow',
      ],
      {
        // var() 引用默认放行（ignoreVariables 默认 true）；
        // rgba(var(--xxx-rgb), α) 因值内含 var() 亦放行
        ignoreValues: [
          'transparent',
          'inherit',
          'initial',
          'unset',
          'currentColor',
          'none',
        ],
        severity: 'error',
      },
    ],

    // 字号：只允许字阶令牌（含新增 --text-3xs）
    'declaration-property-value-allowed-list': {
      'font-size': ['/^var\\(--text-[a-z0-9]+\\)$/', 'inherit', '0'],
    },
  },
  // 说明：
  // 1) border 简写含宽度+颜色混合值，declaration-strict-value 可能整条报错；
  //    接入时如噪音过大，改为只盯 *-color 长属性并从列表移除 'border'。
  // 2) 本规则只覆盖 <style> 块与 .css；App.vue themeConfig 等 JS 层色值
  //    建议另用 ESLint no-restricted-syntax 禁止十六进制字面量导入 hex（另行评审）。
  // 3) 灰度路径：先以 warning 级别跑全仓观察一周，再升 error 并入 CI。
};
```
