import { createContext, useContext } from 'react';
import type { WatchEdition } from '../data/watches';

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  image: string;
  pricePaise: number;
  discountPaise: number;
  isDemoPrice: boolean;
  quantity: number;
}

export interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalCount: number;
  subtotalPaise: number;
  discountPaise: number;
  totalPaise: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (watch: WatchEdition) => void;
  updateQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
