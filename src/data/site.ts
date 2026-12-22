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

export const repos = [
  { name: 'rushhush-docs', role: 'SSOT 规范', desc: '架构、OpenAPI 3.1、WS 信令与部署指南', tag: 'Docs', url: 'https://github.com/RushHush/rushhush-docs' },
  { name: 'rushhush-server', role: '控制面宿主', desc: 'Go 1.25 / Supervisor / SQLite / certmagic', tag: 'Go', url: 'https://github.com/RushHush/rushhush-server' },
  { name: 'rushhush-web', role: 'UI 核心', desc: 'React + Vite 网页与桌面端共享界面', tag: 'TS', url: 'https://github.com/RushHush/rushhush-web' },
  { name: 'rushhush-desktop', role: '桌面双模端', desc: 'iced 0.14 / Rust / easytier-core Sidecar', tag: 'Rust', url: 'https://github.com/RushHush/rushhush-desktop' },
  { name: 'rushhush-mobile', role: '移动原生端', desc: 'Flutter / FFI / CallKit 后台保活', tag: 'Dart', url: 'https://github.com/RushHush/rushhush-mobile' },
  { name: 'rushhush-website', role: '官网与文档站', desc: 'Vue 3 + Vite + TypeScript 官方门户站点', tag: 'Vue', url: 'https://github.com/RushHush/rushhush-website' }
]
