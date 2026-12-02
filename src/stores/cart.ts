import { computed, ref } from 'vue';
import type { CartItem, SerializedProduct } from '../data/products';

const STORAGE_KEY = 'filamento_art_cart_v1';
const TAX_STORAGE_KEY = 'filamento_art_tax_v1';
export const SHIPPING_COST = 3500;
export const FREE_SHIPPING_THRESHOLD = 60000;
export const TAX_RATE = 0.16;

const DEFAULT_CART: CartItem[] = [
  { productId: 'lampara-bruma', qty: 1 },
  { productId: 'maceta-aura', qty: 1 },
];

export const cartItems = ref<CartItem[]>([...DEFAULT_CART]);
export const includeTax = ref<boolean>(true);
export const isDrawerOpen = ref<boolean>(false);
export const isQuoteModalOpen = ref<boolean>(false);
export const lastAddedAt = ref<number>(0);

let initialized = false;

function persistCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors in private browsing
  }
}

function persistTax(value: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TAX_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

export function initCart(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        cartItems.value = parsed.filter(
          (item): item is CartItem =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.productId === 'string' &&
            typeof item.qty === 'number' &&
            item.qty > 0
        );
      }
    }

    const rawTax = window.localStorage.getItem(TAX_STORAGE_KEY);
    if (rawTax !== null) {
      includeTax.value = JSON.parse(rawTax) === true;
    }
  } catch {
    cartItems.value = [...DEFAULT_CART];
  }

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue);
        if (Array.isArray(parsed)) {
          cartItems.value = parsed;
        }
      } catch {
        // Ignore malformed storage payload
      }
    }
    if (event.key === TAX_STORAGE_KEY && event.newValue !== null) {
      try {
        includeTax.value = JSON.parse(event.newValue) === true;
      } catch {
        // Ignore
      }
    }
  });
}

export const totalQuantity = computed(() =>
  cartItems.value.reduce((acc, item) => acc + item.qty, 0)
);

export function addItem(productId: string): void {
  const existing = cartItems.value.find((item) => item.productId === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cartItems.value.push({ productId, qty: 1 });
  }
  persistCart(cartItems.value);
  lastAddedAt.value = Date.now();
}

export function incrementItem(productId: string): void {
  const existing = cartItems.value.find((item) => item.productId === productId);
  if (existing) {
    existing.qty += 1;
    persistCart(cartItems.value);
  }
}

export function decrementItem(productId: string): void {
  const existing = cartItems.value.find((item) => item.productId === productId);
  if (!existing) return;
  existing.qty -= 1;
  if (existing.qty <= 0) {
    cartItems.value = cartItems.value.filter((item) => item.productId !== productId);
  }
  persistCart(cartItems.value);
}

export function removeItem(productId: string): void {
  cartItems.value = cartItems.value.filter((item) => item.productId !== productId);
  persistCart(cartItems.value);
}

export function clearCart(): void {
  cartItems.value = [];
  persistCart(cartItems.value);
}

export function toggleTax(): void {
  includeTax.value = !includeTax.value;
  persistTax(includeTax.value);
}

export function openDrawer(): void {
  isDrawerOpen.value = true;
}

export function closeDrawer(): void {
  isDrawerOpen.value = false;
}

export function openQuoteModal(): void {
  isDrawerOpen.value = false;
  isQuoteModalOpen.value = true;
}

export function closeQuoteModal(): void {
  isQuoteModalOpen.value = false;
}

export interface CartTotals {
  subtotal: number;
  taxAmount: number;
  shipping: number;
  total: number;
  freeShippingRemaining: number;
}

export function getCartTotals(products: SerializedProduct[]): CartTotals {
  const subtotal = cartItems.value.reduce((acc, item) => {
    const product = products.find((p) => p.id === item.productId);
    return acc + (product ? product.price * item.qty : 0);
  }, 0);

  const taxAmount = includeTax.value ? Math.round(subtotal * TAX_RATE) : 0;
  const shipping =
    cartItems.value.length === 0
      ? 0
      : subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : SHIPPING_COST;
  const total = subtotal + taxAmount + shipping;
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    subtotal,
    taxAmount,
    shipping,
    total,
    freeShippingRemaining,
  };
}

export function formatPrice(amount: number): string {
  return '$' + amount.toLocaleString('es-AR');
}
