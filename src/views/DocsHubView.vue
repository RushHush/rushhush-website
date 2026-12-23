<script setup lang="ts">
import { computed, ref } from 'vue'

interface DocLinkItem {
  label: string
  to: string
}

interface DocCategory {
  title: string
  items: DocLinkItem[]
}

const query = ref('')

const quickStarts = [
  { tag: '5 分钟上手', title: '自托管快速部署', desc: '解压无 Docker 发行包，完成 doctor 自检并启动 HTTPS 实例。', to: '/deploy', tone: 'p2p' },
  { tag: '插件开发', title: '插件开发与接入指南', desc: '覆盖 Wasm、Web Extension Bridge SDK、Sidecar IPC、.rhplugin 打包与 Ed25519 签名。', to: '/docs/plugins', tone: 'sfu' },
  { tag: '架构师必读', title: 'v2.1 总体架构总览', desc: '理解 Go Supervisor、LiveKit SFU 与 EasyTier 双模协作。', to: '/transport', tone: 'p2p' },
  { tag: '跨端开发者', title: 'API 与信令契约', desc: 'OpenAPI 3.1、WebSocket 信令与 MeshTicket 票据规范。', to: '/docs/api', tone: 'relay' }
]

const categories: DocCategory[] = [
  {
    title: '插件系统与开发',
    items: [
      { label: '插件架构与 ui.mode 分级', to: '/docs/plugins#overview' },
      { label: 'manifest.json 清单与权限', to: '/docs/plugins#manifest' },
      { label: 'Wasm ABI 与 Bridge JS SDK', to: '/docs/plugins#wasm' },
      { label: 'Sidecar IPC、打包与 Ed25519 签名', to: '/docs/plugins#packaging' }
    ]
  },
  {
    title: '架构设计',
    items: [
      { label: '总体架构 v2.1', to: '/transport' },
      { label: '双模切换状态机', to: '/transport' },
      { label: '音频参数基线', to: '/features' },
      { label: '数据模型概览', to: '/docs/api' }
    ]
  },
  {
    title: '跨端协议规范',
    items: [
      { label: 'REST OpenAPI 3.1', to: '/docs/api' },
      { label: 'WebSocket 事件信封', to: '/docs/api' },
      { label: 'MeshTicket 规范', to: '/docs/api' },
      { label: '插件错误码与 Schema', to: '/docs/plugins#reference' }
    ]
  },
  {
    title: '部署与运维',
    items: [
      { label: '无 Docker 快速启动', to: '/deploy' },
      { label: 'config.yaml 参考', to: '/deploy' },
      { label: '系统服务安装', to: '/deploy' },
      { label: '备份与无损升级', to: '/deploy' }
    ]
  },
  {
    title: '客户端与合规',
    items: [
      { label: 'Desktop 桌面端说明', to: '/features' },
      { label: 'Mobile 后台保活', to: '/download' },
      { label: '官方插件市场', to: '/plugins' },
      { label: 'LGPL-3.0 合规声明', to: '/opensource#licenses' }
    ]
  }
]

const normalizedQuery = computed(() => query.value.trim().toLowerCase())

const filteredQuickStarts = computed(() => {
  const q = normalizedQuery.value
  if (!q) return quickStarts
  return quickStarts.filter(
    (item) =>
      item.tag.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q)
  )
})

const filteredCategories = computed(() => {
  const q = normalizedQuery.value
  if (!q) return categories
  return categories
    .map((cat) => {
      if (cat.title.toLowerCase().includes(q)) return cat
      const matched = cat.items.filter((it) => it.label.toLowerCase().includes(q))
      return { ...cat, items: matched }
    })
    .filter((cat) => cat.items.length > 0)
})
</script>

