<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import PageHero from '@/components/PageHero.vue'
import StatusPill from '@/components/StatusPill.vue'
import {
  bridgeCspBaseline,
  bridgeEnvelopeSnippet,
  bridgePermissionsMap,
  bridgeRateLimits,
  bridgeStarterCss,
  bridgeStarterHtml,
  bridgeStarterJs,
  docSections,
  errorCodeRows,
  extensionSlots,
  hostedSchemas,
  kindConstraintRows,
  manifestExamples,
  manifestFieldRows,
  packCliSnippet,
  packageLayoutSnippet,
  packageLimits,
  permissionRows,
  pluginKinds,
  roomPluginRules,
  roomPluginsPatchExample,
  selfHostRegistrySnippet,
  sidecarEnvVars,
  sidecarFrameLayout,
  sidecarFrames,
  sidecarUiPrimitives,
  signingFormulaSnippet,
  signingSteps,
  ssotSpecLinks,
  themeTokens,
  trustReconfirmRows,
  uiModes,
  wasmEventKinds,
  wasmExports,
  wasmImports,
  wasmRustExample,
  type ErrorCategory,
  type ManifestExample
} from '@/data/pluginDocs'

const baseUrl = import.meta.env.BASE_URL
const schemaHref = (filename: string) => `${baseUrl}plugins/schemas/${filename}`

const activeSection = ref(docSections[0].id)
const activeManifestKey = ref<ManifestExample['key']>('wasm')
const activeStarterTab = ref<'html' | 'js' | 'css'>('html')
const errorCategory = ref<ErrorCategory>('all')
const errorSearch = ref('')
const copiedKey = ref<string | null>(null)

let copyTimer: number | undefined
let observer: IntersectionObserver | undefined

const activeManifest = computed(
  () => manifestExamples.find((item) => item.key === activeManifestKey.value) ?? manifestExamples[0]
)

const starterMeta = computed(() => {
  if (activeStarterTab.value === 'js') {
    return { filename: 'ui/app.js', code: bridgeStarterJs }
  }
  if (activeStarterTab.value === 'css') {
    return { filename: 'ui/style.css', code: bridgeStarterCss }
  }
  return { filename: 'ui/index.html', code: bridgeStarterHtml }
})

const errorCategories: Array<{ key: ErrorCategory; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'package', label: '包与清单' },
  { key: 'signature', label: '签名与信任' },
  { key: 'registry', label: '插件库' },
  { key: 'bridge', label: 'Bridge SDK' },
  { key: 'room', label: '房间插件' }
]

const filteredErrorCodes = computed(() => {
  const q = errorSearch.value.trim().toLowerCase()
  return errorCodeRows.filter((row) => {
    const matchCat = errorCategory.value === 'all' || row.category === errorCategory.value
    if (!matchCat) return false
    if (!q) return true
    return row.code.toLowerCase().includes(q) || row.desc.toLowerCase().includes(q)
  })
})

function categoryLabel(cat: Exclude<ErrorCategory, 'all'>): string {
  switch (cat) {
    case 'package':
      return '包与清单'
    case 'signature':
      return '签名与信任'
    case 'registry':
      return '插件库'
    case 'bridge':
      return 'Bridge SDK'
    case 'room':
      return '房间插件'
  }
}

async function copyCode(key: string, text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = key
    if (copyTimer !== undefined) {
      window.clearTimeout(copyTimer)
    }
    copyTimer = window.setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = null
    }, 1800)
  } catch {
    copiedKey.value = null
  }
}

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible.length > 0) {
        activeSection.value = visible[0].target.id
      }
    },
    { rootMargin: '-96px 0px -65% 0px', threshold: 0 }
  )
  for (const sec of docSections) {
    const el = document.getElementById(sec.id)
    if (el) observer.observe(el)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  if (copyTimer !== undefined) {
    window.clearTimeout(copyTimer)
  }
})
</script>

