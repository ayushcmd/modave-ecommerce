import { products, findVariant } from './catalogue.ts';

export type CartItem = { productId: string; colour: string; size: string; quantity: number };
export type CartSelection = Omit<CartItem, 'quantity'>;
export const cartKey = (item: CartSelection) => JSON.stringify([item.productId, item.colour, item.size]);
export function resolveItem(item: CartSelection) {
  const product = products.find(p => p.id === item.productId);
  if (!product) return undefined;
  const variant = findVariant(product, item.colour, item.size);
  return variant ? { product, variant } : undefined;
}
export function sanitizeCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const result = new Map<string, CartItem>();
  for (const raw of value) {
    if (!raw || typeof raw !== 'object' || typeof raw.productId !== 'string' || typeof raw.colour !== 'string' || typeof raw.size !== 'string' || !Number.isSafeInteger(raw.quantity) || raw.quantity < 1) continue;
    const item: CartItem = { productId: raw.productId, colour: raw.colour, size: raw.size, quantity: raw.quantity };
    const match = resolveItem(item);
    if (!match) continue;
    const key = cartKey(item);
    result.set(key, { ...item, quantity: Math.min(match.variant.stock, (result.get(key)?.quantity ?? 0) + item.quantity) });
  }
  return [...result.values()];
}
export function addToCart(items: CartItem[], selection: CartSelection): CartItem[] | null {
  const match = resolveItem(selection);
  if (!match) return null;
  const key = cartKey(selection);
  const existing = items.find(item => cartKey(item) === key);
  if ((existing?.quantity ?? 0) >= match.variant.stock) return null;
  return existing ? items.map(item => cartKey(item) === key ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { ...selection, quantity: 1 }];
}
export function changeQuantity(items: CartItem[], key: string, quantity: number): CartItem[] | null {
  const item = items.find(entry => cartKey(entry) === key);
  if (!item || !Number.isSafeInteger(quantity) || quantity < 1) return null;
  const match = resolveItem(item);
  if (!match || quantity > match.variant.stock) return null;
  return items.map(entry => cartKey(entry) === key ? { ...entry, quantity } : entry);
}
export function removeFromCart(items: CartItem[], key: string) {
  return items.filter(item => cartKey(item) !== key);
}
export function cartTotals(items: CartItem[]) {
  return items.reduce((totals, item) => {
    const match = resolveItem(item);
    if (!match || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > match.variant.stock) return totals;
    return { count: totals.count + item.quantity, subtotal: totals.subtotal + match.product.price * item.quantity };
  }, { count: 0, subtotal: 0 });
}