<template>
  <div>
    <section class="hero ambient-glow">
      <div class="container hero-inner">
        <span class="kicker">DOCUMENTATION &amp; SPECS</span>
        <h1>RushHush 文档中心</h1>
        <div class="search">
          <input
            v-model="query"
            type="search"
            placeholder="搜索部署指南、插件开发、Wasm、Bridge、Ed25519 或 API..."
            aria-label="搜索文档"
          />
          <span class="kbd mono">Ctrl K</span>
        </div>
      </div>
    </section>

    <section class="container body">
      <div v-if="filteredQuickStarts.length" class="qs-grid">
        <RouterLink v-for="q in filteredQuickStarts" :key="q.title" :to="q.to" class="card qs-card">
          <span class="mono" :class="`c-${q.tone}`">{{ q.tag }}</span>
          <h3>{{ q.title }}</h3>
          <p>{{ q.desc }}</p>
          <span class="mono link" :class="`c-${q.tone}`">阅读文档 →</span>
        </RouterLink>
      </div>

      <h2>按分类浏览文档</h2>
      <div v-if="filteredCategories.length" class="cat-grid">
        <article v-for="c in filteredCategories" :key="c.title" class="card cat-card">
          <h3>{{ c.title }}</h3>
          <RouterLink v-for="it in c.items" :key="it.label" :to="it.to" class="cat-link">
            <span>{{ it.label }}</span>
            <span class="mono">→</span>
          </RouterLink>
        </article>
      </div>
      <div v-else-if="filteredQuickStarts.length === 0" class="card empty-note">
        未找到匹配「{{ query }}」的文档条目，请尝试清空搜索词或直接浏览
        <RouterLink to="/docs/plugins" class="inline-link">插件开发文档</RouterLink>
        。
      </div>

      <div class="ph-note">
        核心协议与插件开发文档（V1 / V2）已同步上线；完整规范原文与校验向量请查阅
        <a href="https://github.com/RushHush/rushhush-docs" target="_blank" rel="noopener noreferrer" class="inline-link">RushHush/rushhush-docs</a>。
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero { border-bottom: 1px solid var(--border-subtle); padding: 60px 0 48px; text-align: center; }
.hero-inner { display: flex; flex-direction: column; align-items: center; gap: 18px; }
h1 { font-family: var(--font-heading); font-size: clamp(30px, 4.2vw, 44px); letter-spacing: -0.025em; }
.search { width: 100%; max-width: 620px; display: flex; align-items: center; gap: 10px; padding: 6px 14px; background: var(--bg-panel); border: 1px solid var(--border-strong); border-radius: 10px; }
.search input { flex: 1; background: transparent; border: 0; color: var(--text-primary); font-size: 14px; padding: 8px 0; outline: none; }
.kbd { padding: 3px 8px; border-radius: 5px; background: var(--bg-surface); border: 1px solid var(--border-subtle); font-size: 11px; color: var(--text-secondary); }
.body { padding: 48px 24px 72px; display: flex; flex-direction: column; gap: 28px; }
.qs-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
.qs-card { display: flex; flex-direction: column; gap: 10px; transition: border-color 0.15s ease; }
.qs-card:hover { border-color: var(--border-strong); }
.qs-card span:first-child { font-size: 11px; font-weight: 600; }
.qs-card h3 { font-family: var(--font-heading); font-size: 20px; }
.qs-card p { font-size: 13px; line-height: 1.6; color: var(--text-secondary); flex: 1; }
.link { font-size: 12px; }
h2 { font-family: var(--font-heading); font-size: 22px; margin-top: 8px; }
.cat-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
.cat-card h3 { font-family: var(--font-heading); font-size: 16px; margin-bottom: 10px; }
.cat-link { display: flex; justify-content: space-between; padding: 9px 0; font-size: 13px; color: var(--text-secondary); border-bottom: 1px solid var(--border-subtle); }
.cat-link:last-child { border-bottom: 0; }
.cat-link:hover { color: var(--text-primary); }
.ph-note { padding: 14px 18px; background: var(--bg-rail); border: 1px solid var(--border-subtle); border-radius: 9px; font-size: 12px; color: var(--text-muted); }
.empty-note { font-size: 13px; color: var(--text-secondary); }
.inline-link { color: var(--accent-sfu); text-decoration: underline; }
.c-p2p { color: var(--status-p2p); }
.c-sfu { color: var(--accent-sfu); }
.c-relay { color: var(--status-relay); }
@media (max-width: 860px) { .qs-grid, .cat-grid { grid-template-columns: 1fr; } }
</style>
