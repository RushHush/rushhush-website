export interface ReleaseBinary {
  platform: string
  category: 'desktop' | 'mobile' | 'server'
  filename: string
  size: string
  capability: string
  sha256: string
  actionLabel: string
}

export const navItems = [
  { label: '双模传输', to: '/transport' },
  { label: '核心能力', to: '/features' },
  { label: '插件市场', to: '/plugins' },
  { label: '快速部署', to: '/deploy' },
  { label: '文档中心', to: '/docs' },
  { label: '客户端下载', to: '/download' },
  { label: '开源与路线图', to: '/opensource' },
  { label: '更新日志', to: '/changelog' }
]

export const releaseBinaries: ReleaseBinary[] = [
  {
    platform: 'Windows · x64',
    category: 'desktop',
    filename: 'RushHush-2.1.0-win-x64-setup.exe',
    size: '24.6 MB',
    capability: 'P2P + SFU + TUN',
    sha256: '8f94c2d10a',
    actionLabel: '下载'
  },
  {
    platform: 'macOS · Apple Silicon',
    category: 'desktop',
    filename: 'RushHush-2.1.0-macos-arm64.dmg',
    size: '21.8 MB',
    capability: 'P2P + SFU + TUN',
    sha256: '4b21e8f93c',
    actionLabel: '下载'
  },
  {
    platform: 'Linux · AppImage x64',
    category: 'desktop',
    filename: 'RushHush-2.1.0-linux-amd64.AppImage',
    size: '26.2 MB',
    capability: 'P2P + SFU + TUN',
    sha256: 'd910a77c52',
    actionLabel: '下载'
  },
  {
    platform: 'Android · APK (arm64)',
    category: 'mobile',
    filename: 'RushHush-2.1.0-android-arm64.apk',
    size: '38.4 MB',
    capability: 'P2P + SFU + 后台保活',
    sha256: '7e552c1b09',
    actionLabel: '下载'
  },
  {
    platform: 'iOS · TestFlight',
    category: 'mobile',
    filename: 'RushHush iOS Beta (CallKit)',
    size: '—',
    capability: 'P2P + SFU + CallKit',
    sha256: 'App Store 签名',
    actionLabel: '加入'
  },
  {
    platform: 'Server · Linux amd64',
    category: 'server',
    filename: 'rushhush-server-linux-amd64.tar.gz',
    size: '52.1 MB',
    capability: '主控 + SFU + EasyTier',
    sha256: '2a6c90e44f',
    actionLabel: '下载'
  },
  {
    platform: 'Server · Linux arm64',
    category: 'server',
    filename: 'rushhush-server-linux-arm64.tar.gz',
    size: '49.7 MB',
    capability: '主控 + SFU + EasyTier',
    sha256: '5f18d3b72e',
    actionLabel: '下载'
  },
  {
    platform: 'Server · Windows amd64',
    category: 'server',
    filename: 'rushhush-server-windows-amd64.zip',
    size: '54.8 MB',
    capability: '主控 + SFU + EasyTier',
    sha256: '9c04e1a66b',
    actionLabel: '下载'
  }
]

export interface OfficialPluginCatalogItem {
  id: string
  name: string
  kind: 'sidecar' | 'wasm' | 'web-extension'
  platforms: string[]
  capabilities: string[]
  summary: string
  sourceUrl: string
  status: string
}

export const OFFICIAL_PLUGIN_REGISTRY_URL = 'https://rushhush.github.io/plugins/index.json'

