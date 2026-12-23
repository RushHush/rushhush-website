<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import BrandMark from '@/components/BrandMark.vue'
import { navItems } from '@/data/site'

const route = useRoute()
const mobileOpen = ref(false)

watch(
  () => route.path,
  () => {
    mobileOpen.value = false
  }
)
</script>

<template>
  <header class="navbar">
    <div class="container navbar-inner">
      <RouterLink to="/" class="brand">
        <BrandMark :size="32" />
        <span class="wordmark">RushHush</span>
        <span class="ver mono">v2.1</span>
      </RouterLink>

      <nav class="nav-links" aria-label="主导航">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :class="{ active: route.path === item.to || (item.to === '/docs' && route.path.startsWith('/docs')) }"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="nav-actions">
        <a
          href="https://github.com/RushHush/rushhush-docs"
          target="_blank"
          rel="noopener noreferrer"
          class="gh-btn mono"
        >
          <span class="gh-dot" />
          GitHub ↗
        </a>
        <RouterLink to="/download" class="btn btn--primary btn--sm">下载客户端</RouterLink>
        <button
          type="button"
          class="menu-btn"
          :aria-expanded="mobileOpen"
          aria-label="切换菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </div>

    <div v-if="mobileOpen" class="mobile-drawer">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="mobile-link"
        :class="{ active: route.path === item.to || (item.to === '/docs' && route.path.startsWith('/docs')) }"
      >
        {{ item.label }}
      </RouterLink>
      <a
        href="https://github.com/RushHush/rushhush-docs"
        target="_blank"
        rel="noopener noreferrer"
        class="mobile-link mono"
      >
        GitHub ↗
      </a>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(11, 13, 16, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-subtle);
}

.navbar-inner {
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.wordmark {
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.ver {
  font-size: 10px;
  color: var(--text-muted);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 5px;
  padding: 2px 6px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 22px;
}

.nav-link {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: color 0.15s ease;
  white-space: nowrap;
}

.nav-link:hover,
.nav-link.active {
  color: var(--accent-sfu);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.gh-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 7px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-panel);
  font-size: 12px;
  color: var(--text-primary);
}

.gh-btn:hover {
  background: var(--bg-surface);
}

.gh-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--text-secondary);
}

.menu-btn {
  display: none;
  width: 34px;
  height: 34px;
  border-radius: 7px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
}

.menu-btn span {
  width: 14px;
  height: 1.5px;
  background: var(--text-primary);
  border-radius: 1px;
}

.mobile-drawer {
  display: none;
  padding: 12px 24px 20px;
  border-top: 1px solid var(--border-subtle);
  background: var(--bg-rail);
}

.mobile-link {
  display: block;
  padding: 10px 0;
  font-size: 14px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-subtle);
}

.mobile-link.active {
  color: var(--accent-sfu);
  font-weight: 600;
}

@media (max-width: 1080px) {
  .nav-links,
  .gh-btn {
    display: none;
  }

  .menu-btn {
    display: inline-flex;
  }

  .mobile-drawer {
    display: block;
  }
}
</style>
