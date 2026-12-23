# RushHush Website

**简体中文** · [English](./README.en.md)

**RushHush** 官方网站前端工程（Vue 3 + TypeScript + Vite），对应设计稿 [`rushhush-website.pen`](./rushhush-website.pen)，并已通过 GitHub Pages 自动部署：

🌐 **在线访问**：[https://rushhush.github.io/](https://rushhush.github.io/)

🔌 **官方插件库索引**：`https://rushhush.github.io/plugins/index.json`（插件市场页面：[https://rushhush.github.io/plugins](https://rushhush.github.io/plugins)）

## 页面路由

| 路径 | 页面 | 说明 |
| :--- | :--- | :--- |
| `/` | 官网首页 | Hero 双模拓扑预览、三模对比、能力 Bento、自托管部署演示、四端下载、路线图 |
| `/transport` | 双模传输引擎 | `auto` / `server` / `p2p` 交互切换、协议矩阵、Make-Before-Break 时序、NAT 示意 |
| `/features` | 核心能力与音频 | 音频管线、隐私隔离、EasyTier TUN 联机、全局 PTT 与悬浮窗、Web 内嵌 |
| `/deploy` | 快速部署指南 | 无 Docker 解压即用步骤、最小 `config.yaml`、`doctor` 自检、系统服务、端口表 |
| `/docs` | 文档中心首页 | 搜索入口、快速开始卡片、分类文档索引 |
| `/docs/api` | 协议与 API 规范 | 三栏文档布局、`MeshTicket` 接口示例与错误码表 |
| `/docs/plugins` | 插件开发文档 | V1 / V2 插件架构、`manifest.json`、Wasm ABI、`RushHushPluginBridge` JS SDK、Sidecar IPC、`roomPlugins`、`.rhplugin` 打包签名与错误码速查 |
| `/download` | 下载与版本 | 自动匹配推荐、平台筛选、发行包矩阵、LGPL-3.0 组件替换说明 |
| `/plugins` | 官方插件市场 | 官方插件库索引 URL 复制、`index.json` 已签名包列表与官方源码目录 |
| `/opensource` | 开源与路线图 | 全生态仓库索引、第三方许可证表、Phase 0–4 路线图 |
| `/changelog` | 更新日志 | 分端筛选与版本时间线（示例占位） |
| `/faq` | 常见问题与排障 | 分类筛选与可折叠 FAQ 列表 |
| `*` | 404 未找到 | 兜底页面 |

## 目录结构

```text
rushhush-website.pen        # Pencil 官网可视化设计稿
src/
├── main.ts / App.vue       # 应用入口与布局壳
├── router.ts               # Vue Router 路由配置
├── styles.css              # 全局设计 Token 与样式
├── data/site.ts            # 站点内容与路由数据
├── components/
│   ├── BrandMark.vue       # 品牌标识
│   ├── MeshPreview.vue     # 双模拓扑动态示意
│   ├── PageHero.vue        # 二级页面 Hero 区
│   ├── SiteFooter.vue      # 页脚
│   ├── SiteNavbar.vue      # 顶部导航栏
│   └── StatusPill.vue      # 状态徽标
└── views/                  # 各页面视图组件（12 个页面）
```

## 本地开发与构建

```bash
# 安装依赖
pnpm install

# 启动本地开发服务
pnpm dev

# 类型检查
pnpm typecheck

# 生产构建
pnpm build

# 预览生产构建产物
pnpm preview
```

## GitHub Actions、Pages 与 Release

- `.github/workflows/ci.yml`：执行 `scripts/registry/verify_registry.py`、`pnpm typecheck` 与 `pnpm build`。
- `.github/workflows/pages.yml`：推送至主分支后校验插件库并自动构建发布至 [https://rushhush.github.io/](https://rushhush.github.io/)（无子目录）。
- `.github/workflows/release.yml`：推送 `v*` 标签时打包静态站点归档并发布 GitHub Release。

> 说明：站点中的部分示例数据（安装包体积、SHA-256、延迟数值、更新日志等）为界面展示占位，正式信息请以 [`rushhush-docs`](https://github.com/RushHush/rushhush-docs) 与各仓库 GitHub Releases 为准。

## 生态仓库

[`rushhush-docs`](https://github.com/RushHush/rushhush-docs) · [`rushhush-server`](https://github.com/RushHush/rushhush-server) · [`rushhush-web`](https://github.com/RushHush/rushhush-web) · [`rushhush-desktop`](https://github.com/RushHush/rushhush-desktop) · [`rushhush-plugins`](https://github.com/RushHush/rushhush-plugins) · [`rushhush-mobile`](https://github.com/RushHush/rushhush-mobile) · [`rushhush.github.io`](https://github.com/RushHush/rushhush.github.io)
