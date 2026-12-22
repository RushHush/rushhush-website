<script setup lang="ts">
import { ref } from 'vue'
import MeshPreview from '@/components/MeshPreview.vue'
import StatusPill from '@/components/StatusPill.vue'
import { repos } from '@/data/site'

const deployTab = ref<'unix' | 'win' | 'service'>('unix')
const audioProfile = ref<'voice' | 'music'>('voice')
const privacyOnly = ref(true)

const barHeights = [
  16, 26, 40, 56, 48, 32, 60, 54, 38, 24, 44, 58, 52, 30, 22, 36, 48, 42, 28, 18, 34, 46, 38, 22,
  14, 24, 32, 20
]

const modeCards = [
  {
    tone: 'p2p' as const,
    pill: 'p2p_direct · 最低延迟',
    title: 'EasyTier 直连 P2P',
    proto: 'Opus-over-EasyTier (用户态加密)',
    desc: '全员为桌面或移动端且人数未超阈值时，点对点直接传输原生 Opus 帧。默认免提权、不创建系统网卡、不消耗服务器带宽。',
    specs: [
      ['典型延迟', '8 – 22 ms'],
      ['服务器带宽', '近乎为 0'],
      ['适用端', 'Desktop · Mobile'],
      ['公网 IP', '对等节点可见']
    ]
  },
  {
    tone: 'relay' as const,
    pill: 'p2p_relayed · 穿透兜底',
    title: 'EasyTier 私有中继',
    proto: 'easytier-core 私有中继节点',
    desc: '面对对称型 NAT 或校园网防火墙，流量经由你自托管的 easytier-core 安全中转，同时在后台持续探测并自动升级回直连。',
    specs: [
      ['典型延迟', '28 – 55 ms'],
      ['房间隔离', '白名单 + 动态密钥'],
      ['升级策略', '后台持续打洞'],
      ['公网 IP', '对端不可见']
    ]
  },
  {
    tone: 'sfu' as const,
    pill: 'sfu · 大房间与全平台',
    title: 'LiveKit SFU 转发',
    proto: 'WebRTC DTLS-SRTP + 内置 TURN',
    desc: '有浏览器成员加入、开启隐私模式或超过 P2P 人数阈值时平滑接管。支持大规模语音房，彻底隐藏所有成员真实公网 IP。',
    specs: [
      ['典型延迟', '20 – 45 ms'],
      ['适用端', 'Web · Desktop · Mobile'],
      ['并发扩展', '支持大房间'],
      ['公网 IP', '完全隐藏']
    ]
  }
]

const portRows = [
  ['80 / 443', 'TCP', 'rushhush-server', '自动 Let\'s Encrypt HTTPS 与 WSS（推荐）'],
  ['7882', 'UDP', 'livekit-server', 'WebRTC UDP Mux 媒体端口（必需）'],
  ['3478 / 5349', 'UDP / TCP', '内置 TURN', '严格防火墙 / 对称 NAT 回退兜底'],
  ['11010', 'TCP + UDP', 'easytier-core', '私有引导、打洞与房间隔离中继（必需）']
]

const platforms = [
  {
    name: 'Desktop 桌面端',
    stack: 'Tauri v2 · Win / macOS / Linux',
    feats: ['SFU + 原生 Opus P2P 双模', '全局 PTT 与游戏内悬浮窗', '可选 EasyTier TUN 联机'],
    cta: '下载桌面版',
    primary: true,
    to: '/download'
  },
  {
    name: 'Mobile 移动端',
    stack: 'Flutter · iOS / Android',
    feats: ['LiveKit + 原生动态库 P2P', '后台保活 / CallKit 通话', '蓝牙与外放音频路由'],
    cta: 'iOS / APK',
    primary: false,
    to: '/download'
  },
  {
    name: 'Web / PWA 客户端',
    stack: 'React · Chrome / Edge / Safari',
    feats: ['免安装打开邀请链接即聊', '同源内嵌于服务端发布', '主力走 LiveKit SFU'],
    cta: '了解详情',
    primary: false,
    to: '/features'
  },
  {
    name: 'Server 发行包',
    stack: 'Go 1.25 · amd64 / arm64',
    feats: ['单包托管 SFU + EasyTier', '自动 HTTPS 与 Web 管理端', '含 doctor 诊断与系统服务'],
    cta: '下载服务端',
    primary: false,
    to: '/deploy'
  }
]
</script>

