<script setup lang="ts">
import { ref } from 'vue'
import StatusPill from '@/components/StatusPill.vue'

const mode = ref<'p2p' | 'sfu'>('p2p')
const privacyRelay = ref(false)
</script>

<template>
  <div class="preview-window">
    <div class="win-bar">
      <div class="win-left">
        <div class="dots">
          <span class="dot red" />
          <span class="dot amber" />
          <span class="dot green" />
        </div>
        <span class="mono win-title">RushHush Desktop · voice.kaito.moe</span>
      </div>

      <StatusPill :tone="mode === 'p2p' && !privacyRelay ? 'p2p' : 'sfu'">
        {{
          mode === 'p2p' && !privacyRelay
            ? 'EasyTier P2P 直连已激活 · 用户态加密无 TUN'
            : 'LiveKit SFU 转发已激活 · 真实 IP 已隐藏'
        }}
      </StatusPill>

      <span class="mono win-hint">AUTO · Make-Before-Break</span>
    </div>

    <div class="ws-body">
      <aside class="rail">
        <span class="rail-icon active">KH</span>
        <span class="rail-icon">PD</span>
        <span class="rail-icon">+</span>
      </aside>

      <aside class="sidebar">
        <div class="sb-head">
          <span class="sb-name">Kaito Home Voice</span>
          <span class="mono sb-count">12</span>
        </div>

        <div class="ch-list">
          <span class="cat">语音频道</span>
          <div class="ch-active">
            <span>开黑小队</span>
            <span class="mono ch-cap">4/6</span>
          </div>
          <div class="member">
            <span><i class="m-dot p2p" />林远</span>
            <span class="mono p2p-t">11ms</span>
          </div>
          <div class="member">
            <span><i class="m-dot p2p" />小明</span>
            <span class="mono p2p-t">14ms</span>
          </div>
          <div class="member">
            <span><i class="m-dot relay" />阿泽</span>
            <span class="mono relay-t">42ms</span>
          </div>
          <div class="member">
            <span><i class="m-dot sfu" />你</span>
            <span class="mono sfu-t">本机</span>
          </div>

          <span class="cat cat-gap">其他频道</span>
          <div class="ch-item"><span>闲聊休息室</span><span class="mono muted">2/8</span></div>
          <div class="ch-item"><span>游戏联机大厅</span><span class="mono muted">TUN</span></div>
          <div class="ch-item"><span>公告与规则</span><span class="mono muted">#</span></div>
        </div>

        <div class="dock">
          <div class="mono dock-status" :class="{ sfu: mode === 'sfu' || privacyRelay }">
            ● {{ mode === 'p2p' && !privacyRelay ? 'P2P 直连 · 11ms' : 'SFU 转发 · 26ms' }}
          </div>
          <div class="dock-btns">
            <span>静音</span>
            <span>耳机</span>
            <span class="danger">挂断</span>
          </div>
        </div>
      </aside>

      <section class="stage">
        <div class="stage-head">
          <div>
            <h3>开黑小队 · 实时双模拓扑</h3>
            <p>
              {{
                mode === 'p2p' && !privacyRelay
                  ? '全员原生客户端，自动启用 EasyTier 用户态直连，严格 NAT 走私有中继。'
                  : '当前已平滑切换至 LiveKit SFU 转发路径，所有成员真实 IP 对彼此隐藏。'
              }}
            </p>
          </div>
          <div class="seg mono">
            <button
              type="button"
              :class="{ active: mode === 'p2p' && !privacyRelay }"
              @click="mode = 'p2p'; privacyRelay = false"
            >
              Auto (P2P)
            </button>
            <button
              type="button"
              :class="{ active: mode === 'sfu' || privacyRelay }"
              @click="mode = 'sfu'"
            >
              Server SFU
            </button>
          </div>
        </div>

        <div class="topo-box">
          <svg class="topo-lines" viewBox="0 0 640 310" preserveAspectRatio="none" aria-hidden="true">
            <line
              x1="164"
              y1="150"
              x2="262"
              y2="68"
              :stroke="mode === 'p2p' && !privacyRelay ? '#22c55e' : '#4a9fd8'"
              stroke-width="2"
            />
            <line
              x1="164"
              y1="160"
              x2="262"
              y2="242"
              :stroke="mode === 'p2p' && !privacyRelay ? '#22c55e' : '#4a9fd8'"
              stroke-width="2"
            />
            <line
              x1="164"
              y1="155"
              x2="268"
              y2="155"
              :stroke="mode === 'p2p' && !privacyRelay ? '#f59e0b' : '#4a9fd8'"
              stroke-width="2"
              stroke-dasharray="6 5"
            />
            <line
              x1="378"
              y1="155"
              x2="476"
              y2="155"
              :stroke="mode === 'p2p' && !privacyRelay ? '#f59e0b' : '#4a9fd8'"
              stroke-width="2"
              stroke-dasharray="6 5"
            />
          </svg>

          <div class="peer peer-me">
            <span class="avatar sfu">ME</span>
            <strong>你 (本机)</strong>
            <small class="mono">Windows · Tauri</small>
            <em class="badge sfu">{{ mode === 'p2p' && !privacyRelay ? '直连 · 38 kbps' : 'SFU · 36 kbps' }}</em>
          </div>

          <div class="peer peer-ly" :class="{ 'is-sfu': mode === 'sfu' || privacyRelay }">
            <span class="avatar p2p">LY</span>
            <strong>林远</strong>
            <small class="mono">macOS · Desktop</small>
            <em class="badge p2p">{{ mode === 'p2p' && !privacyRelay ? '● P2P 11ms' : '● SFU 24ms' }}</em>
          </div>

          <div class="relay-core" :class="{ 'is-sfu': mode === 'sfu' || privacyRelay }">
            <strong class="mono">{{ mode === 'p2p' && !privacyRelay ? 'easytier-core' : 'livekit-server' }}</strong>
            <span>{{ mode === 'p2p' && !privacyRelay ? '私有中继 · 42ms' : 'SFU 转发 · 26ms' }}</span>
          </div>

          <div class="peer peer-xm" :class="{ 'is-sfu': mode === 'sfu' || privacyRelay }">
            <span class="avatar p2p">XM</span>
            <strong>小明</strong>
            <small class="mono">iOS · Flutter</small>
            <em class="badge p2p">{{ mode === 'p2p' && !privacyRelay ? '● P2P 14ms' : '● SFU 28ms' }}</em>
          </div>

          <div class="peer peer-az">
            <span class="avatar relay">AZ</span>
            <strong>阿泽</strong>
            <small class="mono">严格 NAT · Win</small>
            <em class="badge relay">{{ mode === 'p2p' && !privacyRelay ? '● 中继 42ms' : '● SFU 31ms' }}</em>
          </div>
        </div>

        <div class="telemetry">
          <div><span>编码</span><strong class="mono">Opus 48kHz</strong></div>
          <div><span>码率</span><strong class="mono p2p-t">38 kbps</strong></div>
          <div><span>抗弱网</span><strong class="mono">DTX / FEC</strong></div>
          <div><span>丢包率</span><strong class="mono p2p-t">0.1%</strong></div>
          <div><span>抖动</span><strong class="mono sfu-t">2.1 ms</strong></div>
        </div>
      </section>

      <aside class="inspector">
        <h4>成员音量与隐私</h4>
        <div v-for="m in [{ n: '林远', p: 120, c: 'p2p' }, { n: '小明', p: 90, c: 'p2p' }, { n: '阿泽', p: 140, c: 'relay' }]" :key="m.n" class="vol-card">
          <div class="vol-row">
            <span>{{ m.n }}</span>
            <span class="mono" :class="`${m.c}-t`">{{ m.p }}%</span>
          </div>
          <div class="track"><div class="fill" :class="m.c" :style="{ width: `${Math.min(100, m.p * 0.65)}%` }" /></div>
        </div>

        <button type="button" class="priv-card" @click="privacyRelay = !privacyRelay">
          <div class="priv-row">
            <span>隐藏公网 IP</span>
            <span class="switch" :class="{ on: privacyRelay }"><i /></span>
          </div>
          <p>开启后强制走 Server SFU 或私有中继，绝不暴露真实 IP。</p>
        </button>

        <div class="tun-card">
          <strong>虚拟局域网 · 可选</strong>
          <span class="mono">10.144.0.2 / 24</span>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.preview-window {
  width: 100%;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
  text-align: left;
}

