<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import type { SerializedProduct } from '../data/products';
import {
  cartItems,
  closeQuoteModal,
  formatPrice,
  getCartTotals,
  includeTax,
  isQuoteModalOpen,
} from '../stores/cart';
import AppIcon from './AppIcon.vue';

const props = defineProps<{
  products: SerializedProduct[];
}>();

const customerName = ref('');
const customerEmail = ref('');
const copied = ref(false);

const quoteFolio = computed(() => {
  const code = String(Math.floor(1000 + (Date.now() % 9000)));
  return `COT-FA-2026-${code}`;
});

const todayFormatted = computed(() =>
  new Date().toLocaleDateString('es-AR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
);

const detailedItems = computed(() =>
  cartItems.value
    .map((item) => {
      const product = props.products.find((p) => p.id === item.productId);
      return product ? { product, qty: item.qty } : null;
    })
    .filter((entry): entry is { product: SerializedProduct; qty: number } => entry !== null)
);

const totals = computed(() => getCartTotals(props.products));

function printQuote() {
  window.print();
}

async function copyQuoteSummary() {
  const lines = [
    `COTIZACIÓN FILAMENTO ART — ${quoteFolio.value}`,
    `Fecha: ${todayFormatted.value} (Validez: 15 días)`,
    customerName.value ? `Cliente: ${customerName.value}` : '',
    customerEmail.value ? `Email: ${customerEmail.value}` : '',
    '----------------------------------------',
    ...detailedItems.value.map(
      ({ product, qty }) =>
        `${qty}x ${product.name} (${product.spec}) — ${formatPrice(product.price * qty)}`
    ),
    '----------------------------------------',
    `Subtotal: ${formatPrice(totals.value.subtotal)}`,
    `IVA (16%): ${includeTax.value ? formatPrice(totals.value.taxAmount) : '$0 (No incluido)'}`,
    `Envío: ${totals.value.shipping === 0 ? 'Gratis' : formatPrice(totals.value.shipping)}`,
    `TOTAL: ${formatPrice(totals.value.total)}`,
  ].filter(Boolean);

  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    // Clipboard unavailable
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isQuoteModalOpen.value) {
    closeQuoteModal();
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div
    v-if="isQuoteModalOpen"
    id="quote-modal-root"
    class="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-gutter-md overflow-y-auto"
    role="dialog"
    aria-modal="true"
    aria-labelledby="quote-modal-title"
  >
    <div
      id="quote-modal-backdrop"
      class="fixed inset-0 bg-light-scrim/55"
      aria-hidden="true"
      @click="closeQuoteModal"
    ></div>

    <div
      id="quote-modal-sheet"
      class="relative z-10 w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-2xl overflow-hidden my-auto"
    >
      <!-- Header -->
      <header class="bg-light-primary-container text-light-on-primary-container px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
        <div>
          <span class="font-label text-label-sm uppercase tracking-wider text-volt">
            Presupuesto Oficial · Filamento Art
          </span>
          <h2 id="quote-modal-title" class="font-headline text-headline-md text-light-on-primary">
            Cotización {{ quoteFolio }}
          </h2>
        </div>
        <button
          type="button"
          aria-label="Cerrar cotización"
          class="no-print inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline text-light-on-primary-container hover:bg-light-primary cursor-pointer"
          @click="closeQuoteModal"
        >
          <AppIcon name="close" size-class="w-5 h-5" />
        </button>
      </header>

      <!-- Body -->
      <div class="p-4 sm:p-gutter-lg flex flex-col gap-gutter-md sm:gap-gutter-lg flex-1 overflow-y-auto">
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
          <div class="flex flex-col">
            <span class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Fecha de emisión
            </span>
            <span class="font-body text-body-md text-light-on-surface">{{ todayFormatted }}</span>
          </div>
          <div class="flex flex-col sm:text-right">
            <span class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Validez &amp; Producción
            </span>
            <span class="font-body text-body-md text-light-on-surface">15 días · Entrega 24–48 hs</span>
          </div>
        </div>

        <!-- Optional Customer Info -->
        <div class="no-print grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label class="flex flex-col gap-1">
            <span class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Nombre o Estudio (opcional)
            </span>
            <input
              v-model="customerName"
              type="text"
              placeholder="Ej. Estudio Arq. Morales"
              class="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:outline-2 focus:outline-light-primary"
            />
          </label>
          <label class="flex flex-col gap-1">
            <span class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Correo electrónico (opcional)
            </span>
            <input
              v-model="customerEmail"
              type="email"
              placeholder="cliente@ejemplo.com"
              class="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:outline-2 focus:outline-light-primary"
            />
          </label>
        </div>

        <!-- Mobile Items List -->
        <div class="sm:hidden print:hidden flex flex-col gap-2">
          <div
            v-for="{ product, qty } in detailedItems"
            :key="product.id"
            class="rounded border border-light-outline-variant bg-light-surface-container-low p-3 flex items-start justify-between gap-2"
          >
            <div class="min-w-0">
              <div class="font-title text-title-md text-light-on-surface">{{ product.name }}</div>
              <div class="font-label text-label-sm text-light-on-surface-variant">{{ product.spec }}</div>
              <div class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums mt-1">
                {{ qty }} × {{ formatPrice(product.price) }}
              </div>
            </div>
            <div class="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
              {{ formatPrice(product.price * qty) }}
            </div>
          </div>
        </div>

        <!-- Desktop & Print Items Table -->
        <div class="hidden sm:block print:block overflow-x-auto border border-light-outline-variant rounded">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-light-surface-container-low border-b border-light-outline-variant">
                <th class="py-2.5 px-3 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Producto
                </th>
                <th class="py-2.5 px-3 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-center">
                  Cant.
                </th>
                <th class="py-2.5 px-3 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right">
                  Unitario
                </th>
                <th class="py-2.5 px-3 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant text-right">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="{ product, qty } in detailedItems"
                :key="product.id"
                class="border-b border-light-outline-variant last:border-b-0"
              >
                <td class="py-3 px-3">
                  <div class="font-title text-title-md text-light-on-surface">{{ product.name }}</div>
                  <div class="font-label text-label-sm text-light-on-surface-variant">{{ product.spec }}</div>
                </td>
                <td class="py-3 px-3 font-mono text-mono-sm text-center tabular-nums">
                  {{ qty }}
                </td>
                <td class="py-3 px-3 font-mono text-mono-sm text-right tabular-nums">
                  {{ formatPrice(product.price) }}
                </td>
                <td class="py-3 px-3 font-mono text-mono-md text-right tabular-nums">
                  {{ formatPrice(product.price * qty) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Totals -->
        <div class="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-2">
          <div class="flex items-center justify-between text-body-md">
            <span class="text-light-on-surface-variant">Subtotal</span>
            <span class="font-mono text-mono-sm tabular-nums">{{ formatPrice(totals.subtotal) }}</span>
          </div>
          <div class="flex items-center justify-between text-body-md">
            <span class="text-light-on-surface-variant">
              {{ includeTax ? 'Impuestos (IVA 16%)' : 'Impuestos (No incluidos)' }}
            </span>
            <span class="font-mono text-mono-sm tabular-nums">
              {{ includeTax ? formatPrice(totals.taxAmount) : '$0' }}
            </span>
          </div>
          <div class="flex items-center justify-between text-body-md">
            <span class="text-light-on-surface-variant">Envío estándar</span>
            <span class="font-mono text-mono-sm tabular-nums">
              {{ totals.shipping === 0 ? 'Gratis' : formatPrice(totals.shipping) }}
            </span>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-light-outline-variant">
            <span class="font-title text-title-lg text-light-on-surface">Total Cotizado</span>
            <span class="font-mono text-mono-md text-light-on-surface tabular-nums">
              {{ formatPrice(totals.total) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Footer Actions -->
      <footer class="no-print px-4 sm:px-gutter-lg py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end gap-2 sm:gap-gutter-sm">
        <button
          type="button"
          class="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
          @click="copyQuoteSummary"
        >
          <AppIcon :name="copied ? 'check' : 'copy'" size-class="w-4 h-4" />
          <span>{{ copied ? 'Copiado' : 'Copiar resumen' }}</span>
        </button>

        <button
          type="button"
          class="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-gutter-md py-2 font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
          @click="printQuote"
        >
          <AppIcon name="print" size-class="w-4 h-4" />
          <span>Imprimir / PDF</span>
        </button>

        <button
          type="button"
          class="col-span-2 sm:col-span-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-2 font-label text-label-lg hover:brightness-95 cursor-pointer"
          @click="closeQuoteModal"
        >
          <span>Cerrar</span>
        </button>
      </footer>
    </div>
  </div>
</template>