<template>
  <div class="home">
    <section class="hero ambient-glow ambient-grid">
      <div class="container hero-inner">
        <div class="hero-copy">
          <StatusPill tone="p2p">
            v2.1 架构定稿 · LiveKit SFU + EasyTier P2P 双模 · 无 Docker 解压即用
          </StatusPill>
          <h1 class="hero-title">你的语音，只经过<br />你信任的路线。</h1>
          <p class="hero-sub">
            轻量化、低延迟、零云依赖的全平台自托管语音聊天软件。内置 Server 转发与原生
            Opus-over-EasyTier 直连双引擎，打开链接就能聊。
          </p>
          <div class="hero-ctas">
            <RouterLink to="/download" class="btn btn--primary btn--lg">下载桌面 / 移动端</RouterLink>
            <RouterLink to="/deploy" class="btn btn--lg">部署自托管服务端</RouterLink>
          </div>
          <div class="hero-proof">
            <div><strong class="mono">0</strong><span>云端账号依赖</span></div>
            <div><strong class="mono">12 ms</strong><span>局域网 P2P 参考延迟</span></div>
            <div><strong class="mono">3 合 1</strong><span>Server / SFU / EasyTier 单包</span></div>
            <div><strong class="mono">4 端</strong><span>Win · macOS · Linux · 移动</span></div>
          </div>
        </div>

        <div class="hero-preview">
          <MeshPreview />
        </div>
      </div>
    </section>

    <section class="ribbon">
      <div class="container ribbon-grid">
        <div v-for="(item, idx) in [
          ['无 Docker 发行包', '单目录解压即跑'],
          ['自动 HTTPS / WSS', '内置 certmagic'],
          ['全平台内核复用', 'Tauri · Flutter · Web'],
          ['LGPL-3.0 隔离合规', 'EasyTier 独立进程'],
          ['同源零跨域部署', 'go:embed 内嵌前端']
        ]" :key="item[0]" class="ribbon-item">
          <span class="mono ribbon-num">0{{ idx + 1 }}</span>
          <div>
            <strong>{{ item[0] }}</strong>
            <span>{{ item[1] }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="kicker">01 / DUAL-MODE TRANSPORT</span>
            <h2 class="section-title">双模传输引擎，<br />从不让你操心网络环境</h2>
          </div>
          <p class="section-lead head-lead">
            频道策略支持 <code class="mono">auto / server / p2p</code>。客户端根据成员平台、人数与隐私开关自动选择最优路径，切换过程采用
            Make-Before-Break，尽量避免听感断音。
          </p>
        </div>

        <div class="mode-grid">
          <article v-for="mc in modeCards" :key="mc.title" class="card mode-card">
            <StatusPill :tone="mc.tone">{{ mc.pill }}</StatusPill>
            <h3>{{ mc.title }}</h3>
            <div class="mono mode-proto" :class="`tone-${mc.tone}`">{{ mc.proto }}</div>
            <p class="mode-desc">{{ mc.desc }}</p>
            <div class="divider" />
            <dl class="specs">
              <div v-for="[k, v] in mc.specs" :key="k">
                <dt>{{ k }}</dt>
                <dd class="mono">{{ v }}</dd>
              </div>
            </dl>
          </article>
        </div>

        <div class="sm-box">
          <div class="sm-head">
            <div class="sm-title">
              <strong>auto 模式无缝切换管线</strong>
              <StatusPill tone="sfu" :dot="false">Make-Before-Break · 先建新连再断旧连</StatusPill>
            </div>
            <RouterLink to="/transport" class="mono text-link">查看完整机制与对比 →</RouterLink>
          </div>
          <div class="sm-flow">
            <div class="sm-step">
              <span class="mono">STEP 01</span>
              <strong>加入语音频道</strong>
              <p>读取频道策略与成员列表</p>
            </div>
            <span class="arrow mono">→</span>
            <div class="sm-step is-sfu">
              <span class="mono">STEP 02</span>
              <strong>探测连接条件</strong>
              <p>全原生端且人数 ≤ 阈值</p>
            </div>
            <span class="arrow mono">→</span>
            <div class="sm-step is-relay">
              <span class="mono">STEP 03</span>
              <strong>EasyTier 打洞</strong>
              <p>动态签发频道 MeshTicket</p>
            </div>
            <span class="arrow mono">→</span>
            <div class="sm-step is-p2p">
              <span class="mono">STEP 04</span>
              <strong>直连激活 / 兜底</strong>
              <p>成功直连，失败切中继或 SFU</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--tight-top">
      <div class="container">
        <div class="section-head single">
          <span class="kicker">02 / CAPABILITIES</span>
          <h2 class="section-title">专为低延迟开黑与私密团队打造</h2>
        </div>

        <div class="bento-row-1">
          <article class="card opus-card">
            <div class="opus-top">
              <div>
                <h3>原生 Opus 48kHz 音频管线</h3>
                <p>频道可一键切换人声通话与高保真音乐模式，桌面端支持 RNNoise 降噪、独立成员音量滑块与静音抑制。</p>
              </div>
              <div class="seg mono">
                <button type="button" :class="{ active: audioProfile === 'voice' }" @click="audioProfile = 'voice'">
                  人声 voice
                </button>
                <button type="button" :class="{ active: audioProfile === 'music' }" @click="audioProfile = 'music'">
                  音乐 music
                </button>
              </div>
            </div>

            <div class="spectrum" aria-hidden="true">
              <span
                v-for="(h, i) in barHeights"
                :key="i"
                :class="{ p2p: i >= 6 && i <= 14, dim: i >= 22 }"
                :style="{ height: `${audioProfile === 'music' ? Math.min(62, h + 6) : h}px` }"
              />
            </div>

            <div class="opus-specs">
              <div>
                <span>采样率 / 帧长</span>
                <strong class="mono">48kHz / 20ms</strong>
                <small class="mono">{{ audioProfile === 'voice' ? 'voip · 单声道' : 'audio · 立体声' }}</small>
              </div>
              <div>
                <span>目标码率</span>
                <strong class="mono">{{ audioProfile === 'voice' ? '32–48 kbps' : '96–128 kbps' }}</strong>
                <small class="mono">{{ audioProfile === 'voice' ? 'music 可达 128k' : '高保真音乐档' }}</small>
              </div>
              <div>
                <span>抗丢包 / 降噪</span>
                <strong class="mono">{{ audioProfile === 'voice' ? 'FEC + RED + DTX' : 'FEC 可选 · 关闭降噪' }}</strong>
                <small class="mono">APM / RNNoise</small>
              </div>
            </div>
          </article>

          <article class="card privacy-card">
            <h3>房间级隔离与隐私保护</h3>
            <p>无需修改 EasyTier 源码，服务端通过白名单与按频道签发的临时 MeshTicket 实现房间互不可见，杜绝跨房嗅探。</p>
            <pre class="code-box mono"><code><span class="c-muted"># 服务端启动参数 (自动托管)</span>
<span class="c-sfu">--relay-network-whitelist</span>
  <span class="c-sfu">"rh-&lt;serverId&gt;-* rhg-&lt;serverId&gt;-*"</span>
<span class="c-p2p">--private-mode true  # 动态密钥轮换</span></code></pre>
            <button type="button" class="priv-strip" @click="privacyOnly = !privacyOnly">
              <div>
                <strong class="mono">privacyRelayOnly</strong>
                <span>{{ privacyOnly ? '已开启：强制走 SFU / 中继隐藏 IP' : '已关闭：允许原生端 P2P 直连' }}</span>
              </div>
              <span class="toggle" :class="{ on: privacyOnly }"><i /></span>
            </button>
          </article>
        </div>

        <div class="bento-row-2">
          <article class="card mini-card">
            <StatusPill tone="p2p" :dot="false">Desktop · Mobile</StatusPill>
            <h3>游戏局域网联机 (TUN)</h3>
            <p>一键拉起 EasyTier 虚拟局域网，和朋友异地联机我的世界、泰拉瑞亚或 CS 局域网房。</p>
            <div class="mini-widget mono">
              <span class="c-p2p">10.144.0.0 / 24</span>
              <span class="c-muted">3 台设备已组网</span>
            </div>
          </article>
          <article class="card mini-card">
            <StatusPill tone="sfu" :dot="false">Tauri v2 原生</StatusPill>
            <h3>全局按键说话与悬浮窗</h3>
            <p>系统级热键、托盘常驻与极简游戏内说话提示条，不抢焦点、低内存占用。</p>
            <div class="mini-widget mono">
              <kbd>Caps Lock</kbd>
              <span class="c-sfu">● 按住说话 · 悬浮窗开启</span>
            </div>
          </article>
          <article class="card mini-card">
            <StatusPill tone="neutral" :dot="false">Web / PWA</StatusPill>
            <h3>打开链接就能聊</h3>
            <p>网页端直接内嵌于 rushhush-server，零跨域同源访问，访客点开邀请链接秒进房间。</p>
            <div class="mini-widget mono">
              <span class="c-sfu">voice.kaito.moe/join/kh-8f3k</span>
              <span>进入</span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="section deploy-band">
      <div class="container deploy-grid">
        <div class="deploy-left">
          <span class="kicker kicker--p2p">03 / ZERO-DOCKER SELF-HOST</span>
          <h2 class="section-title">解压，改两行配置，<br />直接启动。</h2>
          <p class="section-lead">
            无需安装 Docker、Nginx、Caddy、coturn、PostgreSQL 或 Redis。Go Supervisor 单包托管全部组件，内置 SQLite 与自动 HTTPS 证书。
          </p>
          <div class="tree-card mono">
            <div class="tree-head">rushhush-server/</div>
            <div class="tree-row"><span class="c-sfu">├── rushhush-server</span><span class="c-muted">Go 主进程 · 内嵌 Web</span></div>
            <div class="tree-row"><span>├── livekit-server</span><span class="c-muted">内置 WebRTC SFU</span></div>
            <div class="tree-row"><span class="c-p2p">├── easytier-core</span><span class="c-muted">私有引导与中继</span></div>
            <div class="tree-row"><span>├── config.example.yaml</span><span class="c-muted">单文件配置模板</span></div>
            <div class="tree-row"><span class="c-muted">├── THIRD_PARTY_NOTICES.md</span><span class="c-muted">开源许可证声明</span></div>
            <div class="tree-row"><span>└── data/</span><span class="c-muted">SQLite · 证书 · 附件</span></div>
          </div>
        </div>

        <div class="deploy-right">
          <div class="terminal">
            <div class="term-bar mono">
              <div class="term-tabs">
                <button type="button" :class="{ active: deployTab === 'unix' }" @click="deployTab = 'unix'">Linux / macOS</button>
                <button type="button" :class="{ active: deployTab === 'win' }" @click="deployTab = 'win'">Windows PowerShell</button>
                <button type="button" :class="{ active: deployTab === 'service' }" @click="deployTab = 'service'">系统服务</button>
              </div>
              <RouterLink to="/deploy" class="c-muted">完整文档 →</RouterLink>
            </div>
            <pre v-if="deployTab === 'unix'" class="term-body mono"><code>$ tar -xzf rushhush-server-linux-amd64.tar.gz &amp;&amp; cd rushhush-server
$ cp config.example.yaml config.yaml   # 填写 public_url 与域名
<span class="c-sfu">$ ./rushhush-server doctor</span>
<span class="c-p2p">  ✓ 公网 IP 探测成功: 203.0.113.18 (NAT 类型: Full Cone)</span>
<span class="c-p2p">  ✓ 端口就绪: 80/443 TCP · 7882 UDP · 11010 TCP+UDP</span>
<span class="c-p2p">  ✓ certmagic TLS 证书就绪: https://voice.kaito.moe</span>
<span class="c-sfu">$ ./rushhush-server</span>
  → Supervisor 已启动 livekit-server &amp; easytier-core · 访问 /admin 初始化</code></pre>
            <pre v-else-if="deployTab === 'win'" class="term-body mono"><code>PS&gt; Expand-Archive rushhush-server-windows-amd64.zip -DestinationPath .\rushhush-server
PS&gt; cd .\rushhush-server
PS&gt; Copy-Item config.example.yaml config.yaml
<span class="c-sfu">PS&gt; .\rushhush-server.exe doctor</span>
<span class="c-p2p">  ✓ 端口检查与环境自检通过</span>
<span class="c-sfu">PS&gt; .\rushhush-server.exe</span></code></pre>
            <pre v-else class="term-body mono"><code><span class="c-sfu">$ ./rushhush-server service install</span>
<span class="c-sfu">$ ./rushhush-server service start</span>
<span class="c-p2p">  ✓ Linux systemd / Windows Service / macOS launchd 已注册</span>
$ ./rushhush-server service status</code></pre>
          </div>

          <div class="port-table">
            <div class="port-head mono">
              <span>端口</span><span>协议</span><span>所属组件</span><span>说明</span>
            </div>
            <div v-for="row in portRows" :key="row[0]" class="port-row">
              <span class="mono c-sfu">{{ row[0] }}</span>
              <span class="mono">{{ row[1] }}</span>
              <span class="mono">{{ row[2] }}</span>
              <span class="c-muted">{{ row[3] }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="kicker">04 / DOWNLOAD</span>
            <h2 class="section-title">全平台一致体验，按需下载</h2>
          </div>
          <RouterLink to="/download" class="mono text-link">查看全部版本与 SHA-256 校验 →</RouterLink>
        </div>
        <div class="platform-grid">
          <article v-for="pf in platforms" :key="pf.name" class="card pf-card" :class="{ featured: pf.primary }">
            <div>
              <h3>{{ pf.name }}</h3>
              <div class="mono pf-stack">{{ pf.stack }}</div>
              <div class="divider" />
              <ul class="pf-list">
                <li v-for="ft in pf.feats" :key="ft">{{ ft }}</li>
              </ul>
            </div>
            <RouterLink :to="pf.to" class="btn" :class="{ 'btn--primary': pf.primary }">{{ pf.cta }}</RouterLink>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--tight-top">
      <div class="container os-split">
        <article class="card">
          <span class="kicker">05 / ROADMAP</span>
          <h3 class="box-title">清晰的演进路线图</h3>
          <div class="rm-list">
            <div v-for="ph in [
              ['Phase 0', '协议定稿', 'REST / WS / MeshTicket 契约与 5 仓库脚手架', '已完成', 'p2p'],
              ['Phase 1', '服务端闭环', 'Supervisor + SFU + EasyTier + Web 语音跑通', '进行中', 'sfu'],
              ['Phase 2', '桌面双模端', 'Tauri v2 原生 Opus P2P、全局 PTT 与托盘', '计划中', 'neutral'],
              ['Phase 3', '移动与进阶', 'Flutter FFI P2P、CallKit、屏幕共享与 SFrame', '规划中', 'neutral']
            ]" :key="ph[0]" class="rm-row">
              <span class="mono rm-code" :class="`tone-${ph[4]}`">{{ ph[0] }}</span>
              <div class="rm-info">
                <strong>{{ ph[1] }}</strong>
                <span>{{ ph[2] }}</span>
              </div>
              <StatusPill :tone="ph[4] as 'p2p' | 'sfu' | 'neutral'" :dot="false">{{ ph[3] }}</StatusPill>
            </div>
          </div>
        </article>

        <article class="card">
          <span class="kicker kicker--p2p">OPEN SOURCE &amp; COMPLIANCE</span>
          <h3 class="box-title">全栈开源，遵守 LGPL-3.0 隔离</h3>
          <div class="repo-list">
            <a v-for="r in repos" :key="r.name" :href="r.url" target="_blank" rel="noopener noreferrer" class="repo-row">
              <div>
                <strong class="mono c-sfu">{{ r.name }}</strong>
                <span>{{ r.desc }}</span>
              </div>
              <span class="mono c-muted">{{ r.tag }}</span>
            </a>
          </div>
          <p class="lic-note">
            LiveKit (Apache-2.0) 与 EasyTier (LGPL-3.0) 均以独立进程或动态库隔离，用户可按声明自由替换兼容二进制。
          </p>
        </article>
      </div>
    </section>

    <section class="section section--tight-top">
      <div class="container">
        <div class="cta-banner ambient-glow">
          <h2>把朋友的语音房，<br />搬回你自己的服务器。</h2>
          <p>没有月租、没有第三方云端录音顾虑。现在下载发行包，五分钟拥有属于你们的 RushHush。</p>
          <div class="hero-ctas">
            <RouterLink to="/download" class="btn btn--primary btn--lg">立即下载服务端</RouterLink>
            <RouterLink to="/deploy" class="btn btn--lg">阅读自托管文档</RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  padding: 68px 0 60px;
}

