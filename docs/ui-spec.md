# UI 规范（UI 重构方案 T7 定界稿）

- 日期：2027-01-01
- 分支：`enterprise`
- 前置：T1b「一屏一 primary」、T4「EmptyState 空态组件」已落地，本文将其固化为规范。
- 令牌迁移映射：见 `docs/token-migration-map.md`；令牌源：`src/design/tokens.css`（CSS 层）、`src/design/palette.js`（JS 层）。
- 范式判断一句话：**看路由前缀与角色，不看个人口味**——C 端路由（`/chat`、`/knowledge`、`/prompt`、`/monitor` 等）用顶栏 pill；`/admin` 与 `/tenant-console` 前缀一律藏青侧栏。

---

## 1. 导航范式定界：顶栏 pill（C 端）× 藏青侧栏（管理域）

全站仅两种导航壳，按路由前缀/角色二选一，**禁止同页混用**：

| 范式 | 适用范围 | 实例 |
|---|---|---|
| 顶栏 pill 导航（`.nav-tabs` / `.nav-tab`） | 登录后普通用户的 C 端视野：`/`、`/chat`、`/knowledge`、`/prompt`、`/monitor`、`/settings`（`src/App.vue:30-66`，样式 `src/App.vue:487-514`） | `src/App.vue` |
| 藏青侧栏（`--admin-sidebar` 令牌体系） | 管理域：`/admin/*`（平台管理员，`src/router/index.js:46` → `src/views/admin/AdminLayout.vue`）与 `/tenant-console/:id`（租户控制台，`src/router/index.js:167` → `src/views/admin/TenantConsoleLayout.vue`） | `src/views/admin/AdminLayout.vue`（admin-shell 侧栏）、`src/views/admin/TenantConsoleLayout.vue` |

判断规则：
- 路由匹配 `/admin` 或 `/tenant-console` 前缀 → 侧栏范式；其余 → 顶栏 pill 范式。
- 角色仅决定「入口是否可见」（如 `canConsole` 控制 `/admin` pill，`src/App.vue:56`），不改变范式本身。
- 同一页面只挂一种导航壳：C 端页面不得内嵌侧栏，管理页不得回退到顶栏 pill。

【正例】`src/views/admin/AdminLayout.vue`——侧栏背景、文字、hover/active 全部走 `var(--admin-sidebar*)`（`src/views/admin/AdminLayout.vue:237-288`；令牌定义 `src/design/tokens.css:56-60` 亮色 / `:216-220` 暗色）。
【正例】`src/App.vue` 顶栏 `.nav-tabs` 内 `router-link.nav-tab`，`active-class="active"` 表达选中态。
【反例】在 `KnowledgeView.vue` 等 C 端视图里加一个内嵌侧边菜单；或在 `/admin` 子页顶部再叠一层 pill 导航——两种都属范式混用，禁止。

## 2. 「一屏一 primary」按钮层级原则

一块可视区域（页面/弹窗/表单段）内只允许一个 `variant="primary"` 按钮：

- **列表页提交类**只留一个 primary：搜索/查询是列表页唯一的 primary 动作（`GFilterBar` `@search`）。
- **创建类动作**放页头主操作位：整页视图用 `GPageHeader` `#actions`（`src/components/ui/GPageHeader.vue`）；`settings` 内嵌段落用 `GFilterBar` `#actions`。
- **语义重复按钮去重**：`GFilterBar` `show-buttons secondary-search` 模式下，搜索/重置由过滤条提供；页头不得再放一个「查询」与之一处双 primary（`secondary-search` 使搜索降为 secondary，此时 primary 名额让给创建类按钮）。
- **工具配额类行内保存降 secondary**：行内编辑的保存是行级动作，不是页面主行动，用 `variant="secondary"`。

T1b 实例（均已按上述收敛）：
- `src/views/admin/TenantManagementView.vue:3-8`——`GPageHeader #actions` 中「创建租户」primary + 「刷新」secondary；`GFilterBar secondary-search`。
- `src/views/admin/UserAccountsView.vue:3-8`——同上，「添加用户」primary + 刷新 secondary。
- `src/components/settings/SectionMembers.vue:33-37`——`GFilterBar #actions`：创建成员 primary + 刷新 secondary。
- `src/components/settings/SectionEnterprise.vue:25-28`——租户段创建 primary + 刷新 secondary；`:88` 配额行内保存为 secondary。

【正例】`TenantManagementView.vue`：全文件仅 1 处 `variant="primary"`（页头创建）。
【反例】过滤条放「查询」primary，页头再放「新建」primary——一屏两个 primary；或把行内保存写成 `variant="primary"` 与创建按钮争抢主行动（见 `SectionEnterprise.vue:88` 的正确写法：secondary）。

## 3. 表格操作列规范

- **≤2 个动作**：平铺（`GButton ghost/sm`），多个动作间留分隔间距，不包下拉。
- **≥3 个动作**：保留最常用 1-2 个平铺，其余收进 `a-dropdown`「更多」（文案走 `$t('common.more')`，`a-menu` 承载）。
- **操作列宽随动作数收敛**：动作越多列宽越大、越少越窄；进下拉后不要为隐藏动作预留宽度。

【正例】`src/components/settings/SectionEnterprise.vue:48-51`——2 个动作（充值/启停）平铺 ghost 按钮。
【正例】`src/components/settings/SectionMembers.vue:67-77`、`src/views/admin/UserAccountsView.vue:53-62`——1 个平铺（分配角色）+ `a-dropdown`「更多 ▾」收纳重置密码/禁用/启用。
【反例】`src/views/admin/TenantManagementView.vue:29-35`——3 个动作（进入租户/充值/启停）全部平铺，属待收敛项：应保留「进入租户」，充值与启停收进「更多」下拉。

