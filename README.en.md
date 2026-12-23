# RushHush Website

[简体中文](./README.md) · **English**

The official website frontend for **RushHush** (Vue 3 + TypeScript + Vite), paired with [`rushhush-website.pen`](./rushhush-website.pen) and deployed automatically to GitHub Pages:

🌐 **Live Site**: [https://rushhush.github.io/](https://rushhush.github.io/)

🔌 **Official Plugin Registry**: `https://rushhush.github.io/plugins/index.json` (Marketplace: [https://rushhush.github.io/plugins](https://rushhush.github.io/plugins))

## Routes

| Path | Page | Description |
| :--- | :--- | :--- |
| `/` | Home | Dual-transport topology preview, mode comparison, Bento features, self-host demo, downloads & roadmap |
| `/transport` | Transport Engine | Interactive `auto` / `server` / `p2p` switcher, protocol matrix, Make-Before-Break flow & NAT diagram |
| `/features` | Features & Audio | Audio pipeline, privacy isolation, EasyTier TUN Game LAN, global PTT & overlay, embedded Web UI |
| `/deploy` | Deploy Guide | Docker-free quickstart, minimal `config.yaml`, `doctor` diagnostics, OS service & port matrix |
| `/docs` | Docs Hub | Search entrypoint, quickstart cards & categorized documentation index |
| `/docs/api` | API & Specs | Three-column docs layout, `MeshTicket` examples & error code table |
| `/docs/plugins` | Plugin Dev Docs | V1 / V2 plugin architecture, `manifest.json`, Wasm ABI, `RushHushPluginBridge` JS SDK, Sidecar IPC, `roomPlugins`, `.rhplugin` packaging/signing & error codes |
| `/download` | Downloads | Platform detection, filterable release matrix & LGPL-3.0 component replacement guide |
| `/plugins` | Plugin Marketplace | Official plugin registry URL, live `index.json` packages & source catalog |
| `/opensource` | Open Source | Ecosystem repo index, third-party license table & Phase 0–4 roadmap |
| `/changelog` | Changelog | Filterable release timeline across clients (placeholder data) |
| `/faq` | FAQ | Categorized collapsible troubleshooting list |
| `*` | 404 Not Found | Fallback route |

## Directory Structure

```text
rushhush-website.pen        # Pencil visual design source
src/
├── main.ts / App.vue       # App entrypoint & layout shell
├── router.ts               # Vue Router configuration
├── styles.css              # Global design tokens & styles
├── data/site.ts            # Site copy & structured data
├── components/
│   ├── BrandMark.vue       # Brand logo mark
│   ├── MeshPreview.vue     # Dual-mode topology preview
│   ├── PageHero.vue        # Secondary page hero header
│   ├── SiteFooter.vue      # Site footer
│   ├── SiteNavbar.vue      # Top navigation bar
│   └── StatusPill.vue      # Status badge component
└── views/                  # 12 route view components
```

## Development & Build

```bash
# Install dependencies
pnpm install

# Start local dev server
pnpm dev

# Run type-check
pnpm typecheck

# Build production bundle
pnpm build

# Preview production build locally
pnpm preview
```

## GitHub Actions, Pages & Releases

- `.github/workflows/ci.yml` — Runs `scripts/registry/verify_registry.py`, `pnpm typecheck`, and `pnpm build`.
- `.github/workflows/pages.yml` — Validates the registry and deploys to [https://rushhush.github.io/](https://rushhush.github.io/) (root path) on pushes to main.
- `.github/workflows/release.yml` — Packages the static site archive and publishes GitHub Releases on `v*` tags.

> Note: Certain illustrative metrics (binary sizes, SHA-256 digests, latency values, and sample changelog entries) are placeholders; see [`rushhush-docs`](https://github.com/RushHush/rushhush-docs) and each repository's GitHub Releases for authoritative data.

## Ecosystem

[`rushhush-docs`](https://github.com/RushHush/rushhush-docs) · [`rushhush-server`](https://github.com/RushHush/rushhush-server) · [`rushhush-web`](https://github.com/RushHush/rushhush-web) · [`rushhush-desktop`](https://github.com/RushHush/rushhush-desktop) · [`rushhush-plugins`](https://github.com/RushHush/rushhush-plugins) · [`rushhush-mobile`](https://github.com/RushHush/rushhush-mobile) · [`rushhush.github.io`](https://github.com/RushHush/rushhush.github.io)
