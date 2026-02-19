import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Cart } from '../types/cart';

interface CartStore {
  cart: Cart | null;
  setCart: (cart: Cart | null) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      cart: null,
      setCart: (cart) => set({ cart }),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
