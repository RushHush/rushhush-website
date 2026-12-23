export interface DocSection {
  id: string
  label: string
  shortLabel: string
}

export interface PluginKindItem {
  kind: 'wasm' | 'web-extension' | 'sidecar' | 'audio-dsp'
  badge: string
  statusTone: 'p2p' | 'sfu' | 'relay' | 'neutral'
  runtime: string
  platforms: string
  isolation: string
  useCases: string
}

export interface UiModeItem {
  mode: 'none' | 'declarative' | 'canvas' | 'webview'
  webview: boolean
  share: string
  renderer: string
  useCases: string
}

export interface ExtensionSlotItem {
  slot: string
  phase: 'V1' | 'V2'
  location: string
  useCase: string
}

export interface ManifestExample {
  key: 'wasm' | 'web-extension' | 'sidecar' | 'v1'
  label: string
  filename: string
  note: string
  code: string
}

export interface ManifestFieldRow {
  field: string
  required: string
  rule: string
}

export interface KindConstraintRow {
  kind: string
  required: string
  forbidden: string
  platforms: string
  uiMode: string
}

export interface PermissionRow {
  name: string
  scope: string
  risk: '低' | '中' | '高' | 'Sidecar 专属'
  riskTone: 'p2p' | 'relay' | 'danger' | 'neutral'
  desc: string
}

export interface WasmExportRow {
  signature: string
  required: string
  scope: string
  desc: string
}

export interface WasmEventRow {
  code: number
  constant: string
  permission: string
  scope: string
  payload: string
}

export interface WasmImportRow {
  signature: string
  permission: string
  scope: string
  returns: string
}

export interface BridgePermissionMapRow {
  permission: string
  methods: string[]
  events: string[]
  note?: string
}

export interface BridgeRateLimitRow {
  scope: string
  limit: string
}

export interface ThemeTokenRow {
  name: string
  value: string
  swatch?: string
  usage: string
}

export interface SidecarFrameRow {
  kind: number
  name: string
  format: string
  phase: string
  desc: string
}

export interface SidecarEnvRow {
  name: string
  desc: string
}

export interface RoomPluginRuleRow {
  step: number
  rule: string
  error: string
}

export interface TrustReconfirmRow {
  trigger: string
  reconfirm: '必须' | '否' | '直接拒绝'
  tone: 'relay' | 'p2p' | 'danger'
  note: string
}

export interface PackageLimitRow {
  item: string
  limit: string
  error: string
}

export interface SigningStepRow {
  step: number
  action: string
  error: string
}

export type ErrorCategory = 'all' | 'package' | 'signature' | 'registry' | 'bridge' | 'room'

export interface ErrorCodeRow {
  code: string
  category: Exclude<ErrorCategory, 'all'>
  httpOrRetry: string
  desc: string
}

export interface SchemaLinkItem {
  filename: string
  label: string
  desc: string
}

export interface SpecLinkItem {
  title: string
  desc: string
  url: string
}

export const docSections: DocSection[] = [
  { id: 'overview', label: '1. 架构总览与 ui.mode', shortLabel: '架构' },
  { id: 'manifest', label: '2. 清单 manifest.json 与权限', shortLabel: '清单' },
  { id: 'wasm', label: '3. Wasm 插件开发 (ABI v1)', shortLabel: 'Wasm' },
  { id: 'bridge', label: '4. Web Extension 与 Bridge SDK', shortLabel: 'Bridge' },
  { id: 'sidecar', label: '5. Sidecar 进程外插件与 IPC', shortLabel: 'Sidecar' },
  { id: 'room-plugins', label: '6. 频道级 roomPlugins 与信任', shortLabel: '房间插件' },
  { id: 'packaging', label: '7. 打包、Ed25519 签名与发布', shortLabel: '打包签名' },
  { id: 'reference', label: '8. 错误码与 Schema 速查', shortLabel: '速查' }
]

export const pluginKinds: PluginKindItem[] = [
  {
    kind: 'wasm',
    badge: 'Phase 2A · 推荐',
    statusTone: 'p2p',
    runtime: 'Desktop: wasmtime · Server: 纯 Go wazero（CGO_ENABLED=0）',
    platforms: 'server / desktop',
    isolation: '无 WASI / 无 FS / 无网络；Fuel + 线性内存上限（默认 64 MiB）',
    useCases: '聊天指令 Bot、消息过滤、房间自动化、轻量设置面板与 2D 矢量图表'
  },
  {
    kind: 'web-extension',
    badge: 'Phase 2B · 富 UI',
    statusTone: 'sfu',
    runtime: 'Desktop 按需独立停靠/弹出 wry WebView 子窗口（关闭即销毁）',
    platforms: 'desktop（Server 仅托管与声明）',
    isolation: '独立自定义协议源、严格 CSP、无痕目录、经 RushHushPluginBridge 通信',
    useCases: '音效台、共享白板、战绩/小地图面板、实时翻译等复杂交互界面'
  },
  {
    kind: 'sidecar',
    badge: 'V1 已定稿 · 特权隔离',
    statusTone: 'relay',
    runtime: '独立 OS 进程（Desktop PluginHost / Server Supervisor）',
    platforms: 'desktop / server',
    isolation: 'Named Pipe / UDS · 256-bit 随机令牌 · 可选 SHA-256 · 双向 EOF 清理',
    useCases: 'EasyTier P2P 与 Game LAN TUN、屏幕共享（ShmFrame）、本地 AI 与 LGPL 隔离'
  },
  {
    kind: 'audio-dsp',
    badge: 'V2.5 保留 · 暂未启用',
    statusTone: 'neutral',
    runtime: '预留对接 MIT 开源 CLAP 音频插件标准（Phase 2A 宿主拒绝）',
    platforms: 'desktop（规划中）',
    isolation: '独立音频 DSP 插件边界（不影响主语音线程）',
    useCases: '变声器、参数 EQ、第三方降噪与音效器'
  }
]

export const uiModes: UiModeItem[] = [
  {
    mode: 'none',
    webview: false,
    share: '~30%',
    renderer: '无界面，纯事件钩子 / 消息增强 / 日志提示',
    useCases: '指令 Bot、敏感词过滤、游戏状态上报'
  },
  {
    mode: 'declarative',
    webview: false,
    share: '~50%',
    renderer: 'UiSpec JSON 组件树 + PluginUiDrafts，由 iced 原生渲染',
    useCases: '音效板网格、投票卡、设置面板、悬浮窗状态行'
  },
  {
    mode: 'canvas',
    webview: false,
    share: '~10%',
    renderer: '2D 矢量绘图指令（iced::Canvas）或 V2 ShmFrame 共享内存纹理',
    useCases: '延迟折线图、音频频谱、P2P 拓扑图、屏幕共享预览'
  },
  {
    mode: 'webview',
    webview: true,
    share: '~10%',
    renderer: '按需拉起独立停靠/弹出 wry 子窗口，关闭即回收内存',
    useCases: '共享白板、复杂音乐点歌台、战绩详情面板'
  }
]

