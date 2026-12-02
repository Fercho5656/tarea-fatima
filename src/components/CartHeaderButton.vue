<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import gsap from 'gsap';
import { initCart, lastAddedAt, openDrawer, totalQuantity } from '../stores/cart';
import AppIcon from './AppIcon.vue';

const badgeRef = ref<HTMLElement | null>(null);

onMounted(() => {
  initCart();
});

watch(lastAddedAt, () => {
  if (!badgeRef.value) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.fromTo(
    badgeRef.value,
    { scale: 1.45 },
    { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.5)' }
  );
});
</script>

<template>
  <button
    type="button"
    aria-label="Abrir carrito de compras"
    class="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-3 sm:px-gutter-md py-2 min-h-[40px] font-label text-label-lg transition-colors duration-150 ease-out hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
    @click="openDrawer"
  >
    <AppIcon name="shopping_bag" size-class="w-4 h-4" />
    <span class="hidden min-[380px]:inline">Carrito</span>
    <span
      v-if="totalQuantity > 0"
      ref="badgeRef"
      aria-live="polite"
      class="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-sm tabular-nums"
    >
      {{ totalQuantity }}
    </span>
  </button>
</template>
