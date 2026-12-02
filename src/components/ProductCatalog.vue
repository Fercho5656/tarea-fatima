<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';
import gsap from 'gsap';
import type { ProductCategory, SerializedProduct } from '../data/products';
import { addItem, formatPrice, initCart } from '../stores/cart';
import AppIcon from './AppIcon.vue';

const props = defineProps<{
  products: SerializedProduct[];
}>();

const activeFilter = ref<ProductCategory>('todos');
const recentlyAddedId = ref<string | null>(null);
const gridRef = ref<HTMLElement | null>(null);

const categories: { id: ProductCategory; label: string }[] = [
  { id: 'todos', label: `Todos (${props.products.length})` },
  { id: 'hogar', label: 'Hogar' },
  { id: 'iluminacion', label: 'Iluminación' },
  { id: 'escritorio', label: 'Escritorio' },
];

const filteredProducts = computed(() =>
  activeFilter.value === 'todos'
    ? props.products
    : props.products.filter((p) => p.category === activeFilter.value)
);

onMounted(() => {
  initCart();
});

async function selectFilter(category: ProductCategory) {
  if (activeFilter.value === category) return;
  activeFilter.value = category;
  await nextTick();

  if (
    gridRef.value &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    const cards = gridRef.value.querySelectorAll('article');
    gsap.fromTo(
      cards,
      { y: 18, scale: 0.98 },
      { y: 0, scale: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out' }
    );
  }
}

function handleAddToCart(productId: string) {
  addItem(productId);
  recentlyAddedId.value = productId;
  window.setTimeout(() => {
    if (recentlyAddedId.value === productId) {
      recentlyAddedId.value = null;
    }
  }, 1100);
}
</script>

<template>
  <div>
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl border-b border-light-outline-variant pb-gutter-lg">
      <div class="flex flex-col gap-gutter-xs">
        <span class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
          Catálogo 3D
        </span>
        <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
          Nuestros Productos
        </h2>
      </div>

      <div
        class="flex flex-nowrap overflow-x-auto no-scrollbar -mx-gutter-md px-gutter-md sm:mx-0 sm:px-0 sm:flex-wrap items-center gap-gutter-sm"
        role="tablist"
        aria-label="Filtrar por categoría"
      >
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          role="tab"
          :aria-selected="activeFilter === cat.id"
          :class="[
            'shrink-0 min-h-[40px] rounded-full px-4 py-2 font-label text-label-lg transition-colors duration-150 cursor-pointer',
            activeFilter === cat.id
              ? 'bg-light-primary text-light-on-primary'
              : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high',
          ]"
          @click="selectFilter(cat.id)"
        >
          {{ cat.label }}
        </button>
      </div>
    </div>

    <div
      id="catalog-grid"
      ref="gridRef"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
    >
      <article
        v-for="product in filteredProducts"
        :key="product.id"
        class="catalog-card rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md h-full transition-colors duration-150 hover:border-light-outline"
      >
        <div class="flex flex-col gap-gutter-md">
          <div class="rounded bg-light-surface-container-high aspect-[4/3] w-full overflow-hidden">
            <img
              :src="product.image.src"
              :alt="product.alt"
              :width="product.image.width"
              :height="product.image.height"
              loading="lazy"
              decoding="async"
              class="w-full h-full object-cover transition-transform duration-300 ease-out hover:scale-[1.03]"
            />
          </div>

          <header class="flex items-start justify-between gap-gutter-sm">
            <div>
              <h3 class="font-title text-title-lg text-light-on-surface">
                {{ product.name }}
              </h3>
              <p class="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                {{ product.spec }}
              </p>
            </div>
            <span class="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
              {{ formatPrice(product.price) }}
            </span>
          </header>

          <p class="font-body text-body-md text-light-on-surface-variant text-pretty">
            {{ product.description }}
          </p>
        </div>

        <footer class="pt-gutter-sm border-t border-light-outline-variant">
          <button
            type="button"
            :class="[
              'w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm rounded-full px-gutter-md py-2.5 font-label text-label-lg transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer',
              recentlyAddedId === product.id
                ? 'bg-light-secondary-container text-light-on-secondary-container'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container',
            ]"
            @click="handleAddToCart(product.id)"
          >
            <AppIcon
              :name="recentlyAddedId === product.id ? 'check' : 'add_shopping_cart'"
              size-class="w-4 h-4"
            />
            <span>
              {{ recentlyAddedId === product.id ? 'Agregado al carrito' : 'Agregar al carrito' }}
            </span>
          </button>
        </footer>
      </article>
    </div>
  </div>
</template>
