<script setup lang="ts">
withDefaults(defineProps<{ size?: number }>(), {
  size: 32
})
</script>

<template>
  <span
    class="brand-mark"
    :style="{ width: `${size}px`, height: `${size}px`, borderRadius: `${Math.round(size * 0.28)}px` }"
    aria-hidden="true"
  >
    <span class="bar" :style="{ height: `${Math.round(size * 0.31)}px` }" />
    <span class="bar" :style="{ height: `${Math.round(size * 0.56)}px` }" />
    <span class="bar" :style="{ height: `${Math.round(size * 0.4)}px` }" />
  </span>
</template>

<style scoped>
.brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2.5px;
  background: var(--accent-sfu-soft);
  border: 1.5px solid var(--accent-sfu);
  flex-shrink: 0;
}

.bar {
  width: 3px;
  border-radius: 2px;
  background: var(--accent-sfu);
}
</style>
