<script setup lang="ts">
import { ref } from 'vue'

const query = ref('')
const quickStarts = [
  { tag: '5 分钟上手', title: '自托管快速部署', desc: '解压无 Docker 发行包，完成 doctor 自检并启动 HTTPS 实例。', to: '/deploy', tone: 'p2p' },
  { tag: '架构师必读', title: 'v2.1 总体架构总览', desc: '理解 Go Supervisor、LiveKit SFU 与 EasyTier 双模协作。', to: '/transport', tone: 'sfu' },
  { tag: '跨端开发者', title: 'API 与信令契约', desc: 'OpenAPI 3.1、WebSocket 信令与 MeshTicket 票据规范。', to: '/docs/api', tone: 'relay' }
]
const categories = [
  { title: '架构设计', items: ['总体架构 v2.1', '双模切换状态机', '音频参数基线', '数据模型概览'], to: '/transport' },
  { title: '跨端协议规范', items: ['REST OpenAPI 3.1', 'WebSocket 事件信封', 'MeshTicket 规范', '统一错误码表'], to: '/docs/api' },
  { title: '部署与运维', items: ['无 Docker 快速启动', 'config.yaml 参考', '系统服务安装', '备份与无损升级'], to: '/deploy' },
  { title: '客户端与合规', items: ['Desktop 桌面端说明', 'Mobile 后台保活', 'TUN 游戏联机', 'LGPL-3.0 合规声明'], to: '/opensource' }
]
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
            placeholder="搜索部署指南、API 端点、错误码或 EasyTier 配置..."
            aria-label="搜索文档"
          />
          <span class="kbd mono">Ctrl K</span>
        </div>
      </div>
    </section>

    <section class="container body">
      <div class="qs-grid">
        <RouterLink v-for="q in quickStarts" :key="q.title" :to="q.to" class="card qs-card">
          <span class="mono" :class="`c-${q.tone}`">{{ q.tag }}</span>
          <h3>{{ q.title }}</h3>
          <p>{{ q.desc }}</p>
          <span class="mono link" :class="`c-${q.tone}`">阅读文档 →</span>
        </RouterLink>
      </div>

      <h2>按分类浏览文档</h2>
      <div class="cat-grid">
        <article v-for="c in categories" :key="c.title" class="card cat-card">
          <h3>{{ c.title }}</h3>
          <RouterLink v-for="it in c.items" :key="it" :to="c.to" class="cat-link">
            <span>{{ it }}</span>
            <span class="mono">→</span>
          </RouterLink>
        </article>
      </div>

      <div class="ph-note">
        [占位说明] 文档正文由 rushhush-docs 仓库同步渲染，完整全文检索索引与多语言切换将在后续接入。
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
.qs-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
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
.c-p2p { color: var(--status-p2p); }
.c-sfu { color: var(--accent-sfu); }
.c-relay { color: var(--status-relay); }
@media (max-width: 860px) { .qs-grid, .cat-grid { grid-template-columns: 1fr; } }
</style>
