<script setup lang="ts">
defineProps<{
  kicker: string
  title: string
  subtitle: string
}>()
</script>

<template>
  <section class="page-hero ambient-glow">
    <div class="container hero-inner">
      <span class="kicker">{{ kicker }}</span>
      <h1 class="hero-title">{{ title }}</h1>
      <p class="hero-sub">{{ subtitle }}</p>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.page-hero {
  border-bottom: 1px solid var(--border-subtle);
  padding: 60px 0 46px;
}

.hero-inner {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.hero-title {
  font-family: var(--font-heading);
  font-size: clamp(30px, 4.2vw, 44px);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.025em;
  max-width: 920px;
}

.hero-sub {
  font-size: 15px;
  line-height: 1.65;
  color: var(--text-secondary);
  max-width: 760px;
}
</style>
