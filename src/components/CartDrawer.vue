<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import type { SerializedProduct } from '../data/products';
import {
  cartItems,
  closeDrawer,
  decrementItem,
  formatPrice,
  getCartTotals,
  includeTax,
  incrementItem,
  initCart,
  isDrawerOpen,
  openQuoteModal,
  removeItem,
  toggleTax,
} from '../stores/cart';
import AppIcon from './AppIcon.vue';

const props = defineProps<{
  products: SerializedProduct[];
}>();

const detailedItems = computed(() =>
  cartItems.value
    .map((item) => {
      const product = props.products.find((p) => p.id === item.productId);
      return product ? { product, qty: item.qty } : null;
    })
    .filter((entry): entry is { product: SerializedProduct; qty: number } => entry !== null)
);

const totals = computed(() => getCartTotals(props.products));

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isDrawerOpen.value) {
    closeDrawer();
  }
}

onMounted(() => {
  initCart();
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div
    v-if="isDrawerOpen"
    class="fixed inset-0 z-50 flex justify-end"
    role="dialog"
    aria-modal="true"
    aria-labelledby="drawer-right-title"
  >
    <div
      class="fixed inset-0 bg-light-scrim/45 transition-opacity"
      aria-hidden="true"
      @click="closeDrawer"
    ></div>

    <div
      class="relative z-10 h-[100dvh] w-full max-w-md bg-light-surface-container-lowest text-light-on-surface border-l border-light-outline-variant flex flex-col shadow-2xl"
    >
      <header class="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-light-outline-variant">
        <h2 id="drawer-right-title" class="font-headline text-headline-md text-light-on-surface">
          Tu Carrito
        </h2>
        <button
          type="button"
          aria-label="Cerrar carrito"
          class="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
          @click="closeDrawer"
        >
          <AppIcon name="close" size-class="w-5 h-5" />
        </button>
      </header>

      <div class="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-md">
        <div
          v-if="detailedItems.length === 0"
          class="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm my-auto"
        >
          <AppIcon name="shopping_bag" size-class="w-10 h-10 text-light-on-surface-variant" />
          <p class="font-title text-title-md text-light-on-surface">Tu carrito está vacío</p>
          <p class="font-body text-body-md text-light-on-surface-variant">
            Agrega piezas del catálogo para comenzar tu pedido.
          </p>
        </div>

        <div
          v-for="{ product, qty } in detailedItems"
          :key="product.id"
          class="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
        >
          <div class="flex items-center gap-gutter-md">
            <img
              :src="product.image.src"
              :alt="product.alt"
              width="56"
              height="56"
              class="w-14 h-14 rounded object-cover bg-light-surface-container-high shrink-0"
            />
            <div class="flex flex-col gap-0.5 min-w-0">
              <h3 class="font-title text-title-md text-light-on-surface truncate">
                {{ product.name }}
              </h3>
              <span class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {{ formatPrice(product.price) }} c/u
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between gap-gutter-md">
            <div class="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest">
              <button
                type="button"
                :aria-label="`Disminuir cantidad de ${product.name}`"
                class="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high rounded-l-full cursor-pointer"
                @click="decrementItem(product.id)"
              >
                <AppIcon name="remove" size-class="w-4 h-4" />
              </button>
              <span class="px-3 font-mono text-mono-sm text-light-on-surface tabular-nums">
                {{ qty }}
              </span>
              <button
                type="button"
                :aria-label="`Aumentar cantidad de ${product.name}`"
                class="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high rounded-r-full cursor-pointer"
                @click="incrementItem(product.id)"
              >
                <AppIcon name="add" size-class="w-4 h-4" />
              </button>
            </div>

            <span class="font-mono text-mono-md text-light-on-surface tabular-nums">
              {{ formatPrice(product.price * qty) }}
            </span>

            <button
              type="button"
              :aria-label="`Eliminar ${product.name}`"
              class="w-10 h-10 inline-flex items-center justify-center rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container cursor-pointer"
              @click="removeItem(product.id)"
            >
              <AppIcon name="delete" size-class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <footer class="p-gutter-lg pb-[max(16px,env(safe-area-inset-bottom))] border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm">
        <div class="flex items-center justify-between text-body-md">
          <span class="text-light-on-surface-variant">Subtotal</span>
          <span class="font-mono text-mono-sm text-light-on-surface tabular-nums">
            {{ formatPrice(totals.subtotal) }}
          </span>
        </div>

        <div class="flex items-center justify-between text-body-md">
          <button
            type="button"
            class="inline-flex items-center gap-2 text-left text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
            @click="toggleTax"
          >
            <span
              :class="[
                'inline-flex w-8 h-4 rounded-full p-0.5 transition-colors',
                includeTax ? 'bg-light-primary justify-end' : 'bg-light-outline-variant justify-start',
              ]"
            >
              <span class="w-3 h-3 rounded-full bg-light-surface-container-lowest"></span>
            </span>
            <span class="text-label-sm uppercase tracking-wider">IVA (16%)</span>
          </button>
          <span class="font-mono text-mono-sm text-light-on-surface tabular-nums">
            {{ includeTax ? formatPrice(totals.taxAmount) : '$0 (Sin IVA)' }}
          </span>
        </div>

        <div class="flex items-center justify-between text-body-md">
          <span class="text-light-on-surface-variant">Envío</span>
          <span class="font-mono text-mono-sm text-light-on-surface tabular-nums">
            {{ totals.shipping === 0 ? 'Gratis' : formatPrice(totals.shipping) }}
          </span>
        </div>

        <div class="flex items-center justify-between pt-2 border-t border-light-outline-variant">
          <span class="font-title text-title-md text-light-on-surface">Total estimado</span>
          <span class="font-mono text-mono-md text-light-on-surface tabular-nums">
            {{ formatPrice(totals.total) }}
          </span>
        </div>

        <div class="flex flex-col gap-2 pt-2">
          <button
            v-if="detailedItems.length > 0"
            type="button"
            class="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-lg py-3 font-label text-label-lg hover:brightness-95 transition cursor-pointer"
            @click="openQuoteModal"
          >
            <AppIcon name="receipt" size-class="w-4 h-4" />
            <span>Generar cotización</span>
          </button>

          <a
            href="/carrito"
            class="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-3 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150"
            @click="closeDrawer"
          >
            <span>Ir a la página del carrito</span>
            <AppIcon name="arrow_forward" size-class="w-4 h-4" />
          </a>
        </div>
      </footer>
    </div>
  </div>
</template>