.win-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  background: var(--bg-rail);
  border-bottom: 1px solid var(--border-subtle);
  flex-wrap: wrap;
}

.win-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dots {
  display: flex;
  gap: 6px;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
}
.red { background: rgba(239, 68, 68, 0.72); }
.amber { background: rgba(245, 158, 11, 0.72); }
.green { background: rgba(34, 197, 94, 0.72); }

.win-title,
.win-hint {
  font-size: 11px;
  color: var(--text-secondary);
}

.win-hint {
  color: var(--text-muted);
}

.ws-body {
  display: grid;
  grid-template-columns: 56px 210px 1fr 210px;
  min-height: 440px;
}

.rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 14px 0;
  background: var(--bg-rail);
  border-right: 1px solid var(--border-subtle);
}

.rail-icon {
  width: 36px;
  height: 36px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  font-family: var(--font-heading);
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
}

.rail-icon.active {
  border-radius: 10px;
  background: var(--accent-sfu-soft);
  border-color: var(--accent-sfu);
  color: var(--accent-sfu);
}

.sidebar {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border-subtle);
  background: var(--bg-panel);
}

.sb-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border-subtle);
}

.sb-name {
  font-size: 13px;
  font-weight: 600;
}

.sb-count {
  font-size: 11px;
  color: var(--status-p2p);
}

