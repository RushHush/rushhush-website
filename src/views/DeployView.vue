<template>
  <section class="container docs-layout">
    <aside class="sidebar">
      <div class="grp">
        <h4 class="mono">开始部署</h4>
        <a href="#s1" class="active">发行包内容</a>
        <a href="#s2">config.yaml 模板</a>
        <a href="#s3">doctor 自检与启动</a>
      </div>
      <div class="grp">
        <h4 class="mono">运维与排障</h4>
        <a href="#s4">注册为系统服务</a>
        <a href="#ports">防火墙端口矩阵</a>
        <RouterLink to="/faq">常见问题 FAQ</RouterLink>
      </div>
    </aside>

    <article class="content">
      <span class="kicker kicker--p2p">DOCS / SELF-HOST GUIDE</span>
      <h1>无 Docker 解压即用部署指南</h1>
      <p class="intro">
        单发行包内置 rushhush-server、livekit-server 与 easytier-core，无需安装 Docker、Nginx、Caddy、coturn 或独立数据库。
      </p>

      <section id="s1" class="step">
        <h2>1. 下载并解压发行包</h2>
        <pre class="mono code"><code>$ tar -xzf rushhush-server-linux-amd64.tar.gz &amp;&amp; cd rushhush-server
$ cp config.example.yaml config.yaml</code></pre>
      </section>

      <section id="s2" class="step">
        <h2>2. config.yaml 最小配置 [示例占位]</h2>
        <pre class="mono code c-sfu"><code>public_url: "https://voice.example.com"
tls:
  mode: auto          # certmagic 自动申请 Let's Encrypt
  domain: voice.example.com
transport:
  default_mode: auto  # auto | server | p2p</code></pre>
      </section>

      <section id="s3" class="step">
        <h2>3. 运行 doctor 自检并启动</h2>
        <pre class="mono code c-p2p"><code>$ ./rushhush-server doctor   # 检查公网 IP、端口占用与 TLS
$ ./rushhush-server          # 自动托管 livekit-server 与 easytier-core</code></pre>
      </section>

      <section id="s4" class="step">
        <h2>4. 注册系统服务（可选）</h2>
        <pre class="mono code"><code>$ ./rushhush-server service install &amp;&amp; ./rushhush-server service start</code></pre>
      </section>

      <div class="callout">
        ⚠ 域名代理提示：若使用 Cloudflare 解析，请设置为灰云（DNS Only），否则免费代理会拦截 UDP 媒体流量。[其余排障章节为占位待补充]
      </div>

      <section id="ports" class="placeholder-box">
        <strong class="mono">防火墙端口矩阵与云厂商安全组模板 [占位区]</strong>
        <span class="mono">80/443 TCP · 7881 TCP · 7882 UDP · 3478/5349 TURN · 11010 TCP+UDP · 11011 WS</span>
      </section>
    </article>
  </section>
</template>

<style scoped>
.docs-layout { display: grid; grid-template-columns: 220px 1fr; gap: 40px; padding: 36px 24px 72px; align-items: start; }
.sidebar { position: sticky; top: 96px; display: flex; flex-direction: column; gap: 22px; border-right: 1px solid var(--border-subtle); padding-right: 20px; }
.grp { display: flex; flex-direction: column; gap: 8px; }
.grp h4 { font-size: 11px; color: var(--text-muted); margin-bottom: 2px; }
.grp a { font-size: 13px; color: var(--text-secondary); }
.grp a.active, .grp a:hover { color: var(--accent-sfu); }
.content { display: flex; flex-direction: column; gap: 22px; min-width: 0; }
h1 { font-family: var(--font-heading); font-size: clamp(28px, 3.6vw, 38px); letter-spacing: -0.025em; }
.intro { font-size: 15px; line-height: 1.65; color: var(--text-secondary); max-width: 780px; }
.step { display: flex; flex-direction: column; gap: 10px; }
.step h2 { font-family: var(--font-heading); font-size: 19px; }
.code { margin: 0; padding: 14px 18px; background: var(--bg-panel); border: 1px solid var(--border-subtle); border-radius: 9px; font-size: 12px; line-height: 1.6; overflow-x: auto; }
.c-sfu { color: var(--accent-sfu); }
.c-p2p { color: var(--status-p2p); }
.callout { padding: 14px 18px; border-radius: 9px; background: var(--status-relay-soft); border: 1px solid rgba(245, 158, 11, 0.3); color: var(--status-relay); font-size: 12.5px; line-height: 1.5; }
.placeholder-box strong { font-size: 12px; color: var(--text-primary); }
.placeholder-box span { font-size: 11px; color: var(--text-muted); }
@media (max-width: 860px) { .docs-layout { grid-template-columns: 1fr; } .sidebar { position: static; border-right: 0; border-bottom: 1px solid var(--border-subtle); padding: 0 0 18px; flex-direction: row; flex-wrap: wrap; } }
</style>
