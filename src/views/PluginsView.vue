<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import PageHero from '@/components/PageHero.vue'
import StatusPill from '@/components/StatusPill.vue'
import { OFFICIAL_PLUGIN_REGISTRY_URL, officialPluginCatalog } from '@/data/site'

interface RegistryPluginEntry {
  id: string
  name: string
  version: string
  apiVersion: number
  kind: 'wasm' | 'web-extension' | 'sidecar'
  platforms: string[]
  targets?: string[]
  summary?: string
  description?: string
  downloadUrl: string
  sha256: string
  size: number
  keyId: string
  publishedAt?: string
  yanked?: boolean
}

interface RegistryIndex {
  schemaVersion: number
  registryName: string
  updatedAt: string
  homepage?: string
  signingKeys?: Array<{ keyId: string; status: 'active' | 'revoked'; name?: string }>
  plugins: RegistryPluginEntry[]
}

const baseUrl = import.meta.env.BASE_URL
const indexUrl = `${baseUrl}plugins/index.json`
const officialKeysUrl = `${baseUrl}plugins/keys/official.json`
const registrySchemaUrl = `${baseUrl}plugins/schemas/plugin-registry-index.schema.json`

const filter = ref<'all' | 'sidecar' | 'wasm' | 'web-extension'>('all')
const copied = ref(false)
const loading = ref(true)
const loadError = ref<string | null>(null)
const registry = ref<RegistryIndex | null>(null)

const filteredCatalog = computed(() =>
  filter.value === 'all'
    ? officialPluginCatalog
    : officialPluginCatalog.filter((p) => p.kind === filter.value)
)

const filteredPublished = computed(() => {
  const list = registry.value?.plugins ?? []
  return filter.value === 'all' ? list : list.filter((p) => p.kind === filter.value)
})

const OFFICIAL_RELEASE_PREFIX = 'https://github.com/RushHush/rushhush-plugins/releases/download/'

function isExternalRelease(raw: string): boolean {
  return raw.startsWith(OFFICIAL_RELEASE_PREFIX)
}

