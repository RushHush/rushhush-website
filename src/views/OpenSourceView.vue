<script setup lang="ts">
import PageHero from '@/components/PageHero.vue'
import { repos } from '@/data/site'
</script>

<template>
  <div>
    <PageHero
      kicker="OPEN SOURCE & ROADMAP"
      title="开源透明、路线图与 LGPL-3.0 合规"
      subtitle="RushHush 全部核心代码与协议规范均以多仓库结构开源维护，明确第三方组件许可证边界。"
    />

    <section class="container body">
      <div class="repo-grid">
        <a v-for="r in repos" :key="r.name" :href="r.url" target="_blank" rel="noopener noreferrer" class="card repo-card">
          <div class="top">
            <strong class="mono c-sfu">{{ r.name }}</strong>
            <span class="mono muted">{{ r.tag }}</span>
          </div>
          <h4>{{ r.role }}</h4>
          <p>{{ r.desc }}</p>
        </a>
        <a href="https://github.com/RushHush/rushhush-docs/issues" target="_blank" rel="noopener noreferrer" class="card repo-card">
          <div class="top">
            <strong class="mono c-sfu">参与贡献 [占位]</strong>
            <span class="mono muted">→ 查看</span>
          </div>
          <h4>Issue / PR</h4>
          <p>规范、翻译、Bug 反馈与功能提案指南</p>
        </a>
      </div>

      <div id="licenses" class="table-wrap">
        <table class="lic-table">
          <thead>
            <tr>
              <th>依赖组件</th>
              <th>许可证</th>
              <th>集成方式</th>
              <th>合规说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="strong">LiveKit Server</td>
              <td class="mono c-p2p">Apache-2.0</td>
              <td>独立子进程托管</td>
              <td>保留上游 LICENSE 与 NOTICE 文件</td>
            </tr>
            <tr>
              <td class="strong">EasyTier (easytier-core)</td>
              <td class="mono c-p2p">LGPL-3.0</td>
              <td>Sidecar 进程 / 动态库 (.so / .framework)</td>
              <td>支持用户按说明单独替换兼容二进制</td>
            </tr>
            <tr>
              <td class="strong">certmagic / SQLite</td>
              <td class="mono c-p2p">Apache-2.0 / PD</td>
              <td>Go 静态编译 / 内置</td>
              <td>[其余依赖清单占位，详见 THIRD_PARTY_NOTICES.md]</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="placeholder-box">
        <strong class="mono">Phase 0 – Phase 4 详细里程碑甘特图 / 时间轴 [占位区]</strong>
        <span>Phase 0 协议定稿 → Phase 1 服务端闭环 → Phase 2 桌面双模 → Phase 3 移动端 → Phase 4 屏幕共享 / SFrame / Bot API</span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.body { padding: 48px 24px 72px; display: flex; flex-direction: column; gap: 28px; }
.repo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.repo-card { display: flex; flex-direction: column; gap: 8px; transition: border-color 0.15s ease; }
.repo-card:hover { border-color: var(--border-strong); }
.top { display: flex; justify-content: space-between; align-items: center; }
.repo-card h4 { font-size: 13px; color: var(--text-primary); }
.repo-card p { font-size: 12px; line-height: 1.5; color: var(--text-secondary); }
.table-wrap { overflow-x: auto; background: var(--bg-panel); border: 1px solid var(--border-subtle); border-radius: 12px; }
.lic-table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 720px; }
.lic-table th { text-align: left; padding: 12px 20px; background: var(--bg-surface); font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); border-bottom: 1px solid var(--border-subtle); }
.lic-table td { padding: 13px 20px; border-bottom: 1px solid var(--border-subtle); color: var(--text-secondary); }
.lic-table tr:last-child td { border-bottom: 0; }
.strong { font-weight: 600; color: var(--text-primary); }
.c-sfu { color: var(--accent-sfu); }
.c-p2p { color: var(--status-p2p); font-size: 11.5px; }
.muted { color: var(--text-muted); font-size: 11px; }
.placeholder-box { min-height: 140px; }
.placeholder-box strong { font-size: 12.5px; }
.placeholder-box span { font-size: 12px; color: var(--text-muted); }
@media (max-width: 900px) { .repo-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 600px) { .repo-grid { grid-template-columns: 1fr; } }
</style>
