## 桌面快捷方式 AI 分组与可视化方案

### 1. 文档目标

本文档用于定义“桌面快捷方式 AI 分组 + 本地桌面可视化面板”的实现方向，重点解决以下问题：

- 如何识别桌面上的快捷方式
- 如何让 AI 负责分组与排序建议
- 如何在本地渲染可视化分组卡片
- 如何避免直接改动 Windows 原生桌面图标布局

本文档应与以下文档配合阅读：

- `项目目录结构与模块职责.md`
- `AI智能整理接入方案.md`
- `TODO清单.md`

---

### 2. 目标定位

本方案不是“让系统原生桌面图标重新排版”，而是做一个 **AI 驱动的桌面快捷方式分组面板**。

系统分工如下：

- **AI**：负责理解快捷方式语义、输出分组方案与排序建议
- **本地程序**：负责扫描快捷方式、校验 AI 输出、渲染桌面面板、处理点击打开与分组交互

最终效果是：

- 快捷方式不必真正移动到不同文件夹
- 用户仍然可以保留原生桌面图标
- 程序额外提供一层更有组织感的桌面可视化分组 UI

---

### 3. 为什么这条路线更适合 MVP

相比“直接操控 Windows 原生桌面图标位置”，本方案更适合现阶段实现：

- 不依赖系统级图标布局控制
- 不需要频繁移动 `.lnk` 文件本体
- 分类错误的代价更低，只影响展示分组，不破坏原始桌面
- 适合先验证 AI 对快捷方式分组是否真的有价值
- 与现有 `Tauri + React + Rust` 架构兼容性更好

---

### 4. 核心交互流程

推荐流程如下：

1. 本地扫描桌面快捷方式（主要是 `.lnk`，后续可扩展到 URL 快捷方式）
2. 提取快捷方式元信息
3. 调用 AI 生成分组方案
4. 本地校验分组结果
5. 在应用内或桌面覆盖层展示可视化分组卡片
6. 用户点击分组内的快捷方式时，本地执行打开动作
7. 用户可手动改组，作为后续 AI 偏好学习输入

---

### 5. 输入给 AI 的数据建议

建议默认传给 AI 的字段：

- `id`
- `name`
- `extension`
- `sourcePath`
- `targetPath`（快捷方式指向的目标）
- `iconHint`（可选，图标来源）
- `url`（若为网页快捷方式）
- `updatedAt`
- `lastUsedAt`（若未来可采集）

推荐识别的快捷方式类别：

- 开发工具
- 办公软件
- 设计工具
- 游戏
- 社交沟通
- 浏览器 / 网站入口
- 项目入口
- 系统工具
- 其他常用入口

---

### 6. AI 输出结构建议

### 6.1 顶层结构

```json
{
  "planId": "shortcut-plan-20260323-001",
  "groups": [],
  "ungrouped": [],
  "warnings": []
}
```

### 6.2 `groups` 结构

```json
{
  "id": "group-design",
  "title": "设计工具",
  "reason": "该组包含与视觉设计、原型和图像处理相关的快捷方式",
  "confidence": 0.94,
  "items": ["shortcut-1", "shortcut-3", "shortcut-9"],
  "layoutHint": "grid"
}
```

字段说明：

- `id`：组 ID
- `title`：分组名称
- `reason`：分组说明
- `confidence`：该分组整体置信度
- `items`：快捷方式 ID 列表
- `layoutHint`：可选，建议 UI 布局，如 `grid`、`compact`、`featured`

### 6.3 `ungrouped` 结构

```json
{
  "itemId": "shortcut-12",
  "reason": "名称和目标路径信息不足，建议人工确认后再决定归组",
  "confidence": 0.38
}
```

用于放置低置信度项或暂不确定归属的快捷方式。

---

### 7. 本地校验规则

AI 输出后，本地必须做以下校验：

- 每个快捷方式只能属于一个组
- `items` 中引用的 ID 必须存在于扫描结果中
- `confidence` 必须在 `0 ~ 1` 范围内
- 分组标题不能为空，且长度受限
- 分组总数不能超出桌面 UI 可承受的范围
- 低置信度项必须落到 `ungrouped` 或待确认区
- 不允许 AI 直接输出“删除原快捷方式”“移动原快捷方式”等操作命令

---

### 8. 可视化展示形态建议

### 8.1 第一阶段：应用内快捷方式分组面板

推荐先做应用内视图，作为 MVP：

- 每个分组展示为一张卡片
- 卡片内展示图标网格
- 支持折叠/展开
- 支持点击打开快捷方式
- 支持手动改组

优势：

- 实现简单
- 不影响桌面稳定性
- 适合先验证 AI 分组质量

### 8.2 第二阶段：伪桌面模式

在应用内提供一个“全屏桌面模式”：

- 无边框
- 接近桌面视觉风格
- 展示分组卡片
- 可以看起来像“重新组织后的桌面”

优势：

- 仍然不接管系统桌面
- 但视觉上更接近真实桌面体验

### 8.3 第三阶段：桌面覆盖层

