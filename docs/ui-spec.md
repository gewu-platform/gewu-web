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

## 7. 批量操作条规范：GTableBatchBar（V3.0.1 B1.1）

跨行批量动作统一使用 `src/components/ui/GTableBatchBar.vue`，禁止在视图内手写批量工具条。

- **出现时机**：`selectedCount > 0` 时渲染，空选择时不占位（`v-if` 在组件内部）。位置固定在表格上方、筛选条下方。
- **API**：`:selected-count` + `:actions="[{ key, label, danger?, confirmTitle? }]"`；`@action-click(key)`、`@clear`。
- **danger 动作二次确认**：组件内 `a-popconfirm` 拦截（默认文案 `common.batchConfirm`）；需要更重确认（如表单补参）时把 `danger` 留给组件、由父级在 `action-click` 内再起 `GFormModal`/`Modal.confirm`，不允许跳过确认直接执行。
- **选择状态单源**：GTable 走 `selectable` + `:row-selection="{ selectedRowKeys, onChange }"` 受控 API；父级持 keys 数组，`@selection-change`（行数组）仅作展示辅助，不作为数据源。旧 `v-model:selected` 仅兼容存量，新代码不用。
- **执行反馈**：全量成功 `message.success`；部分失败必须汇总 `message.warning(t('common.batchResult', { ok, fail }))`（「成功 N 条，失败 M 条」），逐条报错刷屏禁止。循环内单条失败不得中断批次。
- **执行后**：清空选择（组件 `clearSelection()` 或父级 keys 置空）+ 刷新列表。审计由后端逐条端点落库，前端不补记账。
- **文案**：i18n 词典 `common.batchSelected / clearSelection / batchConfirm / batchResult / batchNoTargets`，双语成对维护。

【正例】`SectionMembers.vue` 批量启停：keys 持有 → `runBatch` 循环调 `setMemberStatus` → 部分失败汇总 → 清选 + `loadAll()`。
【反例】视图里裸写 `<div class="batch-bar">已选 3 项 <button @click="del">删除</button></div>`；或批量删除不确认直接执行。

## 8. 表单内联校验规范：GFormModal rules（V3.0.1 B1.2）

GFormModal 字段校验一律走内联 rules（a-form 校验，错误显示在字段下方），toast-only 校验禁止。

- **required 简写**：`required: true` 自动生成默认 inline rule（blur 触发，文案 `$t('common.required', { field: label })`），视图不必手写「XX 不能为空」。
- **自定义规则**：fields 支持 `rules` 数组透传 a-form-item（如长度约束 `[{ min: 6, message: t('settings.members.pwdMin') }]`）；显式 `rules` 与 `required` 可叠加，组件去重不冲突。
- **提交链路**：`@ok` 前组件内 `formRef.validate()`；校验失败不 emit `ok`，不再弹 toast。服务端错误仍由父级 `message.error` 兜底——内联校验管格式，toast 管服务端结果，二者职责不同不互斥。
- **硬编码拼接禁止**：「`${label} 不能为空`」一类字符串拼接清零，文案一律走词典（SCAN-04 子集）；新增提示键 zh/en 双向补齐。
- **label 规范化**：字段 label 用语义键（如 `colEmail`/`colPassword`），不再把 placeholder 文案当 label。

【正例】`SectionMembers.vue` `createFields`：username/password `required: true` + password 追加 `rules: [{ min: 6, message: t('settings.members.pwdMin') }]`。
【反例】`onOk` 里 `if (!form.name) { message.warning('名称不能为空'); return }`。

## 9. 表格骨架屏规范：GTable loading（V3.0.1 B1.3）

GTable 数据加载态统一渲染 3 行骨架屏（列结构对齐表头，含选择列），替代空白表格体/纯文字 loading。

- **接线要求**：所有有数据表页面在加载函数前置 `loading = true`、`finally` 置 `false`；一个视图多表时各自独立 loading ref（如 `SectionEnterprise` 的 `tenantsLoading`/`statsLoading`/`quotaLoading`/`moduleLoading`）。
- **不闪烁**：短查询（<150ms）也允许骨架屏出现；轮询静默刷新（如知识库文档状态轮询）不走 loading 态，避免骨架屏闪烁。
- **豁免**：模态框内低频表格（触发器/收件箱）同样走 `loading` prop，不另造 spin 包裹；GTable 外的自研表格（如 KnowledgeView doc-table）沿用其容器级 `a-spin`，迁移到 GTable 时一并换骨架屏。
- **a11y**：骨架屏容器 `role="status"` + `aria-busy="true"`，屏读器可感知加载中。

【正例】`SectionRoles.vue` `loadAll()`：`loading.value = true` → `try/finally` 置回；GTable 渲染 3 行 `a-skeleton-input`。
【反例】视图自写 `<a-spin><GTable .../></a-spin>` 双层加载态；或 loading 期间表格体空白无任何占位。

## 10. 状态色语义规范：GStatusTag tone（V3.0.1 B3.3）

状态标签语义色全站单源 `src/components/ui/GStatusTag.vue`（5 tone：success/warning/danger/info/neutral），同一状态词跨页必须同色——本节由 B3.3 审计发现「停用」一词跨页红/灰两色归一而来。

- **enabled/启用/运行中 → `success`**：正向可用状态。
- **disabled/停用/未启用 → `neutral`（灰）**：停用是「可逆的非活跃」，不是错误。红色（danger）只保留给失败、破坏性结果与危险操作，禁止用于「停用」语义（存量 4 处 danger 已归一：`TenantManagementView` 租户行、`UserAccountsView`/`SectionMembers` 成员行、`SectionEnterprise` 租户段）。
- **pending/待处理 → `warning`**；**失败/错误/驳回 → `danger`**；**中性标记（来源、代码、动作类型）→ `info`**。
- **判定口诀**：问「这是失败还是非活跃？」——非活跃一律 neutral；只有用户需要被告警/采取行动的状态才用 danger/warning。
- **文本键统一**：启用/停用文案一律走词典（`settings.members.enabled|disabled`、`settings.enterprise.enabled|disabled`、`common.enabled|disabled`），禁止视图内再散落中文字面量（SCAN-04 子集）。

【正例】`AdminBotView.vue`/`AdminSchedulesView.vue` 触发器行：`:tone="row.enabled === 1 ? 'success' : 'neutral'"`（归一前已是灰，作为基准实现）。
【反例】租户/成员列表把「停用」渲染成 danger 红标——用户误以为出错态；或同一页面「停用」一行灰一行红。
