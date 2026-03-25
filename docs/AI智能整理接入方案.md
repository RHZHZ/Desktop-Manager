## AI 智能整理接入方案

### 1. 文档目标

本文档用于定义桌面整理项目接入 AI 大模型后的实现方案，重点明确 **“AI 规划，本地执行”** 的系统边界、数据结构、接口约定、执行时序与失败回退策略，确保后续开发可直接按文档落地。

本文档应与以下文档配合阅读：

- `项目目录结构与模块职责.md`
- `技术架构设计.md`
- `TODO清单.md`

---

### 2. 总体原则

AI 接入必须遵守以下原则：

- **AI 仅负责规划**：模型只输出整理计划，不直接操作本地文件系统
- **本地负责执行**：文件移动、冲突处理、权限校验、历史记录与撤销全部由本地完成
- **结构化输出**：模型输出必须符合固定 JSON schema，不能以自由文本直接驱动执行
- **先预览后执行**：任何 AI 方案都先进入预览页，由用户确认后再执行
- **低置信度人工确认**：不确定的文件必须进入待确认列表，不能默认自动整理
- **失败可回退**：AI 规划失败时，系统必须能回退到现有规则整理逻辑

---

### 3. 建议交互流程

推荐的用户流程如下：

1. 用户点击“AI 智能整理”
2. 本地扫描桌面并提取文件元信息
3. 前端/服务层调用模型生成整理计划
4. 本地校验整理计划是否合法
5. 预览页展示：
   - 推荐目录树
   - 每个文件的目标位置
   - 规划理由
   - 置信度
   - 需人工确认项
6. 用户确认后，本地执行文件移动
7. 生成历史记录与文件级操作回执
8. 后续可基于同一回执执行整批撤销或单条撤销

---

### 4. 输入数据范围

默认发送给模型的仅应为文件元信息，不应直接发送文件内容。

推荐字段：

- `id`
- `name`
- `extension`
- `category`
- `size`
- `updatedAt`
- `sourcePath`
- `relativeSourceDir`

默认不发送的内容：

- 文件全文内容
- 图片二进制内容
- 文档正文
- 用户明确标记为隐私的路径信息

如未来需要增强准确率，可增加可选字段：

- 文件名前缀关键词摘要
- 最近操作频次
- 用户手动修正历史偏好

---

### 5. AI 整理计划 JSON Schema 设计

### 5.1 顶层结构

```json
{
  "planId": "plan-20260323-001",
  "strategy": "project-first",
  "summary": {
    "folderCount": 4,
    "moveCount": 18,
    "manualReviewCount": 3
  },
  "folders": [],
  "moves": [],
  "manualReview": [],
  "warnings": []
}
```

### 5.2 字段说明

- `planId`：本次 AI 规划的唯一 ID
- `strategy`：本次整理采用的规划策略
  - 可选值建议：`type-first`、`project-first`、`mixed`
- `summary`：计划摘要
- `folders`：建议创建的目录列表
- `moves`：建议执行的移动项
- `manualReview`：低置信度、需要人工确认的文件项
- `warnings`：风险提示，例如“存在多个同名目标文件”

### 5.3 `folders` 结构

```json
{
  "path": "Desktop/项目资料/毕业设计",
  "reason": "用于归纳毕业设计相关的文档、演示与素材",
  "confidence": 0.93
}
```

字段说明：

- `path`：建议目标目录
- `reason`：目录建议原因
- `confidence`：该目录建议的置信度，范围为 `0 ~ 1`

### 5.4 `moves` 结构

```json
{
  "fileId": "desktop-file-12",
  "sourcePath": "C:/Users/RHZ/Desktop/毕业设计答辩.pptx",
  "targetPath": "Desktop/项目资料/毕业设计/毕业设计答辩.pptx",
  "targetFolder": "Desktop/项目资料/毕业设计",
  "reason": "文件名与项目关键词高度相关，属于毕业设计答辩材料",
  "confidence": 0.95,
  "group": "毕业设计"
}
```

字段说明：

- `fileId`：对应扫描结果中的文件 ID
- `sourcePath`：原始路径
- `targetPath`：模型建议的目标路径
- `targetFolder`：目标目录
- `reason`：规划原因说明
- `confidence`：该移动建议的置信度
- `group`：可选，用于标记项目分组或主题分组

### 5.5 `manualReview` 结构

```json
{
  "fileId": "desktop-file-20",
  "sourcePath": "C:/Users/RHZ/Desktop/未命名文件(3).pdf",
  "suggestedFolder": "Desktop/待确认文档",
  "reason": "文件名信息不足，无法确定应归属于合同、票据或资料类文档",
  "confidence": 0.41
}
```

字段说明：

- `fileId`：文件 ID
- `sourcePath`：原始路径
- `suggestedFolder`：推荐暂存目录或建议目录
- `reason`：需人工确认原因
- `confidence`：低置信度得分

### 5.6 本地校验要求

模型返回结果后，本地必须做以下校验：

- `path` 与 `targetPath` 不能指向危险目录
  - 如系统目录、项目源码目录、磁盘根目录等