function resolveDownloadUrl(raw: string): string | undefined {
  if (isExternalRelease(raw)) return raw
  if (/^packages\/(?!.*\.\.)[A-Za-z0-9._/-]+\.rhplugin$/.test(raw)) {
    return `${baseUrl}plugins/${raw}`
  }
  return undefined
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

async function copyRegistryUrl() {
  try {
    await navigator.clipboard.writeText(OFFICIAL_PLUGIN_REGISTRY_URL)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}

onMounted(async () => {
  try {
    const resp = await fetch(indexUrl, { cache: 'no-cache' })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    registry.value = (await resp.json()) as RegistryIndex
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : String(err)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <PageHero
      kicker="OFFICIAL PLUGIN REGISTRY & MARKETPLACE"
      title="官方插件市场与签名索引"
      subtitle="RushHush 客户端与服务端默认使用本站点托管的官方插件库索引（index.json）。所有官方收录插件源码均存档于 RushHush/rushhush-plugins，经 Ed25519 签名与摘要校验后方可安装。"
    />

    <section class="container body">
      <div class="card reg-card">
        <div class="reg-left">
          <div class="reg-meta">
            <StatusPill tone="p2p">官方默认源 · Ed25519 验签</StatusPill>
            <span v-if="registry" class="mono muted">更新于 {{ registry.updatedAt }}</span>
          </div>
          <h2>插件库索引地址（index.json）</h2>
          <p class="mono reg-url">{{ OFFICIAL_PLUGIN_REGISTRY_URL }}</p>
          <p class="reg-desc">
            自托管服务端无需任何配置即可默认使用该官方源；如需私有源，可在 config.yaml 中设置 plugins.registry_url 与 plugins.trusted_public_keys。
          </p>
        </div>
        <div class="reg-right">
          <button type="button" class="btn btn--primary" @click="copyRegistryUrl">
            {{ copied ? '已复制索引地址' : '复制索引 URL' }}
          </button>
          <div class="reg-links">
            <RouterLink to="/docs/plugins" class="btn btn--sm">
              插件开发文档 →
            </RouterLink>
            <a :href="indexUrl" target="_blank" rel="noopener noreferrer" class="btn btn--sm mono">
              index.json
            </a>
            <a :href="officialKeysUrl" target="_blank" rel="noopener noreferrer" class="btn btn--sm mono">
              official.json
            </a>
            <a href="https://github.com/RushHush/rushhush-plugins" target="_blank" rel="noopener noreferrer" class="btn btn--sm">
              插件源码仓库 ↗
            </a>
          </div>
        </div>
      </div>

      <div class="tabs">
        <button type="button" :class="{ active: filter === 'all' }" @click="filter = 'all'">全部类型</button>
        <button type="button" :class="{ active: filter === 'sidecar' }" @click="filter = 'sidecar'">Sidecar</button>
        <button type="button" :class="{ active: filter === 'wasm' }" @click="filter = 'wasm'">Wasm</button>
        <button type="button" :class="{ active: filter === 'web-extension' }" @click="filter = 'web-extension'">Web Extension</button>
      </div>

      <div class="section-block">
        <div class="section-head">
          <h3>已签名发布包（来自 index.json）</h3>
          <span class="mono muted">{{ loading ? '加载中…' : `${filteredPublished.length} 个发行版本` }}</span>
        </div>

        <div v-if="loading" class="card empty-card">正在读取官方插件索引…</div>
        <div v-else-if="loadError" class="card empty-card">索引加载失败：{{ loadError }}</div>
        <div v-else-if="filteredPublished.length === 0" class="card empty-card">
          <strong>当前尚未发布已签名的 .rhplugin 发行包</strong>
          <p>
            官方 Ed25519 签名密钥已就绪；首个签名 .rhplugin 发布至
            <a href="https://github.com/RushHush/rushhush-plugins/releases" target="_blank" rel="noopener noreferrer" class="inline-link">rushhush-plugins Releases</a>
            并登记到 releases.json 后，本表格会自动同步展示所有已签名的官方插件包、平台目标、体积与 SHA-256 校验值。目前你可以先在下方查看已收录的官方插件源码。
          </p>
        </div>
        <div v-else class="table-wrap">
          <table class="bin-table">
            <thead>
              <tr>
                <th>插件</th>
                <th>版本</th>
                <th>类型 / 平台</th>
                <th>目标架构</th>
                <th>体积</th>
                <th>SHA-256</th>
                <th class="right">下载</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="pkg in filteredPublished"
                :key="`${pkg.id}@${pkg.version}`"
                :class="{ 'row-yanked': pkg.yanked }"
              >
                <td>
                  <div class="pkg-name-row">
                    <span class="strong">{{ pkg.name }}</span>
                    <span v-if="pkg.yanked" class="badge-yanked mono">已撤回</span>
                    <span v-if="isExternalRelease(pkg.downloadUrl)" class="badge-source mono">Release</span>
                  </div>
                  <div class="mono muted">{{ pkg.id }}</div>
                  <div v-if="pkg.summary" class="pkg-summary">{{ pkg.summary }}</div>
                </td>
                <td class="mono c-sfu">
                  <div>v{{ pkg.version }}</div>
                  <div v-if="pkg.publishedAt" class="muted">{{ pkg.publishedAt.slice(0, 10) }}</div>
                </td>
                <td class="mono">{{ pkg.kind }} · {{ pkg.platforms.join(', ') }}</td>
                <td class="mono">
                  <div v-if="pkg.targets && pkg.targets.length" class="target-list">
                    <span v-for="t in pkg.targets" :key="t" class="target-chip">{{ t }}</span>
                  </div>
                  <span v-else class="muted">通用</span>
                </td>
                <td class="mono">{{ formatBytes(pkg.size) }}</td>
                <td class="mono muted" :title="pkg.sha256">
                  <div>{{ pkg.sha256.slice(0, 12) }}…</div>
                  <div class="key-hint" :title="pkg.keyId">{{ pkg.keyId.slice(0, 19) }}…</div>
                </td>
                <td class="right">
                  <a
                    v-if="resolveDownloadUrl(pkg.downloadUrl)"
                    :href="resolveDownloadUrl(pkg.downloadUrl)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn--sm"
                  >
                    {{ isExternalRelease(pkg.downloadUrl) ? 'Release 下载 ↗' : '下载 .rhplugin' }}
                  </a>
                  <span v-else class="muted">无效地址</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="section-block">
        <div class="section-head">
          <h3>官方收录插件目录（源码存档）</h3>
          <span class="mono muted">{{ filteredCatalog.length }} 个插件</span>
        </div>

        <div class="catalog-grid">
          <div v-for="item in filteredCatalog" :key="item.id" class="card plugin-card">
            <div class="plugin-top">
              <div>
                <h4>{{ item.name }}</h4>
                <span class="mono c-sfu">{{ item.id }}</span>
              </div>
              <span class="kind-badge mono">{{ item.kind }}</span>
            </div>
            <p class="plugin-summary">{{ item.summary }}</p>
            <div class="plugin-meta mono">
              <span>平台：{{ item.platforms.join(', ') }}</span>
              <span>能力：{{ item.capabilities.join(', ') }}</span>
            </div>
            <div class="plugin-foot">
              <span class="muted">{{ item.status }}</span>
              <a :href="item.sourceUrl" target="_blank" rel="noopener noreferrer" class="btn btn--sm">
                查看源码 ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="notice">
        <div>
          <strong>安全验签与目录职责说明</strong>
          <p>
            官网仓库（RushHush/rushhush.github.io）负责托管官方索引 index.json、公钥/吊销列表与 JSON Schema；所有官方插件源码与 Release 构建位于 RushHush/rushhush-plugins。未通过 Ed25519 验签或命中吊销列表的插件包默认拒绝安装。
          </p>
        </div>
        <div class="notice-actions">
          <RouterLink to="/docs/plugins" class="mono notice-link">
            阅读插件开发文档 →
          </RouterLink>
          <a :href="registrySchemaUrl" target="_blank" rel="noopener noreferrer" class="mono notice-link">
            查看 Schema →
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.body { padding: 48px 24px 72px; display: flex; flex-direction: column; gap: 28px; }
.reg-card { display: flex; justify-content: space-between; align-items: center; gap: 24px; border-color: var(--accent-sfu); flex-wrap: wrap; }
.reg-left { max-width: 700px; display: flex; flex-direction: column; gap: 10px; }
.reg-meta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.reg-left h2 { font-family: var(--font-heading); font-size: 24px; }
.reg-url { font-size: 13px; color: var(--accent-sfu); background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 7px; padding: 8px 12px; word-break: break-all; }
.reg-desc { font-size: 13px; line-height: 1.6; color: var(--text-secondary); }
.reg-right { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.reg-links { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.muted { color: var(--text-muted); font-size: 11.5px; }
.tabs { display: flex; gap: 8px; flex-wrap: wrap; }
.tabs button { padding: 8px 16px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-panel); color: var(--text-secondary); font-size: 13px; cursor: pointer; }
.tabs button.active { background: var(--accent-sfu-soft); border-color: var(--accent-sfu); color: var(--accent-sfu); font-weight: 600; }
.section-block { display: flex; flex-direction: column; gap: 14px; }
.section-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.section-head h3 { font-family: var(--font-heading); font-size: 19px; }
.empty-card { color: var(--text-secondary); font-size: 13px; line-height: 1.65; display: flex; flex-direction: column; gap: 6px; }
.empty-card strong { color: var(--text-primary); }
.inline-link { color: var(--accent-sfu); text-decoration: underline; }
.table-wrap { overflow-x: auto; background: var(--bg-panel); border: 1px solid var(--border-subtle); border-radius: 12px; }
.bin-table { width: 100%; border-collapse: collapse; font-size: 12.5px; min-width: 900px; }
.bin-table th { text-align: left; padding: 12px 18px; background: var(--bg-surface); color: var(--text-muted); font-family: var(--font-mono); font-size: 11px; border-bottom: 1px solid var(--border-subtle); }
.bin-table td { padding: 13px 18px; border-bottom: 1px solid var(--border-subtle); color: var(--text-secondary); }
.bin-table tr:last-child td { border-bottom: 0; }
.bin-table tr.row-yanked td { opacity: 0.65; }
.pkg-name-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.pkg-summary { font-size: 11.5px; color: var(--text-muted); margin-top: 3px; max-width: 280px; }
.badge-source { font-size: 10px; padding: 1px 6px; border-radius: 5px; background: var(--accent-sfu-soft); color: var(--accent-sfu); border: 1px solid rgba(74, 159, 216, 0.3); }
.badge-yanked { font-size: 10px; padding: 1px 6px; border-radius: 5px; background: var(--status-relay-soft); color: var(--status-relay); border: 1px solid rgba(245, 158, 11, 0.35); }
.target-list { display: flex; flex-wrap: wrap; gap: 4px; max-width: 220px; }
.target-chip { font-size: 10.5px; padding: 2px 6px; border-radius: 4px; background: var(--bg-surface); border: 1px solid var(--border-subtle); color: var(--text-secondary); }
.key-hint { font-size: 10.5px; color: var(--text-muted); opacity: 0.85; }
.strong { font-weight: 600; color: var(--text-primary); }
.c-sfu { color: var(--accent-sfu); font-size: 11.5px; }
.right { text-align: right; }
.catalog-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.plugin-card { display: flex; flex-direction: column; gap: 12px; }
.plugin-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.plugin-top h4 { font-family: var(--font-heading); font-size: 18px; margin-bottom: 2px; }
.kind-badge { font-size: 11px; padding: 3px 8px; border-radius: 6px; background: var(--accent-sfu-soft); color: var(--accent-sfu); border: 1px solid rgba(74, 159, 216, 0.3); }
.plugin-summary { font-size: 13px; line-height: 1.6; color: var(--text-secondary); flex: 1; }
.plugin-meta { display: flex; flex-wrap: wrap; gap: 14px; font-size: 11px; color: var(--text-muted); }
.plugin-foot { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-top: 10px; border-top: 1px solid var(--border-subtle); flex-wrap: wrap; }
.notice { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; padding: 18px 22px; border-radius: 10px; background: var(--status-relay-soft); border: 1px solid rgba(245, 158, 11, 0.3); }
.notice strong { color: var(--status-relay); font-size: 13px; }
.notice p { font-size: 12px; color: var(--text-secondary); margin-top: 4px; max-width: 820px; line-height: 1.6; }
.notice-actions { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.notice-link { color: var(--status-relay); font-size: 12px; }
@media (max-width: 820px) {
  .catalog-grid { grid-template-columns: 1fr; }
  .reg-right { align-items: flex-start; }
  .reg-links { justify-content: flex-start; }
}
</style>
