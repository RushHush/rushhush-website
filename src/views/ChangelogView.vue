<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHero from '@/components/PageHero.vue'
import StatusPill from '@/components/StatusPill.vue'

const filter = ref<'all' | 'server' | 'desktop' | 'mobile' | 'web'>('all')

const releases = [
  {
    version: 'v2.1.0-preview',
    date: '2026-12-18',
    badge: '最新预览',
    tone: 'p2p' as const,
    scopes: ['server', 'desktop'],
    notes: [
      { kind: '新增', color: 'p2p', text: '支持 EasyTier 房间级白名单隔离与动态 MeshTicket 轮换 [占位]' },
      { kind: '优化', color: 'sfu', text: 'Make-Before-Break 切换路径减少听感断音 [占位]' },
      { kind: '修复', color: 'relay', text: '修复对称 NAT 下中继重连超时边界问题 [占位]' }
    ]
  },
  {
    version: 'v2.0.0-alpha',
    date: '2026-11-28',
    badge: '架构里程碑',
    tone: 'sfu' as const,
    scopes: ['server', 'web'],
    notes: [
      { kind: '新增', color: 'p2p', text: '无 Docker 单发行包托管 rushhush-server + livekit-server + easytier-core [占位]' },
      { kind: '新增', color: 'sfu', text: '内置 certmagic 自动 HTTPS 与 SQLite WAL 存储 [占位]' }
    ]
  },
  {
    version: 'v0.9.0-spec',
    date: '2026-10-15',
    badge: '协议定稿',
    tone: 'neutral' as const,
    scopes: ['server', 'desktop', 'mobile', 'web'],
    notes: [{ kind: '文档', color: 'neutral', text: '发布 OpenAPI 3.1、WS 信令与统一错误码表 [占位]' }]
  }
]

const filtered = computed(() =>
  filter.value === 'all' ? releases : releases.filter((r) => r.scopes.includes(filter.value))
)
</script>

<template>
  <div>
    <PageHero
      kicker="CHANGELOG & RELEASES"
      title="更新日志"
      subtitle="记录服务端、Web、Desktop 与 Mobile 四个端点的版本迭代与协议变更。[以下条目为占位内容]"
    />

    <section class="container body">
      <div class="tabs mono">
        <button v-for="t in [['all', '全部'], ['server', 'Server'], ['desktop', 'Desktop'], ['mobile', 'Mobile'], ['web', 'Web']]" :key="t[0]" type="button" :class="{ active: filter === t[0] }" @click="filter = t[0] as typeof filter">
          {{ t[1] }}
        </button>
      </div>

      <article v-for="rel in filtered" :key="rel.version" class="card rel-card">
        <div class="rel-left">
          <strong class="mono ver">{{ rel.version }}</strong>
          <span class="mono date">{{ rel.date }}</span>
          <StatusPill :tone="rel.tone" :dot="false">{{ rel.badge }}</StatusPill>
        </div>
        <div class="rel-right">
          <div v-for="n in rel.notes" :key="n.text" class="note">
            <span class="mono kind" :class="`k-${n.color}`">{{ n.kind }}</span>
            <p>{{ n.text }}</p>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.body { padding: 40px 24px 72px; display: flex; flex-direction: column; gap: 20px; }
.tabs { display: flex; gap: 8px; flex-wrap: wrap; }
.tabs button { padding: 7px 14px; border-radius: 7px; border: 1px solid var(--border-subtle); background: var(--bg-panel); color: var(--text-secondary); font-size: 12px; cursor: pointer; }
.tabs button.active { background: var(--accent-sfu-soft); border-color: var(--accent-sfu); color: var(--accent-sfu); font-weight: 600; }
.rel-card { display: grid; grid-template-columns: 220px 1fr; gap: 28px; }
.rel-left { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.ver { font-size: 18px; }
.date { font-size: 12px; color: var(--text-muted); }
.rel-right { display: flex; flex-direction: column; gap: 10px; }
.note { display: flex; gap: 12px; align-items: center; }
.kind { width: 52px; text-align: center; padding: 3px 0; border-radius: 5px; font-size: 10px; background: var(--bg-rail); border: 1px solid var(--border-strong); flex-shrink: 0; }
.k-p2p { color: var(--status-p2p); border-color: var(--status-p2p); }
.k-sfu { color: var(--accent-sfu); border-color: var(--accent-sfu); }
.k-relay { color: var(--status-relay); border-color: var(--status-relay); }
.k-neutral { color: var(--text-secondary); }
.note p { font-size: 13px; color: var(--text-secondary); }
@media (max-width: 720px) { .rel-card { grid-template-columns: 1fr; } }
</style>
