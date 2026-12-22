# RushHush Website

**RushHush** 官方网站前端工程（Vue 3 + TypeScript + Vite），对应 Pencil 设计稿 [`rushhush-website.pen`](./rushhush-website.pen)。

## 页面路由

| 路径 | 页面 | 说明 |
| :--- | :--- | :--- |
| `/` | 官网首页 | Hero 双模拓扑预览、三模对比、能力 Bento、自托管部署演示、四端下载、路线图 |
| `/transport` | 双模传输引擎 | `auto` / `server` / `p2p` 交互切换、协议矩阵、Make-Before-Break 时序、NAT 示意 |
| `/features` | 核心能力与音频 | 音频管线、隐私隔离、EasyTier TUN 联机、全局 PTT 与悬浮窗、Web 内嵌 |
| `/deploy` | 快速部署指南 | 无 Docker 解压即用步骤、最小 `config.yaml`、`doctor` 自检、系统服务、端口表 |
| `/docs` | 文档中心首页 | 搜索入口、快速开始卡片、分类文档索引 |
| `/docs/api` | 协议与 API 规范 | 三栏文档布局、`MeshTicket` 接口示例与错误码表 |
| `/download` | 下载与版本 | 自动匹配推荐、平台筛选、发行包矩阵、LGPL-3.0 组件替换说明 |
| `/opensource` | 开源与路线图 | 5 仓库索引、第三方许可证表、Phase 0–4 路线图占位 |
| `/changelog` | 更新日志 | 分端筛选与版本时间线（示例占位） |
| `/faq` | 常见问题与排障 | 分类筛选与可折叠 FAQ 列表 |
| `*` | 404 未找到 | 兜底页面 |

## 本地开发

```bash
pnpm install
pnpm dev
```

## 类型检查与构建

```bash
pnpm typecheck
pnpm build
pnpm preview
```

> 说明：演示数据（版本号、安装包体积、SHA-256、延迟数值、部分文案与图表）为界面设计占位数据，请以 `rushhush-docs` 与正式 Release 为准。
