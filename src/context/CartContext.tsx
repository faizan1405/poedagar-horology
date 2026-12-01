import { useEffect, useState, type ReactNode } from 'react';
import type { WatchEdition } from '../data/watches';
import { CartContext, type CartItem } from './cart-context';

const STORAGE_KEY = 'poedagar_cart_inr_v1';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const addItem = (watch: WatchEdition) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === watch.id);
      if (existing) {
        return prev.map((i) =>
          i.id === watch.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: watch.id,
          slug: watch.slug,
          name: watch.name,
          subtitle: watch.subtitle,
          image: watch.gallery[0]?.src ?? watch.image,
          pricePaise: watch.pricePaise,
          discountPaise: watch.discountPaise,
          isDemoPrice: watch.isDemoPrice,
          quantity: 1,
        },
      ];
    });
    setIsOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setItems([]);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalPaise = items.reduce((sum, i) => sum + i.pricePaise * i.quantity, 0);
  const discountPaise = items.reduce((sum, i) => sum + i.discountPaise * i.quantity, 0);
  const totalPaise = Math.max(0, subtotalPaise - discountPaise);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalCount,
        subtotalPaise,
        discountPaise,
        totalPaise,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
