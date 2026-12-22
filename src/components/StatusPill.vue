<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'p2p' | 'sfu' | 'relay' | 'neutral'
    dot?: boolean
  }>(),
  {
    tone: 'neutral',
    dot: true
  }
)
</script>

<template>
  <span class="pill" :class="`pill--${tone}`">
    <span v-if="dot" class="pill-dot" />
    <slot />
  </span>
</template>

<style scoped>
.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
}

.pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: currentColor;
}

.pill--p2p {
  color: var(--status-p2p);
  background: var(--status-p2p-soft);
  border: 1px solid rgba(34, 197, 94, 0.28);
}

.pill--sfu {
  color: var(--accent-sfu);
  background: var(--accent-sfu-soft);
  border: 1px solid rgba(74, 159, 216, 0.28);
}

.pill--relay {
  color: var(--status-relay);
  background: var(--status-relay-soft);
  border: 1px solid rgba(245, 158, 11, 0.28);
}

.pill--neutral {
  color: var(--text-secondary);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}
</style>