## 4. 空态规范：统一 EmptyState

页面级/表格区域外的空态统一使用 `src/components/EmptyState.vue`（T4 产出，API：`icon` / `title` / `desc` / `action`，`icon` 为 Feather 图标名或 SVG 组件，缺省 `inbox`；文案走 i18n `empty.*` 命名空间）。

- **禁止裸「暂无数据」**：不要在模板里手写无标题空态文案。
- **禁止 `a-empty`**：空态视觉单源在 `EmptyState` → `GEmpty`。
- **自定义空态散装 HTML（`.empty-icon`/`.empty-title` 一类局部样式）禁止新增**，已归一的存量见各视图注释。

**GTable 内置空态豁免清单**（无需替换为 EmptyState）：
1. `src/components/ui/GTable.vue:9` 内置 `GEmpty`（`emptyText` 默认「暂无数据」）——表格数据为空时由 GTable 自带，视图不必再包一层 EmptyState。
2. `src/components/EmptyState.vue` 内部对 `GEmpty` 的复用——GEmpty 是视觉/令牌/动效单源，EmptyState 是其 API 扩展，不是并行方案。
3. `src/assets/brand/*.svg` 品牌资产内的插画性留白（见 `docs/token-migration-map.md` 排除项）不适用本条。

已归一实例：`src/views/AgentView.vue:64`（`icon="file-text"` + `empty.agent.*`）、`src/views/KnowledgeView.vue:173`、`src/views/MonitorView.vue:89`、`src/views/admin/AgentApprovalsView.vue:9`、`src/views/admin/TenantOverview.vue:35`。

【正例】`AgentView.vue` 定义列表为空时 `<EmptyState icon="file-text" :title="$t('empty.agent.title')" :desc="$t('empty.agent.desc')" />`。
【反例】在视图里直接写 `<a-empty description="暂无数据" />`，或 `<td colspan="8">暂无数据</td>`。

## 5. 令牌纪律（引用 `docs/token-migration-map.md`）

- **色值**：所有颜色必须走 `src/design/tokens.css` 令牌（CSS 层）或 `src/design/palette.js`（JS 层，如 `COLORS.brand`）；新增颜色先落令牌（亮暗成对）再引用。存量硬编码与 var() 回退清理清单见 token-migration-map.md 第 2 节（65 处，批次 C1-C6）。
- **字号**：必须走字阶令牌 `--text-2xs` ~ `--text-2xl`（含拟新增 `--text-3xs`）；px 字面量清单见同文档第 3 节（86 处，批次 F1-F7）。
- **JS 层主题色**：antd `themeConfig` 中的 colorPrimary 等应从 `palette.js` 导入（对应 `src/App.vue:226-230` 的迁移项 C1），不得写十六进制字面量。
- **stylelint `declaration-strict-value`**：配置草案见 token-migration-map.md 第 5 节，**尚未接入 CI**——接入需 `pnpm add -D stylelint stylelint-declaration-strict-value`，在不动 `pnpm-lock.yaml` 的前提下暂缓；灰度路径为 warning 观察一周后升 error。接入前靠本节约定约束 review。

【正例】`src/views/admin/AdminLayout.vue:237` `background: var(--admin-sidebar)`；`src/design/tokens.css` 内 `--admin-sidebar` 亮暗成对定义（56-60 / 216-220）。
【反例】样式里写 `color: #999` 或 `font-size: 12.5px`（应 `var(--text-500)` / `var(--text-xs)`）；在 `var(--accent-600, #3370FF)` 里长期保留回退字面量（迁移项：删回退）。

## 6. 品牌硬约束重申

- **品牌主色**：`#3370FF`——CSS 层唯一来源 `--accent-600`（`src/design/tokens.css:25`），JS 层唯一来源 `palette.js COLORS.brand`（`src/design/palette.js:14`）。任何新代码不得另写 `#3370FF` 字面量。
- **藏青**：`#1E3A5F`——`--nav`（`src/design/tokens.css:53`）与亮色 `--admin-sidebar`（`:56`）的取值；暗色侧栏为 `#0F1724`（`:216`），不得自行另调深浅。
- **对比度 ≥ 4.5:1**：正文文字对其背景必须达到 WCAG AA。暗色 parity 重推导已有先例记录（`src/design/tokens.css:226-233`：#3370FF 暗底 4.11:1 → 改用 #94B5FF 8.65:1；text-400 3.17:1 → 5.2:1）。新增配色先算对比度，不达标即调档。
- **真实 SVG 图标，无 emoji**：图标一律 SVG（Feather 24 网格 / 2px stroke，见 `src/components/EmptyState.vue` FEATHER_ICONS 与 `src/components/icons/DocIcon.vue`）；已将 emoji 头像改为字母徽章（`src/views/AgentView.vue:1253`、`src/views/ChatView.vue:1454` 注释记录）。新增 UI 不得引入 emoji 图标。

【正例】`EmptyState.vue` 内置 Feather 图标集（round cap、stroke 2）+「禁止 emoji」的 API 注释；`tokens.css` 暗色块对每处颜色标注对比度推导值。
【反例】按钮文案里夹 🚀/✅ 充当图标；新增状态色直接写 `#10B981` 而不落令牌、不验证对比度。
