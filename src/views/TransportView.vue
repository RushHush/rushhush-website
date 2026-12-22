<script setup lang="ts">
import { ref } from 'vue'
import PageHero from '@/components/PageHero.vue'

const strategy = ref<'auto' | 'server' | 'p2p'>('auto')
</script>

<template>
  <div>
    <PageHero
      kicker="TRANSPORT / DUAL-MODE ENGINE"
      title="双模传输引擎：P2P 直连与 LiveKit SFU"
      subtitle="详解 auto / server / p2p 频道策略、Make-Before-Break 无缝切换、NAT 打洞回退与本地隐私模式。"
    />

    <section class="container page-body">
      <div class="card strat-bar">
        <div>
          <h3>交互演示：切换频道传输策略</h3>
          <p>[占位说明] 点击不同策略预览当前推荐路径与隐私特性。</p>
        </div>
        <div class="seg mono">
          <button type="button" :class="{ active: strategy === 'auto' }" @click="strategy = 'auto'">
            auto（推荐）
          </button>
          <button type="button" :class="{ active: strategy === 'server' }" @click="strategy = 'server'">
            server（强制 SFU）
          </button>
          <button type="button" :class="{ active: strategy === 'p2p' }" @click="strategy = 'p2p'">
            p2p（仅原生端）
          </button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="matrix">
          <thead>
            <tr>
              <th>对比维度</th>
              <th>EasyTier 直连 P2P</th>
              <th>EasyTier 私有中继</th>
              <th>LiveKit SFU 转发</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>底层协议</td><td class="mono c-p2p">Opus-over-EasyTier</td><td class="mono c-relay">easytier-core 中继</td><td class="mono c-sfu">WebRTC DTLS-SRTP + TURN</td></tr>
            <tr><td>典型端到端延迟</td><td class="mono c-p2p">8 – 22 ms [示例]</td><td class="mono c-relay">28 – 55 ms [示例]</td><td class="mono c-sfu">20 – 45 ms [示例]</td></tr>
            <tr><td>服务器出站带宽</td><td>几乎为零</td><td>随中继并发增长</td><td>按人数 × 码率转发</td></tr>
            <tr><td>Web 浏览器支持</td><td>回退 SFU</td><td>回退 SFU</td><td>全浏览器原生支持</td></tr>
            <tr><td>成员真实 IP 可见性</td><td>对等节点可见</td><td>仅服务端可见</td><td>仅服务端可见</td></tr>
            <tr><td>房间隔离机制</td><td class="mono">network_secret</td><td class="mono">--relay-network-whitelist</td><td class="mono">LiveKit Room Token</td></tr>
          </tbody>
        </table>
      </div>

      <div class="lower-grid">
        <article class="card">
          <h3>Make-Before-Break 切换时序</h3>
          <div class="steps">
            <div class="step"><span class="mono c-sfu">T+0ms</span><p>服务端下发 transport.switch（附新 rtcToken）</p></div>
            <div class="step"><span class="mono c-relay">T+40ms</span><p>保持 P2P 通话的同时并行建立 SFU 连接</p></div>
            <div class="step"><span class="mono c-p2p">T+180ms</span><p>确认新通道音轨收发就绪，切换音频路由</p></div>
            <div class="step"><span class="mono c-muted">T+220ms</span><p>平滑关闭旧 P2P 通道，更新顶部状态徽标</p></div>
          </div>
        </article>

        <article class="card">
          <h3>NAT 穿透矩阵与场景示意 [占位区]</h3>
          <div v-for="n in [
            ['Full Cone ↔ Full Cone（直连）', 96, 'p2p'],
            ['Symmetric ↔ Full Cone（打洞）', 68, 'p2p'],
            ['Symmetric ↔ Symmetric（私有中继）', 100, 'relay'],
            ['受限校园网 / 企业代理（WS / TURN）', 100, 'sfu']
          ]" :key="n[0]" class="bar-row">
            <div class="bar-lbl">
              <span>{{ n[0] }}</span>
              <span class="mono" :class="`c-${n[2]}`">{{ n[1] }}%</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" :class="`bg-${n[2]}`" :style="{ width: `${n[1]}%` }" />
            </div>
          </div>
          <p class="note">[占位符] 实测压测数据与不同运营商 NAT 穿透报告将在 Phase 2 补充。</p>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-body { padding: 48px 24px 72px; display: flex; flex-direction: column; gap: 28px; }
.strat-bar { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
.strat-bar h3 { font-family: var(--font-heading); font-size: 16px; margin-bottom: 4px; }
.strat-bar p { font-size: 12px; color: var(--text-muted); }
.seg { display: flex; gap: 4px; padding: 4px; background: var(--bg-rail); border: 1px solid var(--border-subtle); border-radius: 8px; flex-wrap: wrap; }
.seg button { padding: 7px 14px; border-radius: 6px; border: 1px solid transparent; background: transparent; color: var(--text-secondary); font-size: 12px; cursor: pointer; }
.seg button.active { background: var(--status-p2p-soft); border-color: var(--status-p2p); color: var(--status-p2p); font-weight: 600; }
.table-wrap { overflow-x: auto; background: var(--bg-panel); border: 1px solid var(--border-subtle); border-radius: 12px; }
.matrix { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 720px; }
.matrix th { text-align: left; padding: 13px 20px; background: var(--bg-surface); font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); border-bottom: 1px solid var(--border-subtle); }
.matrix td { padding: 13px 20px; border-bottom: 1px solid var(--border-subtle); color: var(--text-secondary); }
.matrix tr:last-child td { border-bottom: 0; }
.matrix td:first-child { font-weight: 600; color: var(--text-primary); }
.lower-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 20px; }
.lower-grid h3 { font-family: var(--font-heading); font-size: 18px; margin-bottom: 16px; }
.steps { display: flex; flex-direction: column; gap: 10px; }
.step { display: flex; gap: 14px; padding: 10px 12px; background: var(--bg-rail); border-radius: 8px; font-size: 13px; align-items: center; }
.step span { width: 64px; flex-shrink: 0; font-size: 11px; font-weight: 600; }
.step p { color: var(--text-secondary); }
.bar-row { margin-bottom: 14px; }
.bar-lbl { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: var(--text-secondary); }
.bar-track { height: 6px; border-radius: 3px; background: var(--bg-rail); overflow: hidden; }
.bar-fill { height: 100%; border-radius: 3px; }
.bg-p2p { background: var(--status-p2p); }
.bg-relay { background: var(--status-relay); }
.bg-sfu { background: var(--accent-sfu); }
.c-p2p { color: var(--status-p2p); }
.c-relay { color: var(--status-relay); }
.c-sfu { color: var(--accent-sfu); }
.c-muted { color: var(--text-muted); }
.note { font-size: 11px; color: var(--text-muted); }
@media (max-width: 900px) { .lower-grid { grid-template-columns: 1fr; } }
</style>