export const extensionSlots: ExtensionSlotItem[] = [
  { slot: 'SettingsPluginPanel', phase: 'V1', location: '「设置 → 插件管理」右侧详情面板', useCase: '插件状态、开关、配置项与日志操作' },
  { slot: 'VoiceDockAction', phase: 'V1', location: '主窗口左下三段式语音底座中行', useCase: '快捷入口按钮（如「局域网联机」「音效台」）' },
  { slot: 'OverlayBadge', phase: 'V1', location: '独立游戏悬浮窗顶部/尾部微栏', useCase: '轻量状态胶囊（P2P / Game LAN 状态指示）' },
  { slot: 'WorkspaceCustomTab', phase: 'V2', location: '主工作区顶部/侧栏可选 Tab', useCase: '屏幕共享观看台、拓扑详情等大面板' },
  { slot: 'ChannelContextMenu', phase: 'V2', location: '频道右键菜单', useCase: '权限受控的频道扩展动作' },
  { slot: 'MemberContextMenu', phase: 'V2', location: '成员右键菜单', useCase: '权限受控的成员扩展动作' },
  { slot: 'OverlayRow', phase: 'V2', location: '游戏悬浮窗独立行', useCase: '自定义扩展信息行' },
  { slot: 'StandaloneWindow', phase: 'V2', location: '独立停靠/弹出子窗口', useCase: 'web-extension 主界面（wry 沙箱）' }
]

export const manifestExamples: ManifestExample[] = [
  {
    key: 'wasm',
    label: 'Wasm (V2)',
    filename: 'manifest.json',
    note: '同时兼容 rushhush-server (wazero) 与 rushhush-desktop (wasmtime)，声明式 UI 零 WebView 开销。',
    code: `{
  "id": "community.room-bot",
  "name": "房间指令机器人",
  "version": "0.1.0",
  "apiVersion": 2,
  "kind": "wasm",
  "platforms": ["server", "desktop"],
  "entrypoint": "plugin.wasm",
  "ui": {
    "mode": "declarative",
    "slots": ["SettingsPluginPanel"]
  },
  "permissions": ["message.read", "message.send", "storage.kv", "ui.slots"],
  "limits": {
    "maxMemoryMiB": 32,
    "maxFuelPerCall": 10000000
  }
}`
  },
  {
    key: 'web-extension',
    label: 'Web Extension (V2)',
    filename: 'manifest.json',
    note: 'platforms 仅允许 ["desktop"]；Server 仅托管静态包并通过 roomPlugins 声明，不可执行。',
    code: `{
  "id": "community.soundboard",
  "name": "Soundboard 音效台",
  "version": "0.1.0",
  "apiVersion": 2,
  "kind": "web-extension",
  "platforms": ["desktop"],
  "ui": {
    "mode": "webview",
    "entry": "ui/index.html",
    "slots": ["VoiceDockAction", "StandaloneWindow"]
  },
  "permissions": ["voice.state", "channel.read", "storage.kv", "ui.slots"]
}`
  },
  {
    key: 'sidecar',
    label: 'Sidecar (V2)',
    filename: 'manifest.json',
    note: '特权进程外插件，按 <os>-<arch> 指定入口文件；可声明 fallback 在缺失/崩溃时优雅降级至 SFU。',
    code: `{
  "id": "rushhush.easytier",
  "name": "EasyTier P2P 与局域网联机",
  "version": "0.2.0",
  "apiVersion": 2,
  "kind": "sidecar",
  "platforms": ["desktop"],
  "entrypoints": {
    "windows-x86_64": "rushhush-plugin-easytier.exe",
    "windows-aarch64": "rushhush-plugin-easytier.exe",
    "linux-x86_64": "rushhush-plugin-easytier",
    "macos-aarch64": "rushhush-plugin-easytier",
    "macos-x86_64": "rushhush-plugin-easytier"
  },
  "capabilities": ["mesh.easytier", "game.lan"],
  "fallback": {
    "missingBehavior": "degrade",
    "degradeTo": "sfu"
  },
  "ui": {
    "mode": "declarative",
    "slots": ["SettingsPluginPanel", "VoiceDockAction", "OverlayBadge"]
  },
  "permissions": ["ipc.control", "net.local_loopback", "ui.slots"]
}`
  },
  {
    key: 'v1',
    label: 'V1 兼容',
    filename: 'manifest.json (apiVersion: 1)',
    note: '目录式 V1 sidecar 清单无需改写，宿主在内存中归一化为 V2 视图；sha256 可选但提供后启动必校验。',
    code: `{
  "id": "rushhush.easytier",
  "name": "EasyTier P2P 与局域网联机",
  "version": "0.1.0",
  "apiVersion": 1,
  "kind": "sidecar",
  "entrypoints": {
    "windows-x86_64": "rushhush-plugin-easytier.exe",
    "linux-x86_64": "rushhush-plugin-easytier",
    "macos-aarch64": "rushhush-plugin-easytier"
  },
  "sha256": {
    "windows-x86_64": "<optional-lowercase-hex>"
  },
  "capabilities": ["mesh.easytier", "game.lan"],
  "permissions": ["ipc.control", "net.local_loopback", "ui.slots"],
  "uiSlots": ["SettingsPluginPanel", "VoiceDockAction", "OverlayBadge"],
  "autoStart": true
}`
  }
]

export const manifestFieldRows: ManifestFieldRow[] = [
  { field: 'id', required: '必需', rule: '小写唯一标识：^(?!.*\\.\\.)[a-z0-9][a-z0-9._-]{0,63}$（禁止路径穿越与大小写冲突）' },
  { field: 'name / version', required: '必需', rule: 'version 必须为合法 SemVer 2.0（比较时忽略 +build）' },
  { field: 'apiVersion', required: '必需', rule: '固定 2（V1 遗留清单为 1，内存中自动归一化）' },
  { field: 'kind', required: '必需', rule: 'wasm | web-extension | sidecar（audio-dsp 为 V2.5 保留，Phase 2A 拒绝）' },
  { field: 'platforms', required: '必需', rule: '非空唯一数组：server | desktop（web / mobile 为前向兼容保留值）' },
  { field: 'entrypoint / entrypoints', required: '按 kind', rule: 'wasm 必需 entrypoint；sidecar 必需 entrypoints（<os>-<arch> 映射）' },
  { field: 'ui', required: 'web-extension 必需', rule: '{ mode: none|declarative|canvas|webview, entry?, slots[] }；webview ⇔ 必需 entry' },
  { field: 'permissions', required: '可选', rule: '仅允许 9 项白名单权限（见下表）；未知权限直接报 PLUGIN_MANIFEST_INVALID' },
  { field: 'capabilities', required: '可选', rule: '激活期间动态上报服务端的能力，正则 ^[a-z][a-z0-9]*(\\.[a-z0-9_]+)+$' },
  { field: 'fallback', required: '可选', rule: '{ missingBehavior: degrade|disable|block, degradeTo?: "sfu" }' },
  { field: 'limits', required: 'wasm 可选', rule: 'maxMemoryMiB (1..512)、maxFuelPerCall；宿主按自身上限截断' },
  { field: 'minDesktopVersion / minServerVersion', required: '可选', rule: '宿主低于该版本报 PLUGIN_VERSION_INCOMPATIBLE' },
  { field: 'x-*', required: '可选', rule: '顶层未知字段默认禁止（additionalProperties: false），厂商扩展须以 x- 开头' }
]

