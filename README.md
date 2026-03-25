## Desktop Manager

一个偏 iOS 风格的桌面整理软件项目骨架，当前已初始化：

- `React + TypeScript + Vite`
- `Tailwind CSS`
- 基础首页布局与卡片组件
- `src-tauri` 占位结构
- `docs` 设计文档集合

### 当前目录

- `docs/`：设计与规划文档
- `src/`：前端源码
- `src-tauri/`：Rust / Tauri 入口占位

### 本地启动

依赖已经初始化完成。如需重新安装，可执行：

```bash
npm install
```

#### Web 预览模式

```bash
npm run dev
```

- 仅启动 `Vite` 浏览器预览
- **不会读取本机真实桌面文件**
- 扫描与整理会回退到前端模拟数据

#### Tauri 桌面模式

```bash
npm run tauri:dev
```

- 需要本机已安装 `Rust / Cargo` 与 `Tauri CLI`
- 会启动桌面壳并调用 Rust 命令
- **可以读取本机真实桌面文件**

执行生产构建：

```bash
npm run build
```

桌面构建：

```bash
npm run tauri:build
```

### 后续建议


下一步优先完成：

1. 安装并真正初始化 Tauri CLI
2. 搭建页面路由与 feature 目录
3. 接入扫描与整理命令占位
4. 补齐状态管理和数据模型
