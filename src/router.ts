import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import TransportView from '@/views/TransportView.vue'
import FeaturesView from '@/views/FeaturesView.vue'
import DeployView from '@/views/DeployView.vue'
import DocsHubView from '@/views/DocsHubView.vue'
import ApiSpecsView from '@/views/ApiSpecsView.vue'
import PluginDocsView from '@/views/PluginDocsView.vue'
import DownloadView from '@/views/DownloadView.vue'
import PluginsView from '@/views/PluginsView.vue'
import OpenSourceView from '@/views/OpenSourceView.vue'
import ChangelogView from '@/views/ChangelogView.vue'
import FaqView from '@/views/FaqView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'RushHush — 零云依赖、双模自托管语音聊天软件' } },
    { path: '/transport', name: 'transport', component: TransportView, meta: { title: '双模传输引擎 — RushHush' } },
    { path: '/features', name: 'features', component: FeaturesView, meta: { title: '核心能力与音频 — RushHush' } },
    { path: '/deploy', name: 'deploy', component: DeployView, meta: { title: '快速部署指南 — RushHush' } },
    { path: '/docs', name: 'docs', component: DocsHubView, meta: { title: '文档中心 — RushHush' } },
    { path: '/docs/api', name: 'docs-api', component: ApiSpecsView, meta: { title: '协议与 API 规范 — RushHush' } },
    { path: '/docs/plugins', name: 'docs-plugins', component: PluginDocsView, meta: { title: '插件开发文档 — RushHush' } },
    { path: '/download', name: 'download', component: DownloadView, meta: { title: '下载与版本 — RushHush' } },
    { path: '/plugins', name: 'plugins', component: PluginsView, meta: { title: '官方插件市场 — RushHush' } },
    { path: '/opensource', name: 'opensource', component: OpenSourceView, meta: { title: '开源与路线图 — RushHush' } },
    { path: '/changelog', name: 'changelog', component: ChangelogView, meta: { title: '更新日志 — RushHush' } },
    { path: '/faq', name: 'faq', component: FaqView, meta: { title: '常见问题与排障 — RushHush' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: '404 — RushHush' } }
  ]
})

router.afterEach((to) => {
  if (typeof to.meta.title === 'string') {
    document.title = to.meta.title
  }
})

export default router