export const kindConstraintRows: KindConstraintRow[] = [
  {
    kind: 'wasm',
    required: 'entrypoint',
    forbidden: 'entrypoints',
    platforms: 'server / desktop（含保留值）',
    uiMode: 'none / declarative / canvas'
  },
  {
    kind: 'web-extension',
    required: 'ui (mode=webview + entry)',
    forbidden: 'entrypoint / entrypoints / limits',
    platforms: '仅 desktop',
    uiMode: 'webview'
  },
  {
    kind: 'sidecar',
    required: 'entrypoints',
    forbidden: 'entrypoint / limits',
    platforms: 'server / desktop',
    uiMode: 'none / declarative / canvas'
  }
]

export const permissionRows: PermissionRow[] = [
  { name: 'voice.state', scope: 'Wasm / Bridge / Sidecar', risk: '中', riskTone: 'relay', desc: '只读查看语音频道成员、静音状态与当前说话人（不暴露任何音频帧或控制）' },
  { name: 'channel.read', scope: 'Wasm / Bridge / Sidecar', risk: '低', riskTone: 'p2p', desc: '查看频道列表与当前上下文频道信息（不含密码与管理字段）' },
  { name: 'message.read', scope: 'Wasm / Bridge / Sidecar', risk: '中', riskTone: 'relay', desc: '读取当前上下文频道的消息与附件元数据（不含带签名下载 URL）' },
  { name: 'message.send', scope: 'Wasm / Bridge / Sidecar', risk: '高', riskTone: 'danger', desc: '以当前用户身份向当前上下文频道发送纯文本消息' },
  { name: 'storage.kv', scope: 'Wasm / Bridge / Sidecar', risk: '低', riskTone: 'p2p', desc: '持久化轻量键值数据（Wasm 按插件隔离；Bridge 按 (serverOrigin, pluginId) 隔离）' },
  { name: 'ui.slots', scope: 'Wasm / Bridge / Sidecar', risk: '低', riskTone: 'p2p', desc: '在宿主预设扩展槽位发布声明式 UI、Canvas 或更新入口文案与 Toast 提示' },
  { name: 'net.http', scope: 'Wasm / Bridge / Sidecar', risk: '高', riskTone: 'danger', desc: '由宿主代发仅限 HTTPS 的外网请求，内置 SSRF / 私网 / 回环地址拦截' },
  { name: 'ipc.control', scope: '仅 Sidecar', risk: 'Sidecar 专属', riskTone: 'neutral', desc: 'OS IPC 控制通道权限；禁止向 web-extension 暴露' },
  { name: 'net.local_loopback', scope: '仅 Sidecar', risk: 'Sidecar 专属', riskTone: 'neutral', desc: '访问本地回环网络权限；禁止向 web-extension 暴露' }
]

export const wasmExports: WasmExportRow[] = [
  { signature: 'memory', required: '条件必需', scope: 'Server + Desktop', desc: '导出线性内存（导出 rh_on_event / rh_on_ui_action 或调用指针导入函数时必需）' },
  { signature: 'rh_alloc(len: i32) -> ptr: i32', required: '条件必需', scope: 'Server + Desktop', desc: '向宿主返回至少 len 字节的可写缓冲区偏移，用于宿主写入事件 JSON' },
  { signature: 'rh_init() -> i32', required: '可选', scope: 'Server + Desktop', desc: '启动时调用一次；返回非 0 会中止启用' },
  { signature: 'rh_on_event(kind: i32, ptr: i32, len: i32) -> i32', required: '可选', scope: 'Server + Desktop', desc: '接收异步事件 UTF-8 JSON 负载（单条 <= 64 KiB，0 = ok）' },
  { signature: 'rh_on_ui_action(ptr: i32, len: i32) -> i32', required: '可选', scope: '仅 Desktop', desc: '接收声明式 UI 交互回调；若未导出且已授 ui.slots，则回退至 rh_on_event(4, ...)' },
  { signature: 'rh_shutdown() -> ()', required: '可选', scope: '仅 Desktop', desc: '优雅停止时的尽力清理钩子' }
]

export const wasmEventKinds: WasmEventRow[] = [
  { code: 1, constant: 'EVENT_MESSAGE_CREATED', permission: 'message.read', scope: 'Server + Desktop', payload: '{"type":"message.created","channelId","messageId","authorId","authorName","content","createdAt"}' },
  { code: 2, constant: 'EVENT_CHANNEL', permission: 'channel.read', scope: 'Server + Desktop', payload: '{"type":"channel.<action>","channelId",...}' },
  { code: 3, constant: 'EVENT_VOICE_STATE', permission: 'voice.state', scope: 'Desktop', payload: '语音频道状态快照（成员、静音、说话人、传输模式）' },
  { code: 4, constant: 'EVENT_UI_ACTION', permission: 'ui.slots', scope: 'Desktop', payload: 'UiActionPayload（slot、controlId、action、value）' },
  { code: 5, constant: 'EVENT_CUSTOM', permission: '无额外权限', scope: 'Desktop', payload: '宿主投递的自定义事件 JSON' }
]

