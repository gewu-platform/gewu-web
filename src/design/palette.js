/**
 * 格物 Gewu — 设计令牌：语义颜色与图标规格
 *
 * 为什么单独成文件：V2.7.0 换品牌色时，全仓有 96 处颜色字面量需要 grep 替换，
 * 其中 6 处散落在各视图的 computed 数据数组里（模块识别色）。收敛到本文件后，
 * 未来调色只改这里。
 *
 * 取值对齐 App.vue :root 的设计令牌：
 *   品牌蓝 = --accent-600、橙 = --warning、绿 = --success、红 = --danger
 */

/** 品牌与状态色（与 :root 令牌同值，供 JS 数据层使用） */
export const COLORS = {
  brand: '#3370FF',   // = --accent-600
  brandDeep: '#2B5FD9', // = --accent-700
  neutral: '#667085', // = --text-500（T6 中性识别色，设置侧栏普通态）
  amber: '#F79009',   // = --warning
  green: '#12B76A',   // = --success
  red: '#D92D20'      // = --danger
};

/**
 * 模块识别色分配表
 *
 * T6 模块色收敛（2027-01-01，owner 拍板）：设置侧栏收敛为 2 色——
 *   激活态 = 品牌蓝（COLORS.brand = --accent-600），普通态 = 中性灰（COLORS.neutral = --text-500）；
 * 彩色识别只保留在数据可视化场景（监控指标卡等）。每个色必须来自上表 COLORS。
 */
export const MODULE_COLORS = {
  // 设置侧栏：2 色语义（active / 普通），按激活态取用
  settingActive: COLORS.brand,
  settingIdle: COLORS.neutral,

  // 知识库三个子页
  knowledgeDocs: COLORS.brand,
  knowledgeSearch: COLORS.amber,
  knowledgeUpload: COLORS.green,

  // 监控四个指标卡（数据可视化场景，保留多色）
  statCalls: COLORS.brand,
  statTokens: COLORS.green,
  statCost: COLORS.amber,
  statLatency: COLORS.red
};

/**
 * 图标渲染尺寸规格
 *
 * 约束：新页面按此表取尺寸，不再随手写 px。
 * 数值来源：现有各视图的实测值（nav-icon-wrap / nav-item-icon / section-icon /
 * stat-icon / doc-file-icon / empty-icon）。
 */
export const ICON_SIZES = {
  /** 侧边栏模块大图标（模块头） */
  navHeader: 20,
  /** 侧边栏子项图标 */
  navItem: 17,
  /** 区块标题左侧图标容器（容器 38~40px） */
  sectionHead: 21,
  /** 指标卡图标 */
  statCard: 20,
  /** 行内小图标（表格里的文件类型标记等） */
  inline: 16,
  /** 紧凑行内（如标签旁） */
  inlineCompact: 14,
  /** 空态插图 */
  emptyState: 40,
  /** 空态插图（次要） */
  emptyStateSm: 36
};

export default { COLORS, MODULE_COLORS, ICON_SIZES };