若后续验证效果良好，可探索：

- 透明窗口
- 靠近桌面层显示
- 卡片式快捷方式分组面板直接覆盖在桌面上

挑战包括：

- 焦点管理
- 点击穿透
- 多显示器适配
- 分辨率变化同步
- 与原生桌面图标层级关系协调

---

### 9. 前端数据结构建议

推荐新增 `src/types/shortcut-ai.ts`。

建议结构：

```ts
export type ShortcutGroupLayoutHint = 'grid' | 'compact' | 'featured';

export type DesktopShortcutItem = {
  id: string;
  name: string;
  sourcePath: string;
  targetPath?: string;
  url?: string;
  iconHint?: string;
  updatedAt: string;
};

export type AIShortcutGroup = {
  id: string;
  title: string;
  reason: string;
  confidence: number;
  items: string[];
  layoutHint?: ShortcutGroupLayoutHint;
};

export type AIShortcutUngroupedItem = {
  itemId: string;
  reason: string;
  confidence: number;
};

export type AIShortcutGroupingPlan = {
  planId: string;
  groups: AIShortcutGroup[];
  ungrouped: AIShortcutUngroupedItem[];
  warnings: string[];
};
```

---

### 10. 前端服务层建议

推荐新增：

- `src/services/ai/shortcutGrouper.ts`

建议接口：

```ts
export async function groupShortcutsWithAI(items: DesktopShortcutItem[]): Promise<AIShortcutGroupingPlan>
```

职责：

- 收集快捷方式元信息
- 构造 AI prompt
- 调用模型
- 校验输出 JSON
- 返回前端可渲染的分组结果

---

### 11. Rust / Tauri 能力建议

推荐新增能力：

- 扫描桌面快捷方式
- 读取 `.lnk` 目标信息
- 打开快捷方式目标
- 为快捷方式提供统一 icon metadata（后续可选）

建议命令示例：

```rust
#[tauri::command]
pub fn scan_desktop_shortcuts() -> Vec<DesktopShortcutItem>

#[tauri::command]
pub fn open_shortcut(target: String) -> Result<(), String>
```

注意：

- 第一阶段不建议真的去“移动快捷方式文件本体”
- 重点先放在“扫描 + 分组 + 渲染 + 打开”这条链路

---

### 12. 失败回退策略

当 AI 分组失败时，系统可以回退到本地规则分组：

- 按目标路径关键词分组
- 按程序名称关键词分组
- 按 URL 域名类别分组
- 按用户最近手动分组记录兜底

如 AI 完全不可用，则至少保证：

- 能扫描快捷方式
- 能本地规则分组
- 能渲染卡片视图
- 能点击打开快捷方式

---

### 13. 推荐实施顺序

- **第一步**：完成快捷方式扫描与数据模型定义
- **第二步**：用 mock 数据实现快捷方式分组卡片 UI
- **第三步**：接入 AI 分组能力
- **第四步**：支持手动改组与本地保存
- **第五步**：探索伪桌面模式

### 13.1 当前进展归档（2026-03-25）

当前已完成：

- 已落地 `/shortcuts` 页面与应用内快捷方式分组面板
- 已打通 `scan_desktop_shortcuts` 前后端命令链路
- 已支持桌面 `.url` 解析与 Windows `.lnk` 真实 `targetPath` 解析
- 已验证 Rust 侧编译通过，可作为桌面模式真实扫描基础
- 已实现“桌面模式优先真实扫描、Web 环境自动回退 mock”的兼容策略
- 已实现基于 `targetPath`、`url`、名称关键词的本地规则分组，用于 AI 不可用时的稳定兜底

当前尚未完成：

- 真实 AI 分组 plan schema 与模型调用接入
- AI 输出结果的本地严格校验
- 点击打开快捷方式目标
- 手动改组与分组结果本地保存
- 伪桌面模式 / 桌面覆盖层验证

因此，下一步建议收敛为：

1. 定义快捷方式 AI 分组 plan schema
2. 打通“真实扫描结果 -> AI 分组 -> 本地校验 -> 面板渲染”最小闭环
3. 补上点击打开快捷方式目标能力

- **第六步**：评估是否要进入真实桌面覆盖层阶段

---

### 14. MVP 成功标准

若满足以下条件，可认为该方向完成第一阶段验证：

- 能稳定扫描桌面快捷方式
- AI 可输出可用分组结果
- 应用内可正确渲染分组卡片
- 用户可直接点击卡片中的快捷方式打开目标
- 用户反馈该视图比原始桌面更易找入口

---

### 15. 与普通文件 AI 整理的关系

两条产品线可并行存在：

- **普通文件 AI 整理**：面向真实文件归档与移动
- **快捷方式 AI 分组面板**：面向桌面入口组织与视觉增强

建议优先级上：

- 普通文件整理更偏“桌面清理”
- 快捷方式分组更偏“桌面入口管理”和“桌面体验增强”

二者后续可在同一首页中形成“双入口”能力：

- 一键整理文件
- 一键重组快捷方式面板
