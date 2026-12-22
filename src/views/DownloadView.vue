<script setup lang="ts">
import { computed, ref } from 'vue'
import PageHero from '@/components/PageHero.vue'
import StatusPill from '@/components/StatusPill.vue'
import { releaseBinaries } from '@/data/site'

const filter = ref<'all' | 'desktop' | 'mobile' | 'server'>('all')
const filtered = computed(() =>
  filter.value === 'all' ? releaseBinaries : releaseBinaries.filter((b) => b.category === filter.value)
)
</script>

<template>
  <div>
    <PageHero
      kicker="RELEASES & BINARY DOWNLOADS"
      title="下载 RushHush 客户端与服务端发行包"
      subtitle="所有构建均由开源仓库透明产出，附带 SHA-256 校验与 EasyTier / LiveKit 独立组件版本清单。桌面端与移动端支持原生 Opus-over-EasyTier P2P 直连。"
    />

    <section class="container body">
      <div class="card rec">
        <div class="rec-left">
          <div class="rec-meta">
            <StatusPill tone="p2p">已为你匹配 · Windows x64</StatusPill>
            <span class="mono muted">v2.1.0-preview · 发布于 2026-12-18</span>
          </div>
          <h2>RushHush Desktop (Tauri v2)</h2>
          <p>
            内置 easytier-core Sidecar、LiveKit SFU 回退、全局按键说话（PTT）、系统托盘与可选虚拟局域网联机（TUN）。安装包约 24.6 MB。
          </p>
        </div>
        <div class="rec-right">
          <a href="https://github.com/RushHush/rushhush-desktop/releases" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--lg">
            下载 RushHush-Setup-x64.exe
          </a>
          <span class="mono muted hash">SHA-256: 8f94c2...a17d4e · 演示示例值</span>
        </div>
      </div>

      <div class="tabs">
        <button type="button" :class="{ active: filter === 'all' }" @click="filter = 'all'">全部平台 (8)</button>
        <button type="button" :class="{ active: filter === 'desktop' }" @click="filter = 'desktop'">Desktop 桌面端</button>
        <button type="button" :class="{ active: filter === 'mobile' }" @click="filter = 'mobile'">Mobile 移动端</button>
        <button type="button" :class="{ active: filter === 'server' }" @click="filter = 'server'">Server 发行包</button>
      </div>

      <div class="table-wrap">
        <table class="bin-table">
          <thead>
            <tr>
              <th>平台 / 架构</th>
              <th>发行包文件名</th>
              <th>体积</th>
              <th>传输能力</th>
              <th>SHA-256 (前 10 位)</th>
              <th class="right">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="bin in filtered" :key="bin.filename">
              <td class="strong">{{ bin.platform }}</td>
              <td class="mono c-sfu">{{ bin.filename }}</td>
              <td class="mono">{{ bin.size }}</td>
              <td class="c-p2p">{{ bin.capability }}</td>
              <td class="mono muted">{{ bin.sha256 }}</td>
              <td class="right">
                <a href="https://github.com/RushHush/rushhush-docs" target="_blank" rel="noopener noreferrer" class="btn btn--sm">
                  {{ bin.actionLabel }}
                </a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="notice">
        <div>
          <strong>LGPL-3.0 独立组件替换说明（EasyTier / LiveKit）</strong>
          <p>
            发行包中内置的 easytier-core 独立进程与移动端动态库（.so / .framework）均支持按 THIRD_PARTY_NOTICES.md 说明单独替换兼容版本。
          </p>
        </div>
        <RouterLink to="/opensource#licenses" class="mono notice-link">查看开源声明 →</RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.body { padding: 48px 24px 72px; display: flex; flex-direction: column; gap: 28px; }
.rec { display: flex; justify-content: space-between; align-items: center; gap: 28px; border-color: var(--accent-sfu); flex-wrap: wrap; }
.rec-left { max-width: 660px; display: flex; flex-direction: column; gap: 10px; }
.rec-meta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.rec-left h2 { font-family: var(--font-heading); font-size: 28px; }
.rec-left p { font-size: 14px; line-height: 1.6; color: var(--text-secondary); }
.rec-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.hash { font-size: 10.5px; }
.muted { color: var(--text-muted); font-size: 11px; }
.tabs { display: flex; gap: 8px; flex-wrap: wrap; }
.tabs button { padding: 8px 16px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-panel); color: var(--text-secondary); font-size: 13px; cursor: pointer; }
.tabs button.active { background: var(--accent-sfu-soft); border-color: var(--accent-sfu); color: var(--accent-sfu); font-weight: 600; }
.table-wrap { overflow-x: auto; background: var(--bg-panel); border: 1px solid var(--border-subtle); border-radius: 12px; }
.bin-table { width: 100%; border-collapse: collapse; font-size: 12.5px; min-width: 820px; }
.bin-table th { text-align: left; padding: 12px 18px; background: var(--bg-surface); color: var(--text-muted); font-family: var(--font-mono); font-size: 11px; border-bottom: 1px solid var(--border-subtle); }
.bin-table td { padding: 13px 18px; border-bottom: 1px solid var(--border-subtle); color: var(--text-secondary); }
.bin-table tr:last-child td { border-bottom: 0; }
.strong { font-weight: 600; color: var(--text-primary); }
.c-sfu { color: var(--accent-sfu); font-size: 11.5px; }
.c-p2p { color: var(--status-p2p); }
.right { text-align: right; }
.notice { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; padding: 18px 22px; border-radius: 10px; background: var(--status-relay-soft); border: 1px solid rgba(245, 158, 11, 0.3); }
.notice strong { color: var(--status-relay); font-size: 13px; }
.notice p { font-size: 12px; color: var(--text-secondary); margin-top: 4px; }
.notice-link { color: var(--status-relay); font-size: 12px; }
@media (max-width: 720px) { .rec-right { align-items: stretch; width: 100%; } }
</style>
