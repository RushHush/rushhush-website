<script setup lang="ts">
import StatusPill from '@/components/StatusPill.vue'
</script>

<template>
  <section class="nf ambient-glow">
    <div class="container inner">
      <StatusPill tone="relay" :dot="false">SIGNAL LOST · ROUTE NOT FOUND</StatusPill>
      <div class="mono code">404</div>
      <h1>这个页面似乎掉线了</h1>
      <p>未找到对应的路径，可能链接已更新或迁移。你可以返回官网首页或前往文档中心搜索。</p>
      <div class="actions">
        <RouterLink to="/" class="btn btn--primary">返回首页</RouterLink>
        <RouterLink to="/docs" class="btn">打开文档中心</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.nf { min-height: calc(100vh - 280px); display: grid; place-items: center; padding: 72px 24px; text-align: center; }
.inner { display: flex; flex-direction: column; align-items: center; gap: 16px; }
.code { font-size: clamp(72px, 12vw, 112px); font-weight: 700; line-height: 1; letter-spacing: -0.04em; }
h1 { font-family: var(--font-heading); font-size: 28px; }
p { font-size: 14px; line-height: 1.6; color: var(--text-secondary); max-width: 520px; }
.actions { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; margin-top: 8px; }
</style>
