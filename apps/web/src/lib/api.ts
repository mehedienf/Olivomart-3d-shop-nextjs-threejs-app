import type {
  CartSummaryDto,
  OrderDto,
  PaymentMethod,
  ProductDto,
  ShelfSceneDto,
} from '@3dshop/shared';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ??
  'http://localhost:4000/api/v1';

const GUEST_KEY = 'olivomart_guest_session_id';

export function getOrCreateGuestSessionId(): string {
  if (typeof window === 'undefined') return 'ssr-guest';
  let id = window.localStorage.getItem(GUEST_KEY);
  if (!id) {
    id = `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(GUEST_KEY, id);
  }
  return id;
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/json');
  headers.set('x-guest-session-id', getOrCreateGuestSessionId());

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  });

  if (!res.ok) {
    let message = `API request failed (${res.status})`;
    try {
      const body = (await res.json()) as {
        error?: { message?: string | string[] };
        message?: string | string[];
      };
      const raw = body.error?.message ?? body.message;
      if (Array.isArray(raw)) message = raw.join(', ');
      else if (typeof raw === 'string') message = raw;
    } catch {
      // ignore non-JSON error bodies
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export interface PlaceOrderInput {
  recipientName: string;
  phone: string;
  address: string;
  instructions?: string;
  paymentMethod: PaymentMethod;
  idempotencyKey: string;
}

export const shopApi = {
  createOrder: (input: PlaceOrderInput) =>
    apiRequest<OrderDto>('/orders', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  getMyOrders: () => apiRequest<OrderDto[]>('/orders/my'),
  getScene: () => apiRequest<ShelfSceneDto[]>('/scene'),
  getProducts: () => apiRequest<ProductDto[]>('/products'),
  getCart: () => apiRequest<CartSummaryDto>('/cart'),
  addCartItem: (productId: string, quantity: number) =>
    apiRequest<CartSummaryDto>('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    }),
  updateCartItem: (productId: string, quantity: number) =>
    apiRequest<CartSummaryDto>(`/cart/items/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    }),
  removeCartItem: (productId: string) =>
    apiRequest<CartSummaryDto>(`/cart/items/${productId}`, {
      method: 'DELETE',
    }),
};
