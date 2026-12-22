<template>
  <section class="container api-shell">
    <aside class="tree">
      <div class="grp">
        <h4 class="mono">REST API (/api/v1)</h4>
        <a>实例信息与健康</a>
        <a>认证与会话</a>
        <a>频道与权限</a>
        <a class="active">MeshTicket 签发</a>
      </div>
      <div class="grp">
        <h4 class="mono">WebSocket 信令</h4>
        <a>信封与心跳</a>
        <a>快照恢复</a>
        <a>transport.switch</a>
        <a>语音状态事件</a>
      </div>
      <div class="grp">
        <h4 class="mono">附录</h4>
        <a>统一错误码</a>
        <a>ULID 资源前缀</a>
      </div>
    </aside>

    <article class="main">
      <span class="kicker">SPECS / OPENAPI 3.1 &amp; WEBSOCKET</span>
      <h1>MeshTicket 动态组网票据签发</h1>
      <p class="desc">
        [占位说明] 用于原生客户端加入 P2P 语音频道时获取临时 EasyTier 网络名、随机密钥与引导节点信息。详细字段以 rushhush-docs/specs/openapi.yaml 为准。
      </p>

      <div class="endpoint">
        <span class="method mono">POST</span>
        <code class="mono">/api/v1/channels/{channelId}/mesh-ticket</code>
      </div>

      <div class="json-card">
        <div class="mono json-head">200 OK · application/json [示例占位结构]</div>
        <pre class="mono"><code>{
  "channelId": "ch_01JXYZ...",
  "networkName": "rh-&lt;serverId&gt;-ch01",
  "networkSecret": "&lt;ephemeral-secret&gt;",
  "keyVersion": 3,
  "expiresAt": "2026-12-23T01:00:00Z",
  "peers": ["tcp://voice.example.com:11010"],
  "privateMode": true
}</code></pre>
      </div>

      <div class="card">
        <h3>常见错误码 [占位表]</h3>
        <div class="err-row"><code class="mono c-danger">401 AUTH_REQUIRED</code><span>未登录或令牌过期</span></div>
        <div class="err-row"><code class="mono c-danger">403 CHANNEL_FORBIDDEN</code><span>无权加入该语音频道</span></div>
        <div class="err-row"><code class="mono c-danger">409 P2P_LIMIT_EXCEEDED</code><span>超过频道 P2P 人数上限，请改用 SFU</span></div>
      </div>
    </article>

    <aside class="toc">
      <h4 class="mono">本页目录</h4>
      <a>接口说明</a>
      <a>请求参数</a>
      <a class="active">响应结构</a>
      <a>错误码</a>
      <a>客户端示例</a>
    </aside>
  </section>
</template>

<style scoped>
.api-shell { display: grid; grid-template-columns: 220px 1fr 160px; gap: 34px; padding: 36px 24px 72px; align-items: start; }
.tree { border-right: 1px solid var(--border-subtle); padding-right: 18px; display: flex; flex-direction: column; gap: 18px; }
.grp { display: flex; flex-direction: column; gap: 7px; }
.grp h4, .toc h4 { font-size: 11px; color: var(--text-muted); margin-bottom: 2px; }
.grp a, .toc a { font-size: 13px; color: var(--text-secondary); }
.grp a.active, .toc a.active { color: var(--accent-sfu); font-weight: 600; }
.main { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
h1 { font-family: var(--font-heading); font-size: clamp(26px, 3.2vw, 34px); letter-spacing: -0.02em; }
.desc { font-size: 14px; line-height: 1.6; color: var(--text-secondary); }
.endpoint { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--bg-panel); border: 1px solid var(--border-strong); border-radius: 9px; overflow-x: auto; }
.method { padding: 3px 9px; border-radius: 5px; background: var(--status-p2p-soft); color: var(--status-p2p); font-size: 11px; font-weight: 700; }
.json-card { background: var(--bg-rail); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 18px; }
.json-head { font-size: 11px; font-weight: 600; color: var(--status-p2p); margin-bottom: 8px; }
.json-card pre { margin: 0; font-size: 12px; line-height: 1.6; color: var(--accent-sfu); overflow-x: auto; }
h3 { font-family: var(--font-heading); font-size: 15px; margin-bottom: 10px; }
.err-row { display: grid; grid-template-columns: 220px 1fr; gap: 14px; padding: 9px 0; border-bottom: 1px solid var(--border-subtle); font-size: 12.5px; color: var(--text-secondary); }
.err-row:last-child { border-bottom: 0; }
.c-danger { color: var(--status-danger); font-size: 11px; }
.toc { display: flex; flex-direction: column; gap: 9px; position: sticky; top: 96px; }
@media (max-width: 1024px) { .api-shell { grid-template-columns: 1fr; } .tree, .toc { display: none; } }
@media (max-width: 560px) { .err-row { grid-template-columns: 1fr; gap: 4px; } }
</style>