export const wasmImports: WasmImportRow[] = [
  { signature: 'log(level: i32, ptr: i32, len: i32)', permission: '始终允许', scope: 'Server + Desktop', returns: '无；level 0=debug 1=info 2=warn 3=error；<=4 KiB/行，<=32 行/次' },
  { signature: 'kv_get(kptr, klen, vptr, vcap: i32) -> i32', permission: 'storage.kv', scope: 'Server + Desktop', returns: '实际值长度（仅 <=vcap 时拷贝）；-1 未找到；-2 参数非法' },
  { signature: 'kv_set(kptr, klen, vptr, vlen: i32) -> i32', permission: 'storage.kv', scope: 'Server + Desktop', returns: '0 成功；-2 参数非法；-3 超配额（key<=256 B，val<=64 KiB，<=1024 键，总<=1 MiB）' },
  { signature: 'kv_delete(kptr, klen: i32) -> i32', permission: 'storage.kv', scope: 'Server + Desktop', returns: '0 已删除；-1 未找到；-2 参数非法' },
  { signature: 'message_send(cptr, clen, tptr, tlen: i32) -> i32', permission: 'message.send', scope: 'Server + Desktop', returns: '0 已入队（成功后提交）；-2 非法（1..4000 B）；-3 单次上限 5 条；-4 不可用' },
  { signature: 'ui_publish(sptr, slen, nptr, nlen: i32) -> i32', permission: 'ui.slots + declarative', scope: 'Desktop', returns: '0 成功；-2 UiSpec 非法；-3 未声明槽位或超出单次 16 次更新预算' },
  { signature: 'ui_clear(sptr, slen: i32) -> i32', permission: 'ui.slots + declarative', scope: 'Desktop', returns: 'slen==0 清空全部槽位；0 成功；-2 非法；-3 未声明或超预算' },
  { signature: 'canvas_publish(sptr, slen, cptr, clen: i32) -> i32', permission: 'ui.slots + canvas', scope: 'Desktop', returns: '发布 JSON CanvasDrawList；0 成功；-2 非法；-3 未声明或超预算' },
  { signature: 'canvas_clear(sptr, slen: i32) -> i32', permission: 'ui.slots + canvas', scope: 'Desktop', returns: 'slen==0 清空全部画布槽位；0 成功；-2 非法；-3 未声明或超预算' }
]

export const wasmRustExample = `// Cargo.toml: [lib] crate-type = ["cdylib"]
// 构建命令: cargo build --target wasm32-unknown-unknown --release
use std::alloc::{alloc, Layout};

#[link(wasm_import_module = "rushhush")]
extern "C" {
    fn log(level: i32, ptr: i32, len: i32);
    fn message_send(cptr: i32, clen: i32, tptr: i32, tlen: i32) -> i32;
}

fn rh_log(level: i32, msg: &str) {
    unsafe { log(level, msg.as_ptr() as i32, msg.len() as i32) };
}

#[no_mangle]
pub extern "C" fn rh_alloc(len: i32) -> i32 {
    if len <= 0 { return 0; }
    let layout = Layout::from_size_align(len as usize, 1).unwrap();
    unsafe { alloc(layout) as i32 }
}

#[no_mangle]
pub extern "C" fn rh_init() -> i32 {
    rh_log(1, "room-bot initialized");
    0
}

#[no_mangle]
pub extern "C" fn rh_on_event(kind: i32, ptr: i32, len: i32) -> i32 {
    if kind == 1 && len > 0 {
        let bytes = unsafe { core::slice::from_raw_parts(ptr as *const u8, len as usize) };
        if let Ok(text) = core::str::from_utf8(bytes) {
            if text.contains("!ping") {
                let ch = "ch_default"; // 实际应解析 JSON 中的 channelId
                let reply = "pong!";
                unsafe {
                    message_send(ch.as_ptr() as i32, ch.len() as i32, reply.as_ptr() as i32, reply.len() as i32);
                }
            }
        }
    }
    0
}`

export const bridgeCspBaseline = `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob:; connect-src 'self'; worker-src 'self'; frame-src 'none'; child-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; manifest-src 'none'`

export const bridgeEnvelopeSnippet = `// 请求（插件 -> 宿主，单条 <= 2 MiB，在途上限 32）
{ "rhb": 1, "type": "request", "id": "req-42", "method": "message.send", "params": { "content": "Now playing: track 3" }, "timeoutMs": 5000 }

// 成功响应（宿主 -> 插件，单条 <= 8 MiB）
{ "rhb": 1, "type": "response", "id": "req-42", "ok": true, "result": { "message": { "id": "msg_01J..." } } }

// 错误响应
{ "rhb": 1, "type": "response", "id": "req-43", "ok": false, "error": { "code": "PLUGIN_BRIDGE_PERMISSION_DENIED", "message": "permission 'message.send' was not granted", "retryable": false } }

// 异步事件（seq 从 1 单调递增）
{ "rhb": 1, "type": "event", "event": "voice.speakingChanged", "seq": 17, "data": { "channelId": "ch_01J...", "speakerIds": ["u_01J..."] } }`

export const bridgePermissionsMap: BridgePermissionMapRow[] = [
  { permission: 'core（无需权限）', methods: ['host.getContext', 'bridge.cancel', 'window.setTitle', 'window.close'], events: ['theme.changed', 'window.visibilityChanged', 'bridge.closing'] },
  { permission: 'voice.state', methods: ['voice.getState'], events: ['voice.stateChanged', 'voice.speakingChanged'], note: '完全只读，零音频流/控制接口' },
  { permission: 'channel.read', methods: ['channel.getCurrent', 'channel.list'], events: ['channel.currentChanged'] },
  { permission: 'message.read', methods: ['message.list'], events: ['message.created', 'message.updated'], note: '仅上下文频道；附件仅含元数据' },
  { permission: 'message.send', methods: ['message.send'], events: [], note: '纯文本 1..2000 字符；代理 REST' },
  { permission: 'storage.kv', methods: ['storage.get', 'storage.set', 'storage.delete', 'storage.keys'], events: [], note: 'key<=128，单值<=64 KiB，总<=1 MiB' },
  { permission: 'ui.slots', methods: ['ui.updateSlot', 'ui.toast'], events: ['ui.slotActivated'], note: '仅限清单声明槽位；纯文本渲染' },
  { permission: 'net.http', methods: ['net.fetch'], events: [], note: '仅 https://；禁私网/回环；<=3 次重定向；req<=1 MiB / resp<=4 MiB' }
]

export const bridgeRateLimits: BridgeRateLimitRow[] = [
  { scope: '在途并发请求', limit: '每窗口最多 32 个' },
  { scope: 'message.send', limit: '5 次 / 10 秒（另受服务端 RATE_LIMITED 约束）' },
  { scope: 'ui.toast', limit: '3 次 / 10 秒' },
  { scope: 'ui.updateSlot', limit: '10 次 / 秒' },
  { scope: 'net.fetch', limit: '4 并发、60 次 / 分钟' },
  { scope: 'storage.set / storage.delete', limit: '60 次 / 分钟' }
]

export const bridgeStarterHtml = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Soundboard</title>
    <link rel="stylesheet" href="./style.css" />
  </head>
  <body>
    <main class="panel">
      <header class="head">
        <h1 id="title">加载中…</h1>
        <span id="speaking" class="pill">0 人说话</span>
      </header>
      <button id="send-btn" class="primary">发送状态消息</button>
    </main>
    <script src="./app.js"></script>
  </body>