.ch-list {
  flex: 1;
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cat {
  font-size: 10px;
  font-weight: 600;
  color: var(--text-muted);
  padding: 0 4px 2px;
}

.cat-gap {
  margin-top: 10px;
}

.ch-active,
.ch-item,
.member {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  padding: 6px 8px;
  border-radius: 6px;
}

.ch-active {
  background: var(--bg-surface);
  border: 1px solid var(--status-p2p);
  font-weight: 600;
}

.ch-cap {
  font-size: 10px;
  color: var(--status-p2p);
}

.member {
  padding-left: 16px;
  color: var(--text-secondary);
}

.member span:first-child {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.m-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
}
.m-dot.p2p { background: var(--status-p2p); }
.m-dot.relay { background: var(--status-relay); }
.m-dot.sfu { background: var(--accent-sfu); }

.p2p-t { color: var(--status-p2p); font-size: 10px; }
.relay-t { color: var(--status-relay); font-size: 10px; }
.sfu-t { color: var(--accent-sfu); font-size: 10px; }
.muted { color: var(--text-muted); font-size: 10px; }

.ch-item {
  color: var(--text-secondary);
}

.dock {
  background: var(--bg-rail);
  border-top: 1px solid var(--border-subtle);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dock-status {
  font-size: 11px;
  font-weight: 600;
  color: var(--status-p2p);
}

.dock-status.sfu {
  color: var(--accent-sfu);
}

.dock-btns {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.dock-btns span {
  text-align: center;
  padding: 5px 0;
  font-size: 11px;
  font-weight: 600;
  border-radius: 5px;
  background: var(--bg-surface);
}

.dock-btns .danger {
  background: var(--status-danger-soft);
  color: var(--status-danger);
}

.stage {
  padding: 16px 18px;
  background: var(--bg-canvas);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stage-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.stage-head h3 {
  font-family: var(--font-heading);
  font-size: 15px;
  font-weight: 600;
}

.stage-head p {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}

.seg {
  display: flex;
  gap: 3px;
  padding: 3px;
  background: var(--bg-rail);
  border: 1px solid var(--border-subtle);
  border-radius: 7px;
}

.seg button {
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 10px;
  padding: 4px 10px;
  border-radius: 5px;
  cursor: pointer;
}

.seg button.active {
  background: var(--status-p2p-soft);
  border-color: var(--status-p2p);
  color: var(--status-p2p);
}

.topo-box {
  position: relative;
  height: 310px;
  background: var(--bg-rail);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  overflow: hidden;
}

.topo-lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.peer,
.relay-core {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  background: var(--bg-panel);
  border-radius: 10px;
  border: 1.5px solid var(--border-strong);
  transform: translate(-50%, -50%);
}

.peer {
  width: 128px;
}

.peer strong {
  font-size: 12px;
}

.peer small {
  font-size: 9px;
  color: var(--text-muted);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  font-family: var(--font-heading);
  font-size: 11px;
  font-weight: 700;
}

.avatar.sfu { background: #163044; border: 1.5px solid var(--accent-sfu); }
.avatar.p2p { background: #143022; border: 1.5px solid var(--status-p2p); }
.avatar.relay { background: #2d2211; border: 1.5px solid var(--status-relay); }

.badge {
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 9px;
  padding: 2px 7px;
  border-radius: 999px;
}
.badge.sfu { background: var(--accent-sfu-soft); color: var(--accent-sfu); }
.badge.p2p { background: var(--status-p2p-soft); color: var(--status-p2p); }
.badge.relay { background: var(--status-relay-soft); color: var(--status-relay); }

.peer-me { left: 16%; top: 50%; border-color: var(--accent-sfu); }
.peer-ly { left: 50%; top: 20%; border-color: var(--status-p2p); }
.peer-xm { left: 50%; top: 80%; border-color: var(--status-p2p); }
.peer-az { left: 84%; top: 50%; border-color: var(--status-relay); }
.peer-ly.is-sfu,
.peer-xm.is-sfu { border-color: var(--accent-sfu); }

.relay-core {
  left: 50%;
  top: 50%;
  padding: 7px 12px;
  background: var(--status-relay-soft);
  border: 1px solid var(--status-relay);
  color: var(--status-relay);
  font-size: 10px;
}
.relay-core.is-sfu {
  background: var(--accent-sfu-soft);
  border-color: var(--accent-sfu);
  color: var(--accent-sfu);
}
.relay-core span {
  font-size: 9px;
  color: var(--text-secondary);
}

.telemetry {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}

.telemetry div {
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: 7px;
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.telemetry span {
  font-size: 10px;
  color: var(--text-muted);
}

.telemetry strong {
  font-size: 11px;
}

.inspector {
  padding: 14px;
  border-left: 1px solid var(--border-subtle);
  background: var(--bg-panel);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.inspector h4 {
  font-family: var(--font-heading);
  font-size: 12px;
  font-weight: 600;
}

.vol-card,
.priv-card,
.tun-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.vol-row,
.priv-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  font-weight: 600;
}

.track {
  height: 4px;
  border-radius: 2px;
  background: var(--bg-rail);
  overflow: hidden;
}

.fill {
  height: 100%;
  border-radius: 2px;
}
.fill.p2p { background: var(--status-p2p); }
.fill.relay { background: var(--status-relay); }

.priv-card {
  text-align: left;
  color: var(--text-primary);
  cursor: pointer;
}

.priv-card p {
  font-size: 10px;
  line-height: 1.45;
  color: var(--text-muted);
}

.switch {
  width: 28px;
  height: 16px;
  border-radius: 999px;
  background: var(--bg-rail);
  border: 1px solid var(--border-strong);
  padding: 2px;
  display: inline-flex;
  align-items: center;
}

.switch i {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: var(--text-secondary);
  transition: transform 0.15s ease;
}

.switch.on {
  background: var(--accent-sfu);
  border-color: var(--accent-sfu);
}

.switch.on i {
  background: #fff;
  transform: translateX(12px);
}

.tun-card {
  background: var(--accent-sfu-soft);
  border-color: rgba(74, 159, 216, 0.3);
}

.tun-card strong {
  font-size: 11px;
  color: var(--accent-sfu);
}

.tun-card span {
  font-size: 10px;
  color: var(--text-secondary);
}

@media (max-width: 1120px) {
  .ws-body {
    grid-template-columns: 1fr;
  }
  .rail,
  .sidebar,
  .inspector {
    display: none;
  }
}

@media (max-width: 680px) {
  .topo-box {
    height: 260px;
  }
  .peer {
    width: 102px;
    padding: 8px 4px;
  }
  .peer small,
  .win-hint {
    display: none;
  }
  .telemetry {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
