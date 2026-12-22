<script setup lang="ts">
import PageHero from '@/components/PageHero.vue'

const blocks = [
  { tag: '01 · AUDIO PIPELINE', title: '原生 Opus 48kHz 音频与降噪', desc: '支持频道级切换人声（voice）与音乐（music）档位，桌面端可选 RNNoise 深度降噪与独立成员音量。', ph: '音频参数对照表占位（采样率 / 帧长 / DTX / FEC / 码率）', tone: 'sfu' },
  { tag: '02 · PRIVACY & ISOLATION', title: '零云依赖、隐私中继与房间隔离', desc: 'MeshTicket 短期密钥按频道动态轮换；用户可开启 privacyRelayOnly 强制隐藏公网 IP；服务端单进程白名单隔离。', ph: 'MeshTicket 签发时序图与加密参数占位模块', tone: 'p2p' },
  { tag: '03 · EASYTIER LAN GAMING', title: '可选游戏虚拟局域网联机（TUN）', desc: '仅在 Desktop、Mobile 与 Server Admin 开放。一键创建私有联机房间，异地直连局域网游戏（Minecraft / 泰拉瑞亚等）。', ph: '虚拟子网 10.144.0.0/24 成员列表与延迟监控卡片占位', tone: 'relay' },
  { tag: '04 · DESKTOP NATIVE UX', title: '全局按键说话（PTT）、托盘与悬浮窗', desc: 'Tauri v2 原生集成系统热键、开机托盘常驻、游戏内极简说话提示条，低内存占用不抢游戏焦点。', ph: '快捷键配置面板与悬浮窗三种位置预览占位图', tone: 'sfu' },
  { tag: '05 · WEB / PWA CLIENT', title: '同源内嵌、打开邀请链接即聊', desc: 'rushhush-web/dist 通过 go:embed 嵌入服务端，访客点击链接无需填写服务器地址即可加入语音。', ph: '邀请链接卡片 + 访客 3 秒加入流程示意图占位', tone: 'p2p' }
]
</script>

<template>
  <div>
    <PageHero
      kicker="CAPABILITIES / AUDIO & PRIVACY"
      title="核心能力、音频管线与游戏联机"
      subtitle="覆盖 48kHz Opus 音频参数、隐私隔离、EasyTier 虚拟局域网联机（TUN）、全局 PTT 与 Web 免安装体验。"
    />

    <section class="container body">
      <article v-for="b in blocks" :key="b.tag" class="card row">
        <div class="left">
          <span class="mono tag" :class="`c-${b.tone}`">{{ b.tag }}</span>
          <h2>{{ b.title }}</h2>
          <p>{{ b.desc }}</p>
        </div>
        <div class="placeholder-box">
          <strong class="mono" :class="`c-${b.tone}`">UI 演示 / 图表占位区</strong>
          <span>{{ b.ph }}</span>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.body { padding: 48px 24px 72px; display: flex; flex-direction: column; gap: 20px; }
.row { display: grid; grid-template-columns: 1.1fr 1fr; gap: 28px; align-items: center; }
.left { display: flex; flex-direction: column; gap: 10px; }
.tag { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; }
h2 { font-family: var(--font-heading); font-size: 24px; }
p { font-size: 14px; line-height: 1.65; color: var(--text-secondary); }
.placeholder-box { min-height: 150px; }
.placeholder-box strong { font-size: 12px; }
.placeholder-box span { font-size: 12px; color: var(--text-muted); }
.c-sfu { color: var(--accent-sfu); }
.c-p2p { color: var(--status-p2p); }
.c-relay { color: var(--status-relay); }
@media (max-width: 860px) { .row { grid-template-columns: 1fr; } }
</style>