export const officialPluginCatalog: OfficialPluginCatalogItem[] = [
  {
    id: 'rushhush.easytier',
    name: 'EasyTier Mesh',
    kind: 'sidecar',
    platforms: ['desktop'],
    capabilities: ['mesh.easytier', 'game.lan'],
    summary: '隔离式 EasyTier Sidecar 插件，提供单进程 Game LAN TUN 虚拟局域网联机与附加语音 P2P 通道。',
    sourceUrl: 'https://github.com/RushHush/rushhush-plugins/tree/main/sources/rushhush.easytier',
    status: '已发布 v0.1.0（Linux/Windows x86_64，随 v0.1.1 构建）· 待补 macOS · 桌面端内置兜底'
  },
  {
    id: 'rushhush.screenshare',
    name: 'Screen Share',
    kind: 'sidecar',
    platforms: ['desktop'],
    capabilities: ['media.screen'],
    summary: '进程隔离的屏幕共享 Sidecar 插件，支持 ShmFrame 共享内存零拷贝预览与 VP8/H264 SFU 转发。',
    sourceUrl: 'https://github.com/RushHush/rushhush-plugins/tree/main/sources/rushhush.screenshare',
    status: '已发布 v0.1.0（Linux/Windows x86_64，随 v0.1.1 构建）· 待补 macOS'
  },
  {
    id: 'rushhush.squad-toolkit',
    name: 'Squad Toolkit',
    kind: 'wasm',
    platforms: ['server', 'desktop'],
    capabilities: ['message.read', 'message.send', 'storage.kv', 'ui.slots'],
    summary: '跨平台 Wasm 开黑工具箱：支持 /roll、/team、/pick、/timer 聊天指令以及桌面端声明式快捷操作面板与历史记录持久化。',
    sourceUrl: 'https://github.com/RushHush/rushhush-plugins/tree/main/sources/rushhush.squad-toolkit',
    status: '已发布 v0.1.0 · 已签名'
  },
  {
    id: 'rushhush.soundboard',
    name: 'Soundboard',
    kind: 'web-extension',
    platforms: ['desktop'],
    capabilities: ['voice.state', 'channel.read', 'message.read', 'message.send', 'storage.kv', 'ui.slots'],
    summary: '开黑音效台插件：内置 10 个 WebAudio 实时合成音效垫，支持本地短音频导入、频道同步播报及可选 voice.playClip 语音频道混音（严格 CSP 与 graphite-dark 主题适配）。',
    sourceUrl: 'https://github.com/RushHush/rushhush-plugins/tree/main/sources/rushhush.soundboard',
    status: '已发布 v0.1.1 · 已签名（支持 voice.playClip）'
  },
  {
    id: 'rushhush.lan-helper',
    name: 'Game LAN Helper',
    kind: 'web-extension',
    platforms: ['desktop'],
    capabilities: ['voice.state', 'channel.read', 'message.send', 'storage.kv', 'ui.slots'],
    summary: 'Game LAN 联机助手插件：实时展示当前语音频道成员的虚拟局域网状态、CIDR-less 虚拟 IPv4 与语音传输模式，内置游戏端口预设并支持自定义预设、一键复制与频道发送。',
    sourceUrl: 'https://github.com/RushHush/rushhush-plugins/tree/main/sources/rushhush.lan-helper',
    status: '已发布 v0.1.0 · 已签名'
  },
  {
    id: 'rushhush.music-bot',
    name: 'Channel Music Bot',
    kind: 'sidecar',
    platforms: ['server'],
    capabilities: ['media.music_bot'],
    summary: '服务端频道音乐机器人 Sidecar（纯 Go 零依赖），支持播放队列、斜杠指令、SSRF 安全校验的 HTTP/本地播放以及认证回环 Opus RTP 注入。',
    sourceUrl: 'https://github.com/RushHush/rushhush-plugins/tree/main/sources/rushhush.music-bot',
    status: '已发布 v0.1.0 · 已签名（4 平台）'
  }
]

export const repos = [
  { name: 'rushhush-docs', role: 'SSOT 规范', desc: '架构、OpenAPI 3.1、WS 信令与部署指南', tag: 'Docs', url: 'https://github.com/RushHush/rushhush-docs' },
  { name: 'rushhush-server', role: '控制面宿主', desc: 'Go 1.25 / Supervisor / SQLite / certmagic', tag: 'Go', url: 'https://github.com/RushHush/rushhush-server' },
  { name: 'rushhush-web', role: 'UI 核心', desc: 'React + Vite 网页与桌面端共享界面', tag: 'TS', url: 'https://github.com/RushHush/rushhush-web' },
  { name: 'rushhush-desktop', role: '桌面双模端', desc: 'iced 0.14 / Rust / easytier-core Sidecar', tag: 'Rust', url: 'https://github.com/RushHush/rushhush-desktop' },
  { name: 'rushhush-plugins', role: '官方插件源码', desc: '官方收录插件源码存档与签名 Release 构建（Sidecar / Wasm / Web Extension）', tag: 'Plugins', url: 'https://github.com/RushHush/rushhush-plugins' },
  { name: 'rushhush-mobile', role: '移动原生端', desc: 'Flutter / FFI / CallKit 后台保活', tag: 'Dart', url: 'https://github.com/RushHush/rushhush-mobile' },
  { name: 'rushhush.github.io', role: '官网与插件库', desc: 'Vue 3 + Vite 官方门户与官方插件库索引（/plugins/index.json）', tag: 'Vue', url: 'https://github.com/RushHush/rushhush.github.io' }
]