<template>
  <div>
    <PageHero
      kicker="PLUGIN DEVELOPER GUIDE · V1 & V2"
      title="插件开发与接入文档"
      subtitle="完整覆盖 RushHush 三类插件（Wasm 沙箱、Web Extension 独立窗口、Sidecar 进程外扩展）、四档 ui.mode 分级、RushHushPluginBridge JS SDK、频道级 roomPlugins 以及 .rhplugin 打包与 Ed25519 签名发布流程。"
    >
      <div class="hero-actions">
        <RouterLink to="/plugins" class="btn btn--primary">查看官方插件市场 →</RouterLink>
        <a
          href="https://github.com/RushHush/rushhush-plugins"
          target="_blank"
          rel="noopener noreferrer"
          class="btn"
        >
          插件源码仓库 ↗
        </a>
        <a href="#reference" class="btn">下载 JSON Schema</a>
      </div>
    </PageHero>

    <div class="container mobile-jump">
      <a
        v-for="sec in docSections"
        :key="sec.id"
        :href="`#${sec.id}`"
        class="jump-pill mono"
        :class="{ active: activeSection === sec.id }"
        @click="activeSection = sec.id"
      >
        {{ sec.shortLabel }}
      </a>
    </div>

    <div class="container docs-shell">
      <aside class="nav-col">
        <div class="nav-sticky">
          <h4 class="mono col-title">文档目录</h4>
          <nav class="sec-nav" aria-label="插件文档目录">
            <a
              v-for="sec in docSections"
              :key="sec.id"
              :href="`#${sec.id}`"
              :class="{ active: activeSection === sec.id }"
              @click="activeSection = sec.id"
            >
              {{ sec.label }}
            </a>
          </nav>

          <div class="nav-note">
            <span class="mono c-p2p">SSOT 对齐</span>
            <p>字段与签名规则与 rushhush-docs 规范仓库及 CI 校验保持一致。</p>
          </div>
        </div>
      </aside>

      <article class="main-col">
        <!-- Section 1: Overview -->
        <section id="overview" class="doc-section">
          <div class="sec-head">
            <span class="kicker">01 / ARCHITECTURE &amp; UI.MODE</span>
            <h2>架构总览与四档 ui.mode 分级</h2>
            <p>
              RushHush 插件体系遵循两条核心设计红线：<strong>实时语音零 WebView 介入</strong>（采集、降噪、Opus 编码与传输 100% 运行于原生内核）以及
              <strong>服务端保持 Go 单二进制 CGO_ENABLED=0</strong>（内嵌纯 Go wazero 运行时）。未打开 Web Extension 时默认零额外 WebView 内存开销。
            </p>
          </div>

          <div class="kind-grid">
            <div v-for="item in pluginKinds" :key="item.kind" class="card kind-card">
              <div class="kind-top">
                <code class="mono kind-name">{{ item.kind }}</code>
                <StatusPill :tone="item.statusTone" :dot="false">{{ item.badge }}</StatusPill>
              </div>
              <dl class="kind-dl">
                <div>
                  <dt>运行机制</dt>
                  <dd>{{ item.runtime }}</dd>
                </div>
                <div>
                  <dt>支持平台</dt>
                  <dd class="mono">{{ item.platforms }}</dd>
                </div>
                <div>
                  <dt>安全边界</dt>
                  <dd>{{ item.isolation }}</dd>
                </div>
                <div>
                  <dt>典型场景</dt>
                  <dd>{{ item.useCases }}</dd>
                </div>
              </dl>
            </div>
          </div>

          <h3>四档 ui.mode 分级</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>ui.mode</th>
                  <th>启用 WebView</th>
                  <th>经验占比</th>
                  <th>桌面端渲染方式</th>
                  <th>典型场景</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in uiModes" :key="row.mode">
                  <td><code class="mono c-sfu">{{ row.mode }}</code></td>
                  <td class="mono" :class="row.webview ? 'c-relay' : 'c-p2p'">
                    {{ row.webview ? '按需挂载' : '否（原生）' }}
                  </td>
                  <td class="mono muted">{{ row.share }}</td>
                  <td>{{ row.renderer }}</td>
                  <td>{{ row.useCases }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>宿主预设扩展槽位（ui.slots）</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>槽位名</th>
                  <th>阶段</th>
                  <th>挂载位置</th>
                  <th>典型用途</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="slot in extensionSlots" :key="slot.slot">
                  <td><code class="mono c-sfu">{{ slot.slot }}</code></td>
                  <td class="mono" :class="slot.phase === 'V1' ? 'c-p2p' : 'muted'">{{ slot.phase }}</td>
                  <td>{{ slot.location }}</td>
                  <td>{{ slot.useCase }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Section 2: Manifest & Permissions -->
        <section id="manifest" class="doc-section">
          <div class="sec-head">
            <span class="kicker">02 / MANIFEST &amp; PERMISSIONS</span>
            <h2>manifest.json 清单与权限白名单</h2>
            <p>
              所有 V2 插件使用 <code class="mono">apiVersion: 2</code>，顶层未知字段默认禁止（厂商扩展使用 <code class="mono">x-*</code> 前缀）。元数据 JSON 必须为无 BOM UTF-8，且拒绝重复键、<code class="mono">NaN</code>/<code class="mono">Infinity</code> 与浮点数。
            </p>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <div class="tab-strip">
                <button
                  v-for="ex in manifestExamples"
                  :key="ex.key"
                  type="button"
                  :class="{ active: activeManifestKey === ex.key }"
                  @click="activeManifestKey = ex.key"
                >
                  {{ ex.label }}
                </button>
              </div>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode(`manifest-${activeManifest.key}`, activeManifest.code)"
              >
                {{ copiedKey === `manifest-${activeManifest.key}` ? '已复制' : '复制' }}
              </button>
            </div>
            <div class="code-meta mono">
              <span>{{ activeManifest.filename }}</span>
              <span class="muted">{{ activeManifest.note }}</span>
            </div>
            <pre class="code-pre mono"><code>{{ activeManifest.code }}</code></pre>
          </div>

          <h3>核心字段约束</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>字段</th>
                  <th>要求</th>
                  <th>约束说明</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in manifestFieldRows" :key="row.field">
                  <td><code class="mono c-sfu">{{ row.field }}</code></td>
                  <td class="mono muted nowrap">{{ row.required }}</td>
                  <td>{{ row.rule }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>按 kind 条件约束矩阵</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>kind</th>
                  <th>必需字段</th>
                  <th>禁止字段</th>
                  <th>允许 platforms</th>
                  <th>允许 ui.mode</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in kindConstraintRows" :key="row.kind">
                  <td><code class="mono c-sfu">{{ row.kind }}</code></td>
                  <td class="mono">{{ row.required }}</td>
                  <td class="mono muted">{{ row.forbidden }}</td>
                  <td>{{ row.platforms }}</td>
                  <td class="mono">{{ row.uiMode }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>9 项显式权限白名单</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>权限标识</th>
                  <th>适用范围</th>
                  <th>风险级别</th>
                  <th>授权能力说明</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in permissionRows" :key="row.name">
                  <td><code class="mono c-sfu">{{ row.name }}</code></td>
                  <td class="mono muted nowrap">{{ row.scope }}</td>
                  <td class="nowrap">
                    <span class="risk-pill mono" :class="`tone-${row.riskTone}`">{{ row.risk }}</span>
                  </td>
                  <td>{{ row.desc }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Section 3: Wasm -->
        <section id="wasm" class="doc-section">
          <div class="sec-head">
            <span class="kicker">03 / WASM SANDBOX (ABI V1)</span>
            <h2>Wasm 插件开发（wasmtime / wazero）</h2>
            <p>
              Desktop（<code class="mono">wasmtime</code>）与 Server（纯 Go <code class="mono">wazero</code>）共享同一套 <code class="mono">module "rushhush"</code> ABI v1。默认<strong>禁止 WASI、文件系统、网络与时钟/随机导入</strong>，只允许链接清单权限显式授予的宿主函数。
            </p>
          </div>

          <div class="callout-info">
            <strong>沙箱配额与熔断默认基线</strong>
            <ul>
              <li>线性内存上限：<code class="mono">min(manifest.limits.maxMemoryMiB, hostCap)</code>，默认 <code class="mono">64 MiB</code>，硬上限 <code class="mono">512 MiB</code>。</li>
              <li>指令/超时预算：Desktop 启用燃料计量（默认 <code class="mono">50,000,000</code> fuel，硬上限 <code class="mono">500M</code>）；Server 使用墙钟截止时间（默认 <code class="mono">250 ms</code>）。</li>
              <li>异常隔离：任何 Trap、OOM、超限或 Panic 仅停止并标记当前插件为 <code class="mono">crashed</code>，宿主进程与语音通话不受影响。</li>
              <li>副作用事务：KV 刷盘、UI 更新与 <code class="mono">message_send</code> 均在单次 guest 调用成功返回后才提交。</li>
            </ul>
          </div>

          <h3>模块导出函数（Guest Exports）</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>导出符号</th>
                  <th>要求</th>
                  <th>支持端</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in wasmExports" :key="row.signature">
                  <td><code class="mono c-sfu">{{ row.signature }}</code></td>
                  <td class="mono muted nowrap">{{ row.required }}</td>
                  <td class="mono muted nowrap">{{ row.scope }}</td>
                  <td>{{ row.desc }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>事件类型（rh_on_event kind）</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>kind</th>
                  <th>常量</th>
                  <th>所需权限</th>
                  <th>支持端</th>
                  <th>JSON 负载说明</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in wasmEventKinds" :key="row.code">
                  <td class="mono c-p2p">{{ row.code }}</td>
                  <td><code class="mono">{{ row.constant }}</code></td>
                  <td class="mono c-sfu">{{ row.permission }}</td>
                  <td class="mono muted nowrap">{{ row.scope }}</td>
                  <td>{{ row.payload }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>宿主导入函数（module "rushhush"）</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>函数签名</th>
                  <th>权限门禁</th>
                  <th>支持端</th>
                  <th>返回值与配额说明</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in wasmImports" :key="row.signature">
                  <td><code class="mono c-sfu">{{ row.signature }}</code></td>
                  <td class="mono muted nowrap">{{ row.permission }}</td>
                  <td class="mono muted nowrap">{{ row.scope }}</td>
                  <td>{{ row.returns }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <span class="code-label mono">最小 Rust 插件示例（wasm32-unknown-unknown）</span>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode('wasm-rust', wasmRustExample)"
              >
                {{ copiedKey === 'wasm-rust' ? '已复制' : '复制' }}
              </button>
            </div>
            <pre class="code-pre mono"><code>{{ wasmRustExample }}</code></pre>
          </div>
        </section>

        <!-- Section 4: Bridge SDK -->
        <section id="bridge" class="doc-section">
          <div class="sec-head">
            <span class="kicker">04 / WEB EXTENSION &amp; BRIDGE SDK</span>
            <h2>Web Extension 与 RushHushPluginBridge JS SDK</h2>
            <p>
              <code class="mono">kind: "web-extension"</code> 插件在 Desktop 端运行于按需创建的独立停靠/弹出 <code class="mono">wry</code> WebView 子窗口中（无痕临时目录、关闭即销毁）。每个插件拥有独立自定义协议源（macOS/Linux: <code class="mono">rhplugin://&lt;h&gt;/</code>，Windows: <code class="mono">https://rhplugin.&lt;h&gt;/</code>），并通过只读冻结的 <code class="mono">window.RushHushPluginBridge</code> 与宿主通信。
            </p>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <span class="code-label mono">严格 CSP 响应头基线（宿主强制下发，仅可收紧不可放宽）</span>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode('bridge-csp', bridgeCspBaseline)"
              >
                {{ copiedKey === 'bridge-csp' ? '已复制' : '复制' }}
              </button>
            </div>
            <pre class="code-pre mono wrap-pre"><code>{{ bridgeCspBaseline }}</code></pre>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <span class="code-label mono">消息信封（rhb: 1 · request / response / event）</span>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode('bridge-envelope', bridgeEnvelopeSnippet)"
              >
                {{ copiedKey === 'bridge-envelope' ? '已复制' : '复制' }}
              </button>
            </div>
            <pre class="code-pre mono"><code>{{ bridgeEnvelopeSnippet }}</code></pre>
          </div>

          <h3>权限 ↔ 方法 ↔ 事件 1:1 映射</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>权限</th>
                  <th>方法（Methods）</th>
                  <th>事件（Events）</th>
                  <th>备注</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in bridgePermissionsMap" :key="row.permission">
                  <td><code class="mono c-sfu">{{ row.permission }}</code></td>
                  <td class="mono">{{ row.methods.length ? row.methods.join(', ') : '—' }}</td>
                  <td class="mono">{{ row.events.length ? row.events.join(', ') : '—' }}</td>
                  <td class="muted">{{ row.note ?? '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>每窗口限流策略</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>范围</th>
                  <th>上限（超限返回 PLUGIN_BRIDGE_RATE_LIMITED）</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in bridgeRateLimits" :key="row.scope">
                  <td><code class="mono c-sfu">{{ row.scope }}</code></td>
                  <td class="mono">{{ row.limit }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <div class="tab-strip">
                <button type="button" :class="{ active: activeStarterTab === 'html' }" @click="activeStarterTab = 'html'">
                  ui/index.html
                </button>
                <button type="button" :class="{ active: activeStarterTab === 'js' }" @click="activeStarterTab = 'js'">
                  ui/app.js
                </button>
                <button type="button" :class="{ active: activeStarterTab === 'css' }" @click="activeStarterTab = 'css'">
                  ui/style.css
                </button>
              </div>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode(`starter-${activeStarterTab}`, starterMeta.code)"
              >
                {{ copiedKey === `starter-${activeStarterTab}` ? '已复制' : '复制' }}
              </button>
            </div>
            <div class="code-meta mono">
              <span>{{ starterMeta.filename }}</span>
              <span class="muted">先调用 ready() 完成握手，再根据 ctx.grantedPermissions 启用功能。</span>
            </div>
            <pre class="code-pre mono"><code>{{ starterMeta.code }}</code></pre>
          </div>

          <h3>主题 CSS Variables（graphite-dark）</h3>
          <div class="token-grid">
            <div v-for="tok in themeTokens" :key="tok.name" class="token-item">
              <span
                class="token-swatch"
                :style="{ background: tok.swatch ?? 'var(--bg-surface)' }"
              />
              <div class="token-info">
                <code class="mono c-sfu">{{ tok.name }}</code>
                <span class="mono muted token-val">{{ tok.value }}</span>
                <span class="token-usage">{{ tok.usage }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Section 5: Sidecar -->
        <section id="sidecar" class="doc-section">
          <div class="sec-head">
            <span class="kicker">05 / SIDECAR &amp; OS IPC</span>
            <h2>Sidecar 进程外插件与裸 OS IPC</h2>
            <p>
              重型或涉及原生系统能力的插件（如 <code class="mono">rushhush.easytier</code>、<code class="mono">rushhush.screenshare</code>）以独立子进程方式运行，避免 Rust ABI 耦合与崩溃波及主客户端，同时满足 LGPL-3.0 进程隔离合规。插件查找优先级：<strong>UserDir &gt; BundledDir &gt; BuiltinFallback</strong>。
            </p>
          </div>

          <h3>环境变量注入与通道安全</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>环境变量</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="env in sidecarEnvVars" :key="env.name">
                  <td><code class="mono c-sfu">{{ env.name }}</code></td>
                  <td>{{ env.desc }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <span class="code-label mono">9 字节 Little-Endian 分帧信封（MAX_FRAME_LEN = 4 MiB）</span>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode('sidecar-frame', sidecarFrameLayout)"
              >
                {{ copiedKey === 'sidecar-frame' ? '已复制' : '复制' }}
              </button>
            </div>
            <pre class="code-pre mono"><code>{{ sidecarFrameLayout }}</code></pre>
          </div>

          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>kind</th>
                  <th>名称</th>
                  <th>格式</th>
                  <th>阶段</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="frame in sidecarFrames" :key="frame.kind">
                  <td class="mono c-p2p">{{ frame.kind }}</td>
                  <td><code class="mono">{{ frame.name }}</code></td>
                  <td class="mono muted">{{ frame.format }}</td>
                  <td class="mono nowrap" :class="frame.phase.startsWith('V1') ? 'c-p2p' : 'muted'">{{ frame.phase }}</td>
                  <td>{{ frame.desc }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="callout-info">
            <strong>声明式 UI 与可靠性工程要求</strong>
            <ul>
              <li><strong>UI 原语与草稿态：</strong>{{ sidecarUiPrimitives }}。宿主通过 <code class="mono">PluginUiDrafts</code> 维持乐观本地输入态，避免击键与滑块拖动阻塞在 IPC 往返上（单插件节点上限 <code class="mono">256</code>）。</li>
              <li><strong>双向 EOF 自清理：</strong>一旦 IPC 读端返回 EOF 或断连（含宿主被强杀），插件必须立即终止全部托管子进程后退出，杜绝孤儿端口或残留 TUN 网卡。</li>
              <li><strong>防管道死锁：</strong>托管子进程 <code class="mono">stdout/stderr</code> 必须异步排空至 <strong>120 行</strong> 有界环形缓冲区。</li>
              <li><strong>动态能力协商：</strong>桌面端插件启停或崩溃时上报 WS <code class="mono">session.capabilities_update</code>，服务端即时重评并按需下发 <code class="mono">transport.switch</code> 降级至 SFU 或恢复 P2P。</li>
            </ul>
          </div>
        </section>

        <!-- Section 6: roomPlugins -->
        <section id="room-plugins" class="doc-section">
          <div class="sec-head">
            <span class="kicker">06 / ROOM PLUGINS &amp; TRUST</span>
            <h2>频道级 roomPlugins 协议与首次打开信任模型</h2>
            <p>
              服务端可在频道元数据 <code class="mono">Channel.roomPlugins</code> 中推荐/启用最多 <strong>8 项</strong>插件，且<strong>仅限沙箱 web-extension</strong>（禁止下发 sidecar / wasm / 任意可执行文件）。客户端严格遵循<strong>不预取</strong>原则，仅在用户主动点击时才下载、验签并弹出原生信任确认对话框。
            </p>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <span class="code-label mono">PATCH /api/v1/channels/{channelId}（整体替换，仅 owner / admin）</span>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode('room-plugins-patch', roomPluginsPatchExample)"
              >
                {{ copiedKey === 'room-plugins-patch' ? '已复制' : '复制' }}
              </button>
            </div>
            <pre class="code-pre mono"><code>{{ roomPluginsPatchExample }}</code></pre>
          </div>

          <h3>服务端与客户端校验规则</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>校验规则</th>
                  <th>失败错误码</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in roomPluginRules" :key="row.step">
                  <td class="mono muted">{{ row.step }}</td>
                  <td>{{ row.rule }}</td>
                  <td><code class="mono c-danger">{{ row.error }}</code></td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>信任确认与重新弹窗触发条件</h3>
          <p class="sec-sub">
            信任确认对话框由 Desktop <code class="mono">iced</code> 原生模态窗口渲染（<strong>默认焦点在「拒绝」</strong>，绝不使用 WebView），记录按 <code class="mono">(serverOrigin, pluginId)</code> 隔离并可随时在「设置 → 插件管理」中撤销。
          </p>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>触发条件</th>
                  <th>重新弹窗</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in trustReconfirmRows" :key="row.trigger">
                  <td>{{ row.trigger }}</td>
                  <td class="nowrap">
                    <span class="risk-pill mono" :class="`tone-${row.tone}`">{{ row.reconfirm }}</span>
                  </td>
                  <td>{{ row.note }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Section 7: Packaging & Signing -->
        <section id="packaging" class="doc-section">
          <div class="sec-head">
            <span class="kicker">07 / PACKAGING, SIGNING &amp; REGISTRY</span>
            <h2>.rhplugin 打包、Ed25519 签名与发布流程</h2>
            <p>
              所有分发包采用可复现的确定性 ZIP 格式 <code class="mono">.rhplugin</code>，先验签、后哈希、再原子落盘解包。默认官方插件库索引为 <code class="mono">https://rushhush.github.io/plugins/index.json</code>，自托管服务端可自由配置私有源。
            </p>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <span class="code-label mono">.rhplugin 归档结构（推荐文件名 &lt;id&gt;-&lt;version&gt;.rhplugin）</span>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode('pkg-layout', packageLayoutSnippet)"
              >
                {{ copiedKey === 'pkg-layout' ? '已复制' : '复制' }}
              </button>
            </div>
            <pre class="code-pre mono"><code>{{ packageLayoutSnippet }}</code></pre>
          </div>

          <h3>归档安全与体积上限</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>检查项</th>
                  <th>上限 / 规则</th>
                  <th>超限错误码</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in packageLimits" :key="row.item">
                  <td>{{ row.item }}</td>
                  <td class="mono">{{ row.limit }}</td>
                  <td><code class="mono c-danger">{{ row.error }}</code></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <span class="code-label mono">Ed25519 签名输入（RFC 8785 JCS 整数子集）</span>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode('sign-formula', signingFormulaSnippet)"
              >
                {{ copiedKey === 'sign-formula' ? '已复制' : '复制' }}
              </button>
            </div>
            <pre class="code-pre mono"><code>{{ signingFormulaSnippet }}</code></pre>
          </div>

          <h3>验签与安装顺序（摘要）</h3>
          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>校验步骤</th>
                  <th>失败错误码</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in signingSteps" :key="row.step">
                  <td class="mono c-sfu">{{ row.step }}</td>
                  <td>{{ row.action }}</td>
                  <td><code class="mono c-danger">{{ row.error }}</code></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="callout-warn">
            <strong>开发者模式边界说明</strong>
            <p>
              桌面端「设置 → 插件管理 → 开发者模式」仅放宽 <strong>未签名（unsigned）</strong> 与 <strong>公钥未受信但签名有效（untrusted）</strong>，且卡片会持续显示风险徽标；<strong>签名无效、摘要不符、公钥已吊销与不安全 ZIP 在开发者模式下依然强制拒绝。</strong>
            </p>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <span class="code-label mono">本地打包与离线 Ed25519 签名命令</span>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode('pack-cli', packCliSnippet)"
              >
                {{ copiedKey === 'pack-cli' ? '已复制' : '复制' }}
              </button>
            </div>
            <pre class="code-pre mono"><code>{{ packCliSnippet }}</code></pre>
          </div>

          <div class="code-panel">
            <div class="code-bar">
              <span class="code-label mono">自建插件库配置与索引生成</span>
              <button
                type="button"
                class="copy-btn mono"
                @click="copyCode('self-host-reg', selfHostRegistrySnippet)"
              >
                {{ copiedKey === 'self-host-reg' ? '已复制' : '复制' }}
              </button>
            </div>
            <pre class="code-pre mono"><code>{{ selfHostRegistrySnippet }}</code></pre>
          </div>

          <div class="card submit-card">
            <h4>向官方插件市场提交流程</h4>
            <ol>
              <li>在 <strong>RushHush/rushhush-plugins</strong> 维护插件源码与构建流水线，通过 <code>pack_plugin.py</code> 生成确定性 <code>.rhplugin</code> 资产。</li>
              <li>使用离线官方 Ed25519 私钥签名（禁止将私钥提交至任何仓库），上传产物至 Release 或官网 <code>public/plugins/packages/&lt;id&gt;/&lt;version&gt;/</code>。</li>
              <li>在 <strong>RushHush/rushhush.github.io</strong> 运行 <code>build_index.py</code> 与 <code>verify_registry.py</code>，通过 CI 校验与 CODEOWNERS 审阅（涉及 <code>net.http</code> / <code>ipc.control</code> / <code>sidecar</code> 需人工批准）后自动上线 <code>/plugins/index.json</code>。</li>
            </ol>
          </div>
        </section>

        <!-- Section 8: Reference -->
        <section id="reference" class="doc-section">
          <div class="sec-head">
            <span class="kicker">08 / ERROR CODES &amp; SCHEMAS</span>
            <h2>错误码速查与 JSON Schema 下载</h2>
            <p>按分类或关键字实时筛选全部插件相关错误码，或直接获取官网托管的 7 份 JSON Schema（draft 2020-12）。</p>
          </div>

          <div class="err-toolbar">
            <div class="tab-strip">
              <button
                v-for="cat in errorCategories"
                :key="cat.key"
                type="button"
                :class="{ active: errorCategory === cat.key }"
                @click="errorCategory = cat.key"
              >
                {{ cat.label }}
              </button>
            </div>
            <input
              v-model="errorSearch"
              type="search"
              class="err-search"
              placeholder="搜索错误码或说明..."
              aria-label="搜索插件错误码"
            />
          </div>

          <div class="table-wrap">
            <table class="doc-table">
              <thead>
                <tr>
                  <th>错误码</th>
                  <th>分类</th>
                  <th>状态 / 重试</th>
                  <th>说明</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="filteredErrorCodes.length === 0">
                  <td colspan="4" class="empty-td muted">没有匹配的错误码，请尝试清空筛选条件。</td>
                </tr>
                <tr v-for="row in filteredErrorCodes" :key="row.code">
                  <td><code class="mono c-danger">{{ row.code }}</code></td>
                  <td class="mono muted nowrap">{{ categoryLabel(row.category) }}</td>
                  <td class="mono muted nowrap">{{ row.httpOrRetry }}</td>
                  <td>{{ row.desc }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>官网托管的 JSON Schema（draft 2020-12）</h3>
          <div class="schema-grid">
            <a
              v-for="schema in hostedSchemas"
              :key="schema.filename"
              :href="schemaHref(schema.filename)"
              target="_blank"
              rel="noopener noreferrer"
              class="card schema-card"
            >
              <div class="schema-top">
                <strong class="mono c-sfu">{{ schema.label }}</strong>
                <span class="mono muted">↗</span>
              </div>
              <span class="mono schema-file">{{ schema.filename }}</span>
              <p>{{ schema.desc }}</p>
            </a>
          </div>
        </section>
      </article>

      <aside class="aside-col">
        <div class="aside-sticky">
          <div class="card aside-card">
            <h4 class="mono col-title">SSOT 权威规范</h4>
            <a
              v-for="spec in ssotSpecLinks"
              :key="spec.url"
              :href="spec.url"
              target="_blank"
              rel="noopener noreferrer"
              class="spec-link"
            >
              <strong class="mono c-sfu">{{ spec.title }} ↗</strong>
              <span>{{ spec.desc }}</span>
            </a>
          </div>

          <div class="card aside-card">
            <h4 class="mono col-title">Schema 快照</h4>
            <a
              v-for="schema in hostedSchemas"
              :key="schema.filename"
              :href="schemaHref(schema.filename)"
              target="_blank"
              rel="noopener noreferrer"
              class="mini-schema-link mono"
            >
              <span>{{ schema.label }}</span>
              <span class="muted">↗</span>
            </a>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}

.mobile-jump {
  display: none;
  gap: 8px;
  overflow-x: auto;
  padding: 14px 24px 0;
}

.jump-pill {
  flex-shrink: 0;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-panel);
  color: var(--text-secondary);
  font-size: 11.5px;
}

.jump-pill.active {
  border-color: var(--accent-sfu);
  background: var(--accent-sfu-soft);
  color: var(--accent-sfu);
}

.docs-shell {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr) 240px;
  gap: 32px;
  padding: 40px 24px 80px;
  align-items: start;
}

.nav-sticky,
.aside-sticky {
  position: sticky;
  top: 90px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.col-title {
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.sec-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  border-left: 1px solid var(--border-subtle);
  padding-left: 14px;
}

.sec-nav a {
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--text-secondary);
  padding: 5px 0;
  transition: color 0.15s ease;
}

.sec-nav a:hover,
.sec-nav a.active {
  color: var(--accent-sfu);
  font-weight: 600;
}

.nav-note {
  padding: 12px 14px;
  border-radius: 9px;
  background: var(--bg-rail);
  border: 1px solid var(--border-subtle);
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--text-muted);
}

.nav-note p {
  margin-top: 4px;
}

.main-col {
  display: flex;
  flex-direction: column;
  gap: 56px;
  min-width: 0;
}

.doc-section {
  display: flex;
  flex-direction: column;
  gap: 18px;
  scroll-margin-top: 92px;
}

.sec-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-subtle);
}

.sec-head h2 {
  font-family: var(--font-heading);
  font-size: clamp(22px, 2.6vw, 28px);
  letter-spacing: -0.02em;
}

.sec-head p,
.sec-sub {
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.doc-section h3 {
  font-family: var(--font-heading);
  font-size: 16px;
  color: var(--text-primary);
  margin-top: 6px;
}

.doc-section code {
  font-size: 0.92em;
}

.kind-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.kind-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kind-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.kind-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--accent-sfu);
}

.kind-dl {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
  font-size: 12px;
}

.kind-dl > div {
  display: grid;
  grid-template-columns: 62px 1fr;
  gap: 8px;
}

.kind-dl dt {
  color: var(--text-muted);
}

.kind-dl dd {
  margin: 0;
  color: var(--text-secondary);
  line-height: 1.5;
}

.table-wrap {
  overflow-x: auto;
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
}

.doc-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
  min-width: 600px;
}

.doc-table th {
  text-align: left;
  padding: 10px 14px;
  background: var(--bg-surface);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 11px;
  border-bottom: 1px solid var(--border-subtle);
  white-space: nowrap;
}

.doc-table td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  vertical-align: top;
  line-height: 1.55;
}

.doc-table tr:last-child td {
  border-bottom: 0;
}

.nowrap {
  white-space: nowrap;
}

.empty-td {
  text-align: center;
  padding: 22px;
}

.code-panel {
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  overflow: hidden;
  background: var(--bg-rail);
}

.code-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: var(--bg-surface);
  border-bottom: 1px solid var(--border-subtle);
  flex-wrap: wrap;
}

.code-label {
  font-size: 11.5px;
  color: var(--text-secondary);
}

.tab-strip {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tab-strip button {
  padding: 5px 11px;
  border-radius: 6px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-panel);
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
}

.tab-strip button.active {
  background: var(--accent-sfu-soft);
  border-color: var(--accent-sfu);
  color: var(--accent-sfu);
  font-weight: 600;
}

.copy-btn {
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-panel);
  color: var(--text-primary);
  font-size: 11px;
  cursor: pointer;
  white-space: nowrap;
}

.copy-btn:hover {
  background: var(--bg-hover);
}

.code-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 7px 14px;
  font-size: 11px;
  border-bottom: 1px solid var(--border-subtle);
  color: var(--text-primary);
}

.code-pre {
  margin: 0;
  padding: 14px 16px;
  font-size: 12px;
  line-height: 1.62;
  color: var(--text-primary);
  overflow-x: auto;
}

.wrap-pre {
  white-space: pre-wrap;
  word-break: break-word;
}

.callout-info {
  padding: 16px 18px;
  border-radius: 10px;
  background: var(--accent-sfu-soft);
  border: 1px solid rgba(74, 159, 216, 0.35);
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.callout-info strong {
  color: var(--text-primary);
}

.callout-info ul {
  margin: 8px 0 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.callout-warn {
  padding: 16px 18px;
  border-radius: 10px;
  background: var(--status-relay-soft);
  border: 1px solid rgba(245, 158, 11, 0.35);
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.callout-warn strong {
  color: var(--status-relay);
}

.callout-warn p {
  margin-top: 6px;
}

.token-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.token-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
}

.token-swatch {
  width: 30px;
  height: 30px;
  border-radius: 7px;
  border: 1px solid var(--border-strong);
  flex-shrink: 0;
}

.token-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}

.token-val {
  font-size: 10.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.token-usage {
  font-size: 11.5px;
  color: var(--text-secondary);
}

.submit-card {
  padding: 18px 22px;
}

.submit-card h4 {
  font-family: var(--font-heading);
  font-size: 15px;
  margin-bottom: 10px;
}

.submit-card ol {
  margin: 0;
  padding-left: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.err-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.err-search {
  min-width: 210px;
  flex: 0 1 260px;
  padding: 7px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: var(--bg-panel);
  color: var(--text-primary);
  font-size: 12.5px;
  outline: none;
}

.err-search:focus {
  border-color: var(--accent-sfu);
}

.schema-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.schema-card {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  transition: border-color 0.15s ease;
}

.schema-card:hover {
  border-color: var(--accent-sfu);
}

.schema-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12.5px;
}

.schema-file {
  font-size: 10.5px;
  color: var(--text-muted);
  word-break: break-all;
}

.schema-card p {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.aside-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.spec-link {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-bottom: 9px;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 11.5px;
}

.spec-link:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.spec-link span {
  color: var(--text-muted);
  line-height: 1.45;
}

.mini-schema-link {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
  color: var(--text-secondary);
  padding: 4px 0;
}

.mini-schema-link:hover {
  color: var(--accent-sfu);
}

.risk-pill {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 5px;
  font-size: 10.5px;
  font-weight: 600;
}

.risk-pill.tone-p2p {
  background: var(--status-p2p-soft);
  color: var(--status-p2p);
}

.risk-pill.tone-relay {
  background: var(--status-relay-soft);
  color: var(--status-relay);
}

.risk-pill.tone-danger {
  background: var(--status-danger-soft);
  color: var(--status-danger);
}

.risk-pill.tone-neutral {
  background: var(--bg-surface);
  color: var(--text-muted);
}

.c-sfu { color: var(--accent-sfu); }
.c-p2p { color: var(--status-p2p); }
.c-relay { color: var(--status-relay); }
.c-danger { color: var(--status-danger); }
.muted { color: var(--text-muted); }

@media (max-width: 1180px) {
  .docs-shell {
    grid-template-columns: 200px minmax(0, 1fr);
  }
  .aside-col {
    display: none;
  }
}

@media (max-width: 1080px) {
  .mobile-jump {
    display: flex;
  }
  .docs-shell {
    grid-template-columns: 1fr;
    padding-top: 22px;
  }
  .nav-col {
    display: none;
  }
}

@media (max-width: 720px) {
  .kind-grid,
  .token-grid,
  .schema-grid {
    grid-template-columns: 1fr;
  }
}
</style>