</html>`

export const bridgeStarterJs = `async function main() {
  // 1. 握手就绪前不可调用其他接口
  const ctx = await RushHushPluginBridge.ready();
  document.getElementById('title').textContent = ctx.plugin.name;
  await RushHushPluginBridge.window.setTitle('控制台');

  // 2. 根据已授权集合按需订阅事件
  if (ctx.grantedPermissions.includes('voice.state')) {
    const state = await RushHushPluginBridge.voice.getState();
    renderSpeakers(state.members.filter((m) => m.speaking).map((m) => m.userId));

    const off = RushHushPluginBridge.on('voice.speakingChanged', ({ speakerIds }) => {
      renderSpeakers(speakerIds);
    });
    RushHushPluginBridge.on('bridge.closing', () => off());
  }

  // 3. 持久化插件私有数据（按 serverOrigin + pluginId 隔离）
  const clicks = ((await RushHushPluginBridge.storage.get('clicks')) || 0) + 1;
  await RushHushPluginBridge.storage.set('clicks', clicks);

  // 4. 错误处理示例（含权限拒绝与限流）
  document.getElementById('send-btn').addEventListener('click', async () => {
    try {
      await RushHushPluginBridge.message.send({ content: '🎵 Now playing: track 3' });
      await RushHushPluginBridge.ui.toast('消息已发送', 'success');
    } catch (err) {
      if (err.code === 'PLUGIN_BRIDGE_PERMISSION_DENIED') {
        await RushHushPluginBridge.ui.toast('未授予 message.send 权限', 'warning');
      } else if (err.retryable) {
        await RushHushPluginBridge.ui.toast('暂时不可用，请稍后重试', 'error');
      }
    }
  });
}

function renderSpeakers(ids) {
  document.getElementById('speaking').textContent = ids.length + ' 人说话';
}

main();`

export const bridgeStarterCss = `/* 宿主在初始化阶段经 CSSOM 注入 --rh-* 变量（graphite-dark） */
body {
  margin: 0;
  padding: 16px;
  background: var(--rh-bg-canvas);
  color: var(--rh-text-secondary);
  font: var(--rh-font-size)/1.5 var(--rh-font-family);
}
.panel {
  background: var(--rh-bg-panel);
  border: 1px solid var(--rh-border-subtle);
  border-radius: var(--rh-radius-lg);
  padding: 16px;
}
button.primary {
  background: var(--rh-brand-h);
  color: var(--rh-text-primary);
  border: 0;
  border-radius: var(--rh-radius-md);
  padding: 8px 14px;
  cursor: pointer;
}`

export const themeTokens: ThemeTokenRow[] = [
  { name: '--rh-bg-rail', value: '#1A1C1F', swatch: '#1A1C1F', usage: '窗口外框' },
  { name: '--rh-bg-input', value: '#1F2225', swatch: '#1F2225', usage: '输入框、下凹控件' },
  { name: '--rh-bg-recessed', value: '#292B2F', swatch: '#292B2F', usage: '次级下凹容器' },
  { name: '--rh-bg-panel', value: '#2E3137', swatch: '#2E3137', usage: '面板、卡片' },
  { name: '--rh-bg-canvas', value: '#36393E', swatch: '#36393E', usage: '主画布（body 背景）' },
  { name: '--rh-bg-surface', value: '#3B3F47', swatch: '#3B3F47', usage: '激活控件、内层卡片' },
  { name: '--rh-bg-hover', value: '#464B55', swatch: '#464B55', usage: '按钮悬停' },
  { name: '--rh-border-subtle', value: '#3E414B', swatch: '#3E414B', usage: '默认描边' },
  { name: '--rh-border-strong', value: '#4F545C', swatch: '#4F545C', usage: '强调描边' },
  { name: '--rh-text-primary', value: '#FFFFFF', swatch: '#FFFFFF', usage: '主标题' },
  { name: '--rh-text-secondary', value: '#D2D3D7', swatch: '#D2D3D7', usage: '正文' },
  { name: '--rh-text-muted', value: '#8B8D94', swatch: '#8B8D94', usage: '说明文案' },
  { name: '--rh-brand-fill', value: '#2D7D46', swatch: '#2D7D46', usage: '品牌主绿填充' },
  { name: '--rh-brand-text', value: '#7DD95E', swatch: '#7DD95E', usage: '品牌绿文字 / 说话光环' },
  { name: '--rh-brand-h', value: 'linear-gradient(270deg, #87A96D, #409B72 57.72%, #286E81)', swatch: 'linear-gradient(270deg, #87A96D, #409B72 57.72%, #286E81)', usage: '主操作按钮渐变' },
  { name: '--rh-status-p2p', value: '#7DD95E', swatch: '#7DD95E', usage: 'P2P 直连' },
  { name: '--rh-accent-sfu', value: '#4AA3E8', swatch: '#4AA3E8', usage: 'SFU / 信息强调' },
  { name: '--rh-status-relay', value: '#FFB40A', swatch: '#FFB40A', usage: '警告 / 中继' },
  { name: '--rh-status-danger', value: '#F64E54', swatch: '#F64E54', usage: '错误 / 危险' },
  { name: '--rh-radius-md', value: '8px', usage: '按钮与浮层圆角（sm 4px / lg 12px）' }
]

export const sidecarEnvVars: SidecarEnvRow[] = [
  { name: 'RUSHHUSH_PLUGIN_IPC', desc: 'Windows: \\\\.\\pipe\\rushhush-plugin-<host_pid>-<id>-<nonce>；Unix: $XDG_RUNTIME_DIR/...sock (0600)' },
  { name: 'RUSHHUSH_PLUGIN_ID', desc: '当前拉起的插件标识，插件须在首帧 Hello 中原样回传' },
  { name: 'RUSHHUSH_PLUGIN_TOKEN', desc: '256-bit 密码学随机令牌（64 位十六进制），首帧校验失败即断开并强杀子进程' }
]

export const sidecarFrameLayout = `+----------------+----------+----------------+----------------------------+
| length (u32)   | kind (u8)| req_id (u32)   | payload ([u8; length])     |
+----------------+----------+----------------+----------------------------+
  4 bytes LE       1 byte     4 bytes LE       length bytes (<= 4 MiB)`

export const sidecarFrames: SidecarFrameRow[] = [
  { kind: 1, name: 'Hello', format: 'JSON', phase: 'V1 已启用', desc: '插件首帧鉴权（token、pluginId、apiVersion、capabilities）' },
  { kind: 2, name: 'ControlReq', format: 'JSON', phase: 'V1 已启用', desc: '宿主 → 插件 RPC 请求（method、params，按 req_id 关联）' },
  { kind: 3, name: 'ControlResp', format: 'JSON', phase: 'V1 已启用', desc: '插件 → 宿主 RPC 响应（ok / result / error）' },
  { kind: 4, name: 'Event', format: 'JSON', phase: 'V1 已启用', desc: '双向异步事件（语音状态同步、宿主动作转发）' },
  { kind: 5, name: 'UiSpec', format: 'JSON', phase: 'V1 已启用', desc: '插件 → 宿主声明/更新各 Slot 的原生 UI 树（<=256 节点）' },
  { kind: 6, name: 'UiAction', format: 'JSON', phase: 'V1 已启用', desc: '宿主 → 插件用户交互回传（slot、controlId、action、value）' },
  { kind: 7, name: 'MediaAudio', format: 'Binary', phase: 'V2 预留', desc: '裸编码音频帧（Opus + streamId / timestampMs / flags）' },
  { kind: 8, name: 'MediaVideo', format: 'Binary', phase: 'V2 预留', desc: '裸编码视频帧（H.264/VP8 + keyframe / pts）' },
  { kind: 9, name: 'ShmFrame', format: 'JSON', phase: 'V2 预留', desc: '共享内存纹理帧通知（shmName、slotId、canvasId、width、height、seq）' }
]

export const sidecarUiPrimitives = '布局：Column / Row / Card / Divider · 展示：Text / Badge / ProgressBar · 交互：Button / Toggle / Slider / Select / TextInput · V2 预留：TextureCanvas'

export const roomPluginsPatchExample = `PATCH /api/v1/channels/{channelId}
Authorization: Bearer <owner-or-admin-token>
Content-Type: application/json

