<script setup lang="ts">
import BrandMark from '@/components/BrandMark.vue'

const columns = [
  {
    title: '产品',
    links: [
      { label: '双模传输引擎', to: '/transport' },
      { label: '核心能力', to: '/features' },
      { label: '插件市场', to: '/plugins' },
      { label: '客户端下载', to: '/download' },
      { label: '更新日志', to: '/changelog' }
    ]
  },
  {
    title: '文档与规范',
    links: [
      { label: '文档中心', to: '/docs' },
      { label: '插件开发文档', to: '/docs/plugins' },
      { label: '快速部署指南', to: '/deploy' },
      { label: 'API / WS 协议', to: '/docs/api' },
      { label: '常见问题 FAQ', to: '/faq' }
    ]
  },
  {
    title: '开源与合规',
    links: [
      { label: '开源与路线图', to: '/opensource' },
      { label: 'GitHub 仓库', href: 'https://github.com/RushHush/rushhush-docs' },
      { label: '插件源码仓库', href: 'https://github.com/RushHush/rushhush-plugins' },
      { label: 'LGPL-3.0 声明', to: '/opensource#licenses' },
      { label: '反馈与 Issue', href: 'https://github.com/RushHush/rushhush-docs/issues' }
    ]
  }
]
</script>

<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-top">
        <div class="footer-brand">
          <div class="brand-row">
            <BrandMark :size="28" />
            <span class="name">RushHush</span>
          </div>
          <p class="desc">
            全平台、可自托管、支持 Server 转发与 EasyTier 直连 P2P 双模传输的开源语音聊天软件。
          </p>
        </div>

        <div class="footer-cols">
          <div v-for="col in columns" :key="col.title" class="col">
            <h4>{{ col.title }}</h4>
            <ul>
              <li v-for="link in col.links" :key="link.label">
                <a
                  v-if="link.href"
                  :href="link.href"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ link.label }}
                </a>
                <RouterLink v-else :to="link.to!">{{ link.label }}</RouterLink>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="footer-bottom mono">
        <span>© 2026 RushHush Contributors · 零云依赖开源项目</span>
        <span>Built with LiveKit (Apache-2.0) &amp; EasyTier (LGPL-3.0)</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: var(--bg-rail);
  border-top: 1px solid var(--border-subtle);
  padding: 44px 0 30px;
}

.footer-top {
  display: flex;
  justify-content: space-between;
  gap: 40px;
  flex-wrap: wrap;
}

.footer-brand {
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.name {
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 700;
}

.desc {
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-muted);
}

.footer-cols {
  display: grid;
  grid-template-columns: repeat(3, minmax(120px, 160px));
  gap: 28px;
}

.col h4 {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 10px;
}

.col ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.col a {
  font-size: 12px;
  color: var(--text-muted);
  transition: color 0.15s ease;
}

.col a:hover {
  color: var(--text-primary);
}

.footer-bottom {
  margin-top: 32px;
  padding-top: 18px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 11px;
  color: var(--text-muted);
}

@media (max-width: 640px) {
  .footer-cols {
    grid-template-columns: repeat(2, 1fr);
    width: 100%;
  }
}
</style>