- `targetPath` 必须经过本地路径归一化
- `sourcePath` 必须属于本次扫描结果之一
- `fileId` 必须真实存在且唯一
- `confidence` 必须在 `0 ~ 1` 范围内
- `moves` 中不能出现同一文件多次分配到不同目标
- `targetPath` 出现重名冲突时，必须交由本地冲突处理策略接管

---

### 6. 前端类型草案

推荐新增 `src/types/ai.ts`，建议包含以下类型：

```ts
export type AIPlanStrategy = 'type-first' | 'project-first' | 'mixed';

export type AIPlannedFolder = {
  path: string;
  reason: string;
  confidence: number;
};

export type AIPlannedMove = {
  fileId: string;
  sourcePath: string;
  targetPath: string;
  targetFolder: string;
  reason: string;
  confidence: number;
  group?: string;
};

export type AIManualReviewItem = {
  fileId: string;
  sourcePath: string;
  suggestedFolder: string;
  reason: string;
  confidence: number;
};

export type AIOrganizePlan = {
  planId: string;
  strategy: AIPlanStrategy;
  summary: {
    folderCount: number;
    moveCount: number;
    manualReviewCount: number;
  };
  folders: AIPlannedFolder[];
  moves: AIPlannedMove[];
  manualReview: AIManualReviewItem[];
  warnings: string[];
};
```

---

### 7. 前端服务层接口草案

推荐新增 `src/services/ai/organizePlanner.ts`。

建议暴露以下接口：

```ts
export async function planOrganizeWithAI(files: FileItem[]): Promise<AIOrganizePlan>
export function validateAIPlanOnClient(plan: AIOrganizePlan): AIOrganizePlan
```

职责建议：

- `planOrganizeWithAI`
  - 组装文件元信息
  - 构造提示词
  - 调用模型
  - 解析 JSON
  - 返回结构化计划

- `validateAIPlanOnClient`
  - 基础字段校验
  - 拦截明显非法结构
  - 将最终严校验交给 Rust 侧

---

### 8. Rust 命令接口草案

推荐新增：

- `src-tauri/src/commands/ai.rs`
- `src-tauri/src/core/planner.rs`

建议命令：

```rust
#[tauri::command]
pub fn validate_ai_plan(plan: AIOrganizePlan) -> Result<ValidatedAIOrganizePlan, String>

#[tauri::command]
pub fn execute_ai_plan(plan: ValidatedAIOrganizePlan) -> OrganizeExecutionPayload
```

职责说明：

- `validate_ai_plan`
  - 路径归一化
  - 危险目录过滤
  - 文件归属检查
  - 同名冲突检查
  - 自动补充本地执行所需字段

- `execute_ai_plan`
  - 创建目录
  - 执行文件移动
  - 生成操作记录
  - 生成历史记录与撤销元数据

---

### 9. 提示词约束建议

给模型的提示词必须明确限制：

- 只能输出 JSON
- 不允许输出 markdown 包裹
- 不允许编造不存在的文件
- 不能返回危险路径
- 优先按项目聚类，其次按类型归档
- 对低置信度文件必须放入 `manualReview`

建议约束语义：

- 你是桌面文件整理规划器，不是文件执行器
- 你不能访问本地文件系统
- 你只根据给定文件元信息返回整理计划
- 如果不确定，请降低置信度并放入人工确认列表

---

### 10. 失败回退策略

AI 相关流程出现异常时，系统必须可回退：

- 模型超时：提示“AI 规划超时”，允许回退到基础规则整理
- JSON 解析失败：提示“AI 返回格式异常”，拒绝执行
- 本地校验失败：提示“AI 规划包含非法路径或冲突项”，拒绝执行
- 计划为空：回退到现有按类型规则整理
- 用户取消确认：不执行任何移动操作

---

### 11. MVP 阶段建议范围

第一阶段建议只做以下范围：

- 基于文件元信息调用模型
- 输出推荐目录和目标路径
- 预览页展示 AI 计划
- 用户确认后本地执行
- 不上传文件内容
- 不做自动执行

暂不建议第一阶段就做：

- 用户习惯学习
- 文件内容理解
- OCR 识别
- 多轮对话式整理
- 全自动后台整理

---

### 12. 推荐实施顺序

- **第一步**：完成 `AIOrganizePlan` schema 与类型定义
- **第二步**：搭建 `src/services/ai/` 服务层和 mock 规划结果
- **第三步**：在预览页展示 AI 推荐目录与文件去向
- **第四步**：Rust 增加计划校验与执行接口
- **第五步**：将 AI 计划执行结果接入历史记录与撤销体系

---

### 13. 预期收益

完成该方案后，项目将从“固定规则整理工具”升级为“**AI 规划 + 本地安全执行**”的智能桌面整理助手。

重点收益包括：

- 更像真实助手，而不是死规则脚本
- 目录规划更贴近项目语义
- 保持本地执行、可控、可撤销
- 后续可平滑接入用户偏好学习与更细粒度规则系统