.hero-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 36px;
}

.hero-copy {
  max-width: 820px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 18px;
}

.hero-title {
  font-family: var(--font-heading);
  font-size: clamp(36px, 5.4vw, 64px);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.03em;
}

.hero-sub {
  max-width: 680px;
  font-size: 16px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.hero-ctas {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 4px;
}

.hero-proof {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 24px;
  margin-top: 4px;
  font-size: 12px;
  color: var(--text-muted);
}

.hero-proof > div {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.hero-proof strong {
  color: var(--text-primary);
  font-size: 13px;
}

.hero-preview {
  width: 100%;
  max-width: 1200px;
}

.ribbon {
  background: var(--bg-rail);
  border-block: 1px solid var(--border-subtle);
  padding: 24px 0;
}

.ribbon-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

.ribbon-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ribbon-num {
  font-size: 11px;
  color: var(--accent-sfu);
  font-weight: 600;
}

.ribbon-item strong {
  display: block;
  font-size: 13px;
}

.ribbon-item span {
  font-size: 11px;
  color: var(--text-muted);
}

.section {
  padding: 84px 0;
}

.section--tight-top {
  padding-top: 24px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  margin-bottom: 32px;
  flex-wrap: wrap;
}

.section-head.single {
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.section-head > div {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.head-lead {
  max-width: 430px;
}

.text-link {
  font-size: 13px;
  color: var(--accent-sfu);
}

.mode-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.mode-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.mode-card h3 {
  font-family: var(--font-heading);
  font-size: 21px;
  font-weight: 700;
}

.mode-proto {
  font-size: 11px;
}

.tone-p2p { color: var(--status-p2p); }
.tone-relay { color: var(--status-relay); }
.tone-sfu { color: var(--accent-sfu); }
.tone-neutral { color: var(--text-muted); }

.mode-desc {
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.divider {
  height: 1px;
  background: var(--border-subtle);
  margin: 4px 0;
}

.specs {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.specs div {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
}

.specs dt {
  color: var(--text-muted);
}

.specs dd {
  margin: 0;
  color: var(--text-primary);
}

.sm-box {
  margin-top: 22px;
  padding: 24px;
  background: var(--bg-rail);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
}

.sm-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.sm-title {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.sm-flow {
  display: grid;
  grid-template-columns: 1fr auto 1fr auto 1fr auto 1fr;
  gap: 10px;
  align-items: center;
}

.sm-step {
  padding: 16px;
  border-radius: 9px;
  background: var(--bg-panel);
  border: 1px solid var(--border-strong);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.sm-step span { font-size: 10px; font-weight: 600; color: var(--text-secondary); }
.sm-step strong { font-size: 14px; font-family: var(--font-heading); }
.sm-step p { font-size: 12px; color: var(--text-muted); }
.sm-step.is-sfu { border-color: var(--accent-sfu); }
.sm-step.is-sfu span { color: var(--accent-sfu); }
.sm-step.is-relay { border-color: var(--status-relay); }
.sm-step.is-relay span { color: var(--status-relay); }
.sm-step.is-p2p { border-color: var(--status-p2p); }
.sm-step.is-p2p span { color: var(--status-p2p); }
.arrow { color: var(--text-muted); }

.bento-row-1 {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 18px;
}

.opus-card,
.privacy-card {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.opus-top {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  flex-wrap: wrap;
}

.opus-top h3,
.privacy-card h3 {
  font-family: var(--font-heading);
  font-size: 21px;
  margin-bottom: 6px;
}

.opus-top p,
.privacy-card p {
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
  max-width: 440px;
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
  padding: 5px 11px;
  font-size: 11px;
  border-radius: 5px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
}

.seg button.active {
  background: var(--accent-sfu-soft);
  border-color: var(--accent-sfu);
  color: var(--accent-sfu);
}

.spectrum {
  height: 82px;
  padding: 12px 16px;
  background: var(--bg-rail);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 5px;
}

.spectrum span {
  flex: 1;
  border-radius: 2px;
  background: var(--accent-sfu);
  transition: height 0.2s ease;
}

.spectrum span.p2p { background: var(--status-p2p); }
.spectrum span.dim { opacity: 0.45; }

.opus-specs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.opus-specs div {
  padding: 12px;
  background: var(--bg-surface);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.opus-specs span { font-size: 11px; color: var(--text-muted); }
.opus-specs strong { font-size: 13px; }
.opus-specs small { font-size: 10px; color: var(--accent-sfu); }

.code-box {
  margin: 0;
  padding: 14px;
  background: var(--bg-canvas);
  border: 1px solid var(--border-subtle);
  border-radius: 8px;
  font-size: 11.5px;
  line-height: 1.6;
  overflow-x: auto;
}

.c-sfu { color: var(--accent-sfu); }
.c-p2p { color: var(--status-p2p); }
.c-muted { color: var(--text-muted); }

.priv-strip {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--text-primary);
  cursor: pointer;
  text-align: left;
  margin-top: auto;
}

.priv-strip strong { display: block; font-size: 12px; }
.priv-strip span { font-size: 11px; color: var(--text-muted); }

.toggle {
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: var(--bg-rail);
  border: 1px solid var(--border-strong);
  padding: 2px;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}
.toggle i {
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: var(--text-secondary);
  transition: transform 0.15s ease;
}
.toggle.on { background: var(--accent-sfu); border-color: var(--accent-sfu); }
.toggle.on i { background: #fff; transform: translateX(16px); }

.bento-row-2 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-top: 18px;
}

.mini-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.mini-card h3 { font-family: var(--font-heading); font-size: 18px; }
.mini-card p { font-size: 13px; line-height: 1.6; color: var(--text-secondary); flex: 1; }

.mini-widget {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 11px 12px;
  border-radius: 8px;
  background: var(--bg-rail);
  border: 1px solid var(--border-subtle);
  font-size: 11px;
}

.mini-widget kbd {
  padding: 3px 8px;
  border-radius: 5px;
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  font-family: var(--font-mono);
  font-size: 11px;
}

.deploy-band {
  background: var(--bg-rail);
  border-block: 1px solid var(--border-subtle);
}

.deploy-grid {
  display: grid;
  grid-template-columns: 0.9fr 1.3fr;
  gap: 40px;
  align-items: start;
}

.deploy-left {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tree-card {
  padding: 18px;
  background: var(--bg-canvas);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 11.5px;
}

.tree-head { font-weight: 600; color: var(--text-primary); }
.tree-row { display: flex; justify-content: space-between; gap: 12px; }

.deploy-right {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.terminal {
  background: var(--bg-canvas);
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  overflow: hidden;
}

.term-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 14px;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-subtle);
  font-size: 11px;
}

.term-tabs {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.term-tabs button {
  padding: 4px 10px;
  border-radius: 5px;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
}

.term-tabs button.active {
  background: var(--accent-sfu-soft);
  color: var(--accent-sfu);
  font-weight: 600;
}

.term-body {
  margin: 0;
  padding: 18px 20px;
  font-size: 12px;
  line-height: 1.65;
  overflow-x: auto;
}

.port-table {
  background: var(--bg-panel);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  overflow: hidden;
}

.port-head,
.port-row {
  display: grid;
  grid-template-columns: 110px 95px 140px 1fr;
  gap: 12px;
  padding: 10px 16px;
  font-size: 12px;
  align-items: center;
}

.port-head {
  background: var(--bg-surface);
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 600;
  border-bottom: 1px solid var(--border-subtle);
}

.port-row + .port-row {
  border-top: 1px solid var(--border-subtle);
}

.platform-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.pf-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
}

.pf-card.featured {
  border-color: var(--accent-sfu);
}

.pf-card h3 { font-family: var(--font-heading); font-size: 18px; }
.pf-stack { font-size: 10.5px; color: var(--text-muted); margin-top: 4px; margin-bottom: 10px; }

.pf-list {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.pf-list li::before {
  content: '●';
  font-size: 8px;
  margin-right: 8px;
  color: var(--status-p2p);
}

.os-split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.box-title {
  font-family: var(--font-heading);
  font-size: 22px;
  margin: 10px 0 18px;
}

.rm-list,
.repo-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.rm-row,
.repo-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  border-radius: 8px;
  background: var(--bg-rail);
  border: 1px solid var(--border-subtle);
}

.repo-row:hover {
  border-color: var(--border-strong);
}

.rm-code { font-size: 11px; font-weight: 600; flex-shrink: 0; }
.rm-info { flex: 1; }
.rm-info strong,
.repo-row strong { display: block; font-size: 13px; }
.rm-info span,
.repo-row div span { font-size: 11px; color: var(--text-muted); }

.lic-note {
  margin-top: 14px;
  font-size: 11px;
  line-height: 1.5;
  color: var(--text-muted);
}

.cta-banner {
  border: 1px solid var(--border-strong);
  border-radius: 16px;
  padding: 60px 32px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.cta-banner h2 {
  font-family: var(--font-heading);
  font-size: clamp(28px, 4vw, 42px);
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.cta-banner p {
  color: var(--text-secondary);
  font-size: 15px;
  max-width: 620px;
}

@media (max-width: 1080px) {
  .ribbon-grid { grid-template-columns: repeat(2, 1fr); }
  .mode-grid,
  .bento-row-1,
  .bento-row-2,
  .deploy-grid,
  .os-split { grid-template-columns: 1fr; }
  .platform-grid { grid-template-columns: repeat(2, 1fr); }
  .sm-flow { grid-template-columns: 1fr; }
  .arrow { transform: rotate(90deg); justify-self: center; }
}

@media (max-width: 640px) {
  .platform-grid,
  .opus-specs { grid-template-columns: 1fr; }
  .port-head,
  .port-row { grid-template-columns: 90px 1fr; }
  .port-head span:nth-child(2),
  .port-head span:nth-child(3),
  .port-row span:nth-child(2),
  .port-row span:nth-child(3) { display: none; }
}
</style>