{
  "roomPlugins": [
    {
      "id": "community.soundboard",
      "kind": "web-extension",
      "version": "0.1.0",
      "permissions": ["voice.state", "channel.read", "storage.kv", "ui.slots"],
      "keyId": "sha256:b8fb78af3ff9f41a5e9cf6c4ade3f2ea4bb5ec7e1d8df3cd59571c6781a13227",
      "note": "Channel soundboard (approved by admins)"
    },
    {
      "id": "community.whiteboard",
      "kind": "web-extension",
      "version": "1.2.0-beta.1",
      "downloadUrl": "/plugins/community.whiteboard-1.2.0-beta.1.rhplugin",
      "sha256": "<64-hex-sha256-of-rhplugin>",
      "size": 123456
    }
  ]
}`

export const roomPluginRules: RoomPluginRuleRow[] = [
  { step: 1, rule: 'kind 缺失或非 web-extension（如 sidecar/wasm/audio-dsp），或含 entrypoint(s)', error: '400 PLUGIN_ROOM_KIND_FORBIDDEN' },
  { step: 2, rule: '未通过 JSON Schema（id/version 格式、未知字段、downloadUrl 缺 sha256/size、非法权限）', error: '400 PLUGIN_ROOM_PLUGINS_INVALID' },
  { step: 3, rule: '同一频道内 id 重复或条目数超过 8 项；category 频道附带非空 roomPlugins', error: '400 PLUGIN_ROOM_PLUGINS_INVALID' },
  { step: 4, rule: '客户端打开时：已验签清单与 roomPlugins 的 id/version/kind/permissions/keyId 不一致', error: 'PLUGIN_ROOM_DECLARATION_MISMATCH' }
]

export const trustReconfirmRows: TrustReconfirmRow[] = [
  { trigger: '首次打开，或在另一服务器上打开同一插件', reconfirm: '必须', tone: 'relay', note: '信任按 (serverOrigin, pluginId) 严格隔离' },
  { trigger: '同一服务器另一频道同插件，权限/签名/来源均未变', reconfirm: '否', tone: 'p2p', note: '复用信任记录，上下文频道自动切换' },
  { trigger: '权限升级（新清单权限 ⊄ 已批准集合）', reconfirm: '必须', tone: 'relay', note: '原生对话框高亮新增权限' },
  { trigger: '签名公钥 keyId 变化（含密钥轮换）', reconfirm: '必须', tone: 'relay', note: '并列展示新旧签名者指纹' },
  { trigger: '签名状态降级（verified → untrusted / unsigned）', reconfirm: '必须', tone: 'relay', note: '仅开发者模式可达，持续显示红色警示' },
  { trigger: '包来源变化（插件库 URL 或 downloadUrl 主机变更）', reconfirm: '必须', tone: 'relay', note: '防止服务端静默切换分发源' },
  { trigger: '签名公钥命中吊销列表', reconfirm: '直接拒绝', tone: 'danger', note: 'PLUGIN_SIGNATURE_KEY_REVOKED，开发者模式也不放行' }
]

export const packageLayoutSnippet = `my-plugin-0.1.0.rhplugin   # 标准 ZIP（无加密、Stored/Deflate、固定时间戳可复现）
├── manifest.json          # 必需 · 元数据、权限、ui、platforms（<= 1 MiB）
├── hashes.json            # 必需 · 除 hashes/signature 外全部文件的 SHA-256 与大小
├── signature.json         # 发布必需 · Ed25519 分离签名（仅开发者模式允许缺失）
├── plugin.wasm            # kind=wasm 入口
├── ui/index.html          # kind=web-extension 入口及静态资源
└── bin/...                # kind=sidecar 各平台可执行文件`

export const packageLimits: PackageLimitRow[] = [
  { item: '.rhplugin 总大小', limit: '<= 128 MiB', error: 'PLUGIN_PACKAGE_TOO_LARGE' },
  { item: '条目数（不含目录）', limit: '<= 4096', error: 'PLUGIN_PACKAGE_TOO_LARGE' },
  { item: '单文件 / 全部解压后大小', limit: '<= 256 MiB', error: 'PLUGIN_PACKAGE_TOO_LARGE' },
  { item: '单条目压缩比（解压 >= 1 MiB）', limit: '<= 100 : 1', error: 'PLUGIN_PACKAGE_TOO_LARGE' },
  { item: '元数据 JSON（manifest / hashes / signature）', limit: '各 <= 1 MiB，无 BOM、无重复键、仅整数', error: '对应 *_INVALID' },
  { item: '路径与条目安全', limit: '相对路径 / 分隔、禁 .. / 盘符 / 符号链接 / 大小写冲突', error: 'PLUGIN_PACKAGE_UNSAFE_PATH' }
]

export const signingFormulaSnippet = `signingDocument = {
  "hashes":   <hashes.json 解析后的完整对象>,
  "keyId":    "sha256:" + hex_lower(SHA-256(32 字节原始公钥)),
  "manifest": <manifest.json 解析后的完整对象>,
  "signedAt": "2026-12-23T12:00:00Z"   // UTC 无小数秒
}

message   = ASCII("RushHush-Plugin-Signature-v1\\n") || JCS(signingDocument)
signature = Ed25519.Sign(privateKey, message)   // RFC 8032 纯 Ed25519，严格验签拒绝 S >= L`

