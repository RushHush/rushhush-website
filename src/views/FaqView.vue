<script setup lang="ts">
import { computed, ref } from 'vue'

const category = ref('全部')
const keyword = ref('')
const openIdx = ref<number | null>(0)

const categories = ['全部', '快速上手', '网络与 NAT', '隐私与安全', 'LGPL 合规']

const items = [
  { cat: '快速上手', q: '必须安装 Docker 或 Nginx 才能部署 RushHush 吗？', a: '不需要。单发行包已通过 Go Supervisor 托管 rushhush-server、livekit-server 与 easytier-core，内置 certmagic 自动申请 HTTPS 证书与 SQLite 数据库。' },
  { cat: '隐私与安全', q: 'P2P 直连会暴露我的公网 IP 给陌生人吗？', a: '默认仅在你与同频道成员均使用原生端且未开启隐私模式时尝试直连。随时可开启 privacyRelayOnly 强制走 Server SFU 或私有中继以隐藏真实 IP。[占位补充]' },
  { cat: '网络与 NAT', q: '为什么使用了 Cloudflare 后语音频道听不到声音？', a: '[占位说明] 请检查域名解析是否设为灰云（DNS Only），免费代理不转发 WebRTC / EasyTier UDP 流量。' },
  { cat: '快速上手', q: '如何升级服务端而不丢失数据？', a: '[占位说明] 只需保留 config.yaml 与 data/ 目录，替换对应二进制文件并重启即可。' },
  { cat: 'LGPL 合规', q: 'Web 浏览器端支持 EasyTier P2P 直连或 TUN 联机吗？', a: '[占位说明] 受浏览器沙箱限制，Web 客户端主力走 LiveKit SFU；EasyTier P2P 与 TUN 联机仅在 Desktop 与 Mobile 端提供。' }
]

const filtered = computed(() =>
  items.filter((it) => {
    const matchCat = category.value === '全部' || it.cat === category.value
    const kw = keyword.value.trim().toLowerCase()
    return matchCat && (!kw || it.q.toLowerCase().includes(kw) || it.a.toLowerCase().includes(kw))
  })
)
</script>

<template>
  <div>
    <section class="hero ambient-glow">
      <div class="container hero-inner">
        <span class="kicker">SUPPORT &amp; TROUBLESHOOTING</span>
        <h1>常见问题与排障（FAQ）</h1>
        <input
          v-model="keyword"
          type="search"
          class="search"
          placeholder="搜索 NAT、端口、隐私模式、LGPL 或客户端问题..."
          aria-label="搜索 FAQ"
        />
      </div>
    </section>

    <section class="container body">
      <div class="tabs">
        <button v-for="c in categories" :key="c" type="button" :class="{ active: category === c }" @click="category = c; openIdx = 0">
          {{ c }}
        </button>
      </div>

      <div class="list">
        <article v-for="(it, idx) in filtered" :key="it.q" class="item" :class="{ open: openIdx === idx }">
          <button type="button" class="q-row" @click="openIdx = openIdx === idx ? null : idx">
            <span>{{ it.q }}</span>
            <span class="mono">{{ openIdx === idx ? '−' : '+' }}</span>
          </button>
          <p v-if="openIdx === idx" class="ans">{{ it.a }}</p>
        </article>
      </div>

      <div class="stuck">
        <div>
          <h3>还没有找到答案？</h3>
          <p>附上 rushhush-server doctor 输出日志到 GitHub Issues 获取排查帮助。</p>
        </div>
        <a href="https://github.com/RushHush/rushhush-docs/issues" target="_blank" rel="noopener noreferrer" class="btn">
          提交 Issue ↗
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero { border-bottom: 1px solid var(--border-subtle); padding: 56px 0 42px; text-align: center; }
.hero-inner { display: flex; flex-direction: column; align-items: center; gap: 16px; }
h1 { font-family: var(--font-heading); font-size: clamp(30px, 4.2vw, 42px); letter-spacing: -0.025em; }
.search { width: 100%; max-width: 580px; padding: 12px 16px; border-radius: 10px; border: 1px solid var(--border-strong); background: var(--bg-panel); color: var(--text-primary); font-size: 13.5px; outline: none; }
.body { padding: 40px 24px 72px; display: flex; flex-direction: column; align-items: center; gap: 20px; }
.tabs { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.tabs button { padding: 6px 16px; border-radius: 999px; border: 1px solid var(--border-subtle); background: var(--bg-panel); color: var(--text-secondary); font-size: 13px; cursor: pointer; }
.tabs button.active { background: var(--accent-sfu-soft); border-color: var(--accent-sfu); color: var(--accent-sfu); }
.list { width: 100%; max-width: 900px; display: flex; flex-direction: column; gap: 12px; }
.item { background: var(--bg-panel); border: 1px solid var(--border-subtle); border-radius: 10px; overflow: hidden; }
.item.open { border-color: var(--accent-sfu); }
.q-row { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 22px; background: transparent; border: 0; color: var(--text-primary); font-family: var(--font-heading); font-size: 16px; font-weight: 600; text-align: left; cursor: pointer; }
.q-row span:last-child { color: var(--text-muted); font-size: 18px; }
.item.open .q-row span:last-child { color: var(--accent-sfu); }
.ans { padding: 0 22px 18px; font-size: 13.5px; line-height: 1.65; color: var(--text-secondary); }
.stuck { width: 100%; max-width: 900px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding: 20px 24px; background: var(--bg-rail); border: 1px solid var(--border-subtle); border-radius: 12px; margin-top: 8px; }
.stuck h3 { font-family: var(--font-heading); font-size: 16px; }
.stuck p { font-size: 12px; color: var(--text-muted); margin-top: 4px; }
</style>
