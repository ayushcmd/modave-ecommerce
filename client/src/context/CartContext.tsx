import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { addToCart, cartTotals, changeQuantity, removeFromCart, sanitizeCart, type CartItem, type CartSelection } from '../data/cart';

const storageKey = 'modave.shopping-bag.v1';
function loadCart(): { items: CartItem[]; storageAvailable: boolean } {
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return { items: [], storageAvailable: true };
    try { return { items: sanitizeCart(JSON.parse(raw)), storageAvailable: true }; }
    catch { return { items: [], storageAvailable: true }; }
  } catch { return { items: [], storageAvailable: false }; }
}
type CartState = {
  items: CartItem[]; count: number; subtotal: number; storageAvailable: boolean;
  addItem: (selection: CartSelection) => boolean;
  setQuantity: (key: string, quantity: number) => boolean;
  removeItem: (key: string) => void;
};
const CartContext = createContext<CartState | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(loadCart);
  const currentItems = useRef(state.items);
  const commit = (items: CartItem[]) => {
    currentItems.current = items;
    let storageAvailable = true;
    try { window.sessionStorage.setItem(storageKey, JSON.stringify(items)); }
    catch { storageAvailable = false; }
    setState({ items, storageAvailable });
  };
  const addItem = (selection: CartSelection) => {
    const next = addToCart(currentItems.current, selection);
    if (!next) return false;
    commit(next); return true;
  };
  const setQuantity = (key: string, quantity: number) => {
    const next = changeQuantity(currentItems.current, key, quantity);
    if (!next) return false;
    commit(next); return true;
  };
  const removeItem = (key: string) => commit(removeFromCart(currentItems.current, key));
  return <CartContext.Provider value={{ ...state, ...cartTotals(state.items), addItem, setQuantity, removeItem }}>{children}</CartContext.Provider>;
}
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('CartProvider missing');
  return value;
}