export const signingSteps: SigningStepRow[] = [
  { step: 1, action: '整包大小与 SHA-256 比对（若来自插件库或 roomPlugins downloadUrl）', error: 'PLUGIN_HASH_MISMATCH' },
  { step: 2, action: 'ZIP 体积上限与中央目录安全检查（先于任何解包落盘）', error: 'PLUGIN_PACKAGE_*' },
  { step: 3, action: '严格解析 manifest.json 并校验 apiVersion ∈ {1,2} 与 Schema', error: 'PLUGIN_API_VERSION_UNSUPPORTED / PLUGIN_MANIFEST_INVALID' },
  { step: 4, action: '严格解析 hashes.json；检查 signature.json（缺失时仅开发者模式放行）', error: 'PLUGIN_HASHES_INVALID / PLUGIN_SIGNATURE_MISSING' },
  { step: 5, action: '校验吊销列表（开发者模式亦拒绝）与受信公钥（自定义公钥需弹窗确认）', error: 'PLUGIN_SIGNATURE_KEY_REVOKED / PLUGIN_SIGNATURE_UNTRUSTED_KEY' },
  { step: 6, action: '构造域分隔 JCS 签名输入并执行严格 Ed25519 验签（拒绝 S >= L）', error: 'PLUGIN_SIGNATURE_INVALID' },
  { step: 7, action: '比对归档条目集合与 hashes.files，并流式复验逐文件 SHA-256', error: 'PLUGIN_FILE_SET_MISMATCH / PLUGIN_HASH_MISMATCH' },
  { step: 8, action: '平台 / min*Version / 索引一致性校验通过后，原子 rename 落盘', error: 'PLUGIN_PLATFORM_UNSUPPORTED / PLUGIN_INDEX_MISMATCH' }
]

export const packCliSnippet = `# 在 RushHush/rushhush-plugins 仓库根目录下执行（纯 Python 标准库，零外部依赖）

# 1. 本地开发测试包（未签名；需在桌面端开启「开发者模式」加载）
python scripts/pack_plugin.py staging/ dist/my-plugin-0.1.0.rhplugin

# 2. 正式签名发布包（私钥种子为 64 位十六进制，禁止提交到仓库）
export RUSHHUSH_PLUGIN_SIGNING_SEED="<64-hex-ed25519-seed>"
python scripts/pack_plugin.py staging/ dist/my-plugin-0.1.0.rhplugin \\
  --seed-env RUSHHUSH_PLUGIN_SIGNING_SEED`

export const selfHostRegistrySnippet = `# rushhush-server config.yaml（零配置默认使用官方源 https://rushhush.github.io/plugins/index.json）
plugins:
  registry_url: "https://plugins.example.com/index.json"   # 远端强制 https://
  trusted_public_keys:
    - key_id: "sha256:<64-hex>"
      public_key: "<base64-32-bytes>"
      name: "My Team Signing Key"
  allow_official_fallback: false   # 自定义源不可用时禁止静默回退

# 官网/自建静态索引生成与校验（rushhush.github.io 仓库脚本）
python scripts/registry/build_index.py
python scripts/registry/verify_registry.py`

