<script setup lang="ts">
import { computed, onMounted } from 'vue';
import type { SerializedProduct } from '../data/products';
import {
  addItem,
  cartItems,
  clearCart,
  decrementItem,
  formatPrice,
  getCartTotals,
  includeTax,
  incrementItem,
  initCart,
  openQuoteModal,
  removeItem,
  toggleTax,
  totalQuantity,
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

const quickSuggestions = computed(() => {
  const inCartIds = new Set(cartItems.value.map((i) => i.productId));
  const candidates = props.products.filter((p) => !inCartIds.has(p.id));
  return (candidates.length >= 2 ? candidates : props.products).slice(0, 2);
});

onMounted(() => {
  initCart();
});
</script>

<template>
  <div>
    <!-- Page Header & Back Link -->
    <div class="flex flex-col gap-gutter-md border-b border-light-outline-variant pb-gutter-lg mb-gutter-xl">
      <a
        href="/#catalogo"
        class="inline-flex w-fit items-center gap-gutter-xs font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-150"
      >
        <AppIcon name="arrow_back" size-class="w-4 h-4" />
        <span>Seguir comprando en el catálogo</span>
      </a>

      <div class="flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm">
        <div>
          <span class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
            Resumen de Pedido
          </span>
          <h1 class="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface">
            Tu Carrito de Compras
          </h1>
        </div>
        <div class="flex items-center gap-gutter-md">
          <span class="font-mono text-mono-sm text-light-on-surface-variant uppercase tabular-nums">
            {{ totalQuantity === 1 ? '1 producto seleccionado' : `${totalQuantity} productos seleccionados` }}
          </span>
          <button
            v-if="detailedItems.length > 0"
            type="button"
            class="font-label text-label-sm uppercase tracking-wider text-light-error hover:underline cursor-pointer"
            @click="clearCart"
          >
            Vaciar carrito
          </button>
        </div>
      </div>
    </div>

    <!-- Main Cart Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start pb-section">
      <!-- Left: Cart Items List -->
      <section aria-label="Productos en el carrito" class="lg:col-span-8 flex flex-col gap-gutter-md">
        <div
          v-if="detailedItems.length === 0"
          class="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md"
        >
          <AppIcon name="shopping_bag" size-class="w-10 h-10 text-light-on-surface-variant" />
          <div class="flex flex-col gap-gutter-xs">
            <p class="font-title text-title-lg text-light-on-surface">Tu carrito está vacío</p>
            <p class="font-body text-body-md text-light-on-surface-variant">
              Explora nuestro catálogo de impresión 3D para agregar tus piezas favoritas.
            </p>
          </div>
          <a
            href="/#catalogo"
            class="inline-flex items-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-2.5 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150"
          >
            <span>Ir al catálogo</span>
            <AppIcon name="arrow_forward" size-class="w-4 h-4" />
          </a>
        </div>

        <div
          v-for="{ product, qty } in detailedItems"
          :key="product.id"
          class="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div class="flex items-center gap-gutter-md">
            <img
              :src="product.image.src"
              :alt="product.alt"
              width="80"
              height="80"
              class="w-20 h-20 rounded object-cover bg-light-surface-container-high shrink-0"
            />
            <div class="flex flex-col gap-1">
              <h2 class="font-title text-title-lg text-light-on-surface">
                {{ product.name }}
              </h2>
              <span class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                {{ product.spec }}
              </span>
              <span class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {{ formatPrice(product.price) }} por unidad
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between sm:justify-end gap-gutter-md pt-3 border-t border-light-outline-variant sm:border-t-0 sm:pt-0">
            <div class="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low">
              <button
                type="button"
                :aria-label="`Disminuir cantidad de ${product.name}`"
                class="w-10 h-10 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-high rounded-l-full cursor-pointer"
                @click="decrementItem(product.id)"
              >
                <AppIcon name="remove" size-class="w-4 h-4" />
              </button>
              <span class="px-3 font-mono text-mono-md text-light-on-surface tabular-nums">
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

            <span class="font-mono text-mono-md text-light-on-surface tabular-nums min-w-[90px] text-right">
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

        <!-- Complementary Quick-Add Strip -->
        <div class="mt-gutter-lg pt-gutter-lg border-t border-light-outline-variant">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-gutter-md">
            <h2 class="font-headline text-headline-md text-light-on-surface">
              Completa tu escritorio
            </h2>
            <span class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Sugerencias del taller
            </span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <article
              v-for="suggestion in quickSuggestions"
              :key="suggestion.id"
              class="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md"
            >
              <div class="flex items-center gap-gutter-sm min-w-0">
                <img
                  :src="suggestion.image.src"
                  :alt="suggestion.alt"
                  width="64"
                  height="64"
                  loading="lazy"
                  class="w-16 h-16 rounded object-cover bg-light-surface-container-high shrink-0"
                />
                <div class="min-w-0">
                  <h3 class="font-title text-title-md text-light-on-surface truncate">
                    {{ suggestion.name }}
                  </h3>
                  <span class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {{ formatPrice(suggestion.price) }}
                  </span>
                </div>
              </div>
              <button
                type="button"
                :aria-label="`Agregar ${suggestion.name} al carrito`"
                class="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
                @click="addItem(suggestion.id)"
              >
                <AppIcon name="add_shopping_cart" size-class="w-4 h-4" />
              </button>
            </article>
          </div>
        </div>
      </section>

      <!-- Right: Order Summary -->
      <aside class="lg:col-span-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg lg:sticky lg:top-24">
        <div class="border-b border-light-outline-variant pb-gutter-md">
          <h2 class="font-headline text-headline-md text-light-on-surface">
            Resumen del Pedido
          </h2>
          <p class="font-body text-body-md text-light-on-surface-variant">
            Tiempo estimado de impresión: 24–48 hs
          </p>
        </div>

        <div class="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
          <div class="flex items-center justify-between">
            <span class="font-body text-body-md text-light-on-surface-variant">Subtotal</span>
            <span class="font-mono text-mono-md text-light-on-surface tabular-nums">
              {{ formatPrice(totals.subtotal) }}
            </span>
          </div>

          <div class="flex items-center justify-between">
            <button
              type="button"
              role="switch"
              :aria-checked="includeTax"
              class="inline-flex items-center gap-2 font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              @click="toggleTax"
            >
              <span
                :class="[
                  'inline-flex w-9 h-5 rounded-full p-0.5 transition-colors',
                  includeTax ? 'bg-light-primary justify-end' : 'bg-light-outline-variant justify-start',
                ]"
              >
                <span class="w-4 h-4 rounded-full bg-light-surface-container-lowest"></span>
              </span>
              <span>IVA (16%)</span>
            </button>
            <span class="font-mono text-mono-md text-light-on-surface tabular-nums">
              {{ includeTax ? formatPrice(totals.taxAmount) : '$0' }}
            </span>
          </div>

          <div class="flex items-center justify-between">
            <span class="font-body text-body-md text-light-on-surface-variant">Envío estándar</span>
            <span class="font-mono text-mono-md text-light-on-surface tabular-nums">
              {{ totals.shipping === 0 ? 'Gratis' : formatPrice(totals.shipping) }}
            </span>
          </div>

          <p
            v-if="detailedItems.length > 0 && totals.freeShippingRemaining > 0"
            class="font-label text-label-sm text-light-on-surface-variant bg-light-surface-container-low rounded px-2.5 py-1.5"
          >
            Te faltan <span class="font-mono font-semibold">{{ formatPrice(totals.freeShippingRemaining) }}</span> para envío gratis.
          </p>
        </div>

        <div class="flex items-center justify-between">
          <span class="font-title text-title-lg text-light-on-surface">Total</span>
          <span class="font-mono text-mono-md text-light-on-surface tabular-nums">
            {{ formatPrice(totals.total) }}
          </span>
        </div>

        <button
          type="button"
          :disabled="detailedItems.length === 0"
          class="w-full inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-lg py-3 font-label text-label-lg transition-transform duration-150 ease-out hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          @click="openQuoteModal"
        >
          <AppIcon name="receipt" size-class="w-4 h-4" />
          <span>Generar cotización</span>
          <AppIcon name="arrow_forward" size-class="w-4 h-4" />
        </button>

        <div class="flex items-center gap-gutter-sm text-light-on-surface-variant pt-gutter-xs">
          <AppIcon name="verified" size-class="w-4 h-4" />
          <span class="font-label text-label-sm">
            Garantía de precisión y reposición sin costo
          </span>
        </div>
      </aside>
    </div>
  </div>
</template>