export const errorCodeRows: ErrorCodeRow[] = [
  { code: 'PLUGIN_PACKAGE_INVALID', category: 'package', httpOrRetry: '不可重试', desc: 'ZIP 损坏、缺少 manifest/hashes 或使用了加密/不支持的压缩方式' },
  { code: 'PLUGIN_PACKAGE_UNSAFE_PATH', category: 'package', httpOrRetry: '不可重试', desc: 'Zip Slip、绝对路径、反斜杠、符号链接或大小写冲突条目' },
  { code: 'PLUGIN_PACKAGE_TOO_LARGE', category: 'package', httpOrRetry: '不可重试', desc: '整包 >128 MiB、条目 >4096、解压 >256 MiB 或压缩比 >100:1' },
  { code: 'PLUGIN_MANIFEST_INVALID', category: 'package', httpOrRetry: '不可重试', desc: '清单 Schema 非法、包含未授权权限或 web-extension 声明了 sidecar 专属权限' },
  { code: 'PLUGIN_API_VERSION_UNSUPPORTED', category: 'package', httpOrRetry: '不可重试', desc: 'manifest.apiVersion 不是 1 或 2' },
  { code: 'PLUGIN_HASHES_INVALID', category: 'package', httpOrRetry: '不可重试', desc: 'hashes.json 格式非法或未通过 Schema' },
  { code: 'PLUGIN_FILE_SET_MISMATCH', category: 'package', httpOrRetry: '不可重试', desc: '包内文件集合与 hashes.json 键集合不完全一致' },
  { code: 'PLUGIN_HASH_MISMATCH', category: 'package', httpOrRetry: '不可重试', desc: '单文件或整包 SHA-256 / 字节数不匹配' },
  { code: 'PLUGIN_PLATFORM_UNSUPPORTED', category: 'package', httpOrRetry: '不可重试', desc: '当前宿主不在 platforms 中，或 sidecar 缺少当前 <os>-<arch> 入口' },
  { code: 'PLUGIN_VERSION_INCOMPATIBLE', category: 'package', httpOrRetry: '不可重试', desc: '宿主版本低于 minDesktopVersion / minServerVersion' },
  { code: 'PLUGIN_SIGNATURE_MISSING', category: 'signature', httpOrRetry: '不可重试', desc: '缺少 signature.json（非开发者模式拒绝）' },
  { code: 'PLUGIN_SIGNATURE_INVALID', category: 'signature', httpOrRetry: '不可重试', desc: '签名格式非法、keyId 与公钥不符或 Ed25519 严格验签失败' },
  { code: 'PLUGIN_SIGNATURE_UNTRUSTED_KEY', category: 'signature', httpOrRetry: '不可重试', desc: '签名公钥不在受信列表中（非开发者模式拒绝）' },
  { code: 'PLUGIN_SIGNATURE_KEY_REVOKED', category: 'signature', httpOrRetry: '不可重试', desc: '签名公钥命中吊销列表（开发者模式同样拒绝）' },
  { code: 'PLUGIN_TRUST_DENIED', category: 'signature', httpOrRetry: '不可重试', desc: '用户在信任确认框中拒绝自定义公钥或首次打开授权' },
  { code: 'PLUGIN_INDEX_MISMATCH', category: 'registry', httpOrRetry: '不可重试', desc: '已验签清单/签名与 index.json 条目字段不一致' },
  { code: 'PLUGIN_REGISTRY_UNAVAILABLE', category: 'registry', httpOrRetry: '可重试', desc: '插件库不可达或请求超时（>10s）' },
  { code: 'PLUGIN_REGISTRY_URL_INVALID', category: 'registry', httpOrRetry: '不可重试', desc: '插件库 URL 非法或非 HTTPS（不满足本地例外）' },
  { code: 'PLUGIN_REGISTRY_INDEX_INVALID', category: 'registry', httpOrRetry: '不可重试', desc: 'index.json Schema/语义错误或 updatedAt 回滚' },
  { code: 'PLUGIN_REGISTRY_SCHEMA_UNSUPPORTED', category: 'registry', httpOrRetry: '不可重试', desc: 'index.json schemaVersion 不受支持' },
  { code: 'PLUGIN_NOT_FOUND', category: 'registry', httpOrRetry: '不可重试', desc: '插件库中不存在目标插件或指定版本' },
  { code: 'PLUGIN_DOWNLOAD_FAILED', category: 'registry', httpOrRetry: '可重试', desc: '下载 .rhplugin 返回非 2xx、中断或超出上限' },
  { code: 'PLUGIN_BRIDGE_BAD_MESSAGE', category: 'bridge', httpOrRetry: '不可重试', desc: 'Bridge 信封非法或在途请求 id 重复' },
  { code: 'PLUGIN_BRIDGE_NOT_READY', category: 'bridge', httpOrRetry: '可重试', desc: '在完成 host.getContext 握手前调用了其他方法' },
  { code: 'PLUGIN_BRIDGE_UNKNOWN_METHOD', category: 'bridge', httpOrRetry: '不可重试', desc: '方法不存在（含 sidecar 专属 ipc.* 方法）' },
  { code: 'PLUGIN_BRIDGE_INVALID_PARAMS', category: 'bridge', httpOrRetry: '不可重试', desc: '参数未通过 Schema 或槽位未在清单声明' },
  { code: 'PLUGIN_BRIDGE_PERMISSION_DENIED', category: 'bridge', httpOrRetry: '不可重试', desc: '所需权限不在当前授权集合内' },
  { code: 'PLUGIN_BRIDGE_UNAVAILABLE', category: 'bridge', httpOrRetry: '可重试', desc: '缺少上下文频道或与服务端断开连接' },
  { code: 'PLUGIN_BRIDGE_TIMEOUT', category: 'bridge', httpOrRetry: '可重试', desc: '请求超过 timeoutMs 或宿主上限' },
  { code: 'PLUGIN_BRIDGE_CANCELLED', category: 'bridge', httpOrRetry: '不可重试', desc: '调用被 AbortSignal 取消或窗口正在关闭' },
  { code: 'PLUGIN_BRIDGE_RATE_LIMITED', category: 'bridge', httpOrRetry: '可重试', desc: '超出方法限流或每窗口 32 并发在途上限' },
  { code: 'PLUGIN_BRIDGE_PAYLOAD_TOO_LARGE', category: 'bridge', httpOrRetry: '不可重试', desc: 'Bridge 消息、net.fetch 请求体或响应体超出上限' },
  { code: 'PLUGIN_BRIDGE_STORAGE_QUOTA', category: 'bridge', httpOrRetry: '不可重试', desc: 'storage.kv 超出单值 64 KiB / 1024 键 / 1 MiB 总配额' },
  { code: 'PLUGIN_BRIDGE_NET_BLOCKED', category: 'bridge', httpOrRetry: '不可重试', desc: 'net.fetch 目标非 HTTPS、命中私网/回环或包含禁用头' },
  { code: 'PLUGIN_BRIDGE_NET_FAILED', category: 'bridge', httpOrRetry: '可重试', desc: 'net.fetch DNS、TLS 或网络连接失败' },
  { code: 'PLUGIN_BRIDGE_HOST_ERROR', category: 'bridge', httpOrRetry: '可重试', desc: '宿主内部错误' },
  { code: 'PLUGIN_ROOM_KIND_FORBIDDEN', category: 'room', httpOrRetry: 'HTTP 400', desc: '服务端拒绝非 web-extension 类型的 roomPlugins 声明或可执行字段' },
  { code: 'PLUGIN_ROOM_PLUGINS_INVALID', category: 'room', httpOrRetry: 'HTTP 400', desc: 'roomPlugins 格式非法、id 重复、数量 >8 或与索引不一致' },
  { code: 'PLUGIN_ROOM_DECLARATION_MISMATCH', category: 'room', httpOrRetry: '不可重试', desc: '客户端下载并验签后的包与 roomPlugins 声明不一致' }
]

export const hostedSchemas: SchemaLinkItem[] = [
  { filename: 'plugin-manifest-v2.schema.json', label: 'manifest.json (V2)', desc: 'V2 清单 Schema 与 kind 条件约束' },
  { filename: 'plugin-manifest-v1.schema.json', label: 'manifest.json (V1)', desc: '遗留 V1 sidecar 清单兼容 Schema' },
  { filename: 'plugin-hashes.schema.json', label: 'hashes.json', desc: '包内逐文件 SHA-256 与大小清单' },
  { filename: 'plugin-signature.schema.json', label: 'signature.json', desc: 'Ed25519 分离式签名文件结构' },
  { filename: 'plugin-registry-index.schema.json', label: 'index.json', desc: '官方与自建插件库索引契约' },
  { filename: 'plugin-bridge-message.schema.json', label: 'Bridge Message', desc: 'rhb: 1 请求 / 响应 / 事件消息信封' },
  { filename: 'plugin-room-plugins.schema.json', label: 'roomPlugins', desc: '频道级 RoomPlugin 声明数组' }
]

export const ssotSpecLinks: SpecLinkItem[] = [
  {
    title: 'plugin-architecture.md',
    desc: 'V1 定稿：Sidecar 进程外插件、OS IPC 9B 分帧与动态能力协商',
    url: 'https://github.com/RushHush/rushhush-docs/blob/main/specs/plugin-architecture.md'
  },
  {
    title: 'plugin-v2-server-desktop.md',
    desc: 'V2 架构：Server & Desktop 协同、四档 ui.mode 与插件库来源',
    url: 'https://github.com/RushHush/rushhush-docs/blob/main/specs/plugin-v2-server-desktop.md'
  },
  {
    title: 'plugin-package-and-registry.md',
    desc: 'Phase 2A 冻结契约：.rhplugin、JCS、Ed25519 与 index.json',
    url: 'https://github.com/RushHush/rushhush-docs/blob/main/specs/plugin-package-and-registry.md'
  },
  {
    title: 'plugin-bridge-sdk.md',
    desc: 'Phase 2B 冻结契约：RushHushPluginBridge、CSP 与 roomPlugins',
    url: 'https://github.com/RushHush/rushhush-docs/blob/main/specs/plugin-bridge-sdk.md'
  },
  {
    title: 'RushHush/rushhush-plugins',
    desc: '官方收录插件源码存档、pack_plugin.py 与 Release 构建仓库',
    url: 'https://github.com/RushHush/rushhush-plugins'
  }
]
