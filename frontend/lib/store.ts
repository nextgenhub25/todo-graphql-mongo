// store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
}

interface UserStore {
  user: User | null;
  setUser: (user: User) => void;
  logout: () => void;
}


interface CartItem {
  id: string;
  title: string;
  description: string;
  price:number;
  status: string;
  priority: string;
  image: string;
  userId: string;
  quantity: number;
  category: {
  id: string
  name: string
  slug: string
} | null
}

type CartStore = {
  cart: CartItem[];

  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;

  increaseQty: (id: string) => void;
  decreaseQty: (id: string) => void;

  clearCart: () => void;

  getCartStats: () => {
    total: number;
    active: number;
    completed: number;
  };
};



export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,

      setUser: (user) => set({ user }),

      logout: () => {
        // ✅ Clear token from localStorage on logout
        localStorage.removeItem("token");
        // ✅ Clear the persisted user state
        set({ user: null });
      },
    }),
    {
      name: "auth-storage",
    }
  )
);

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      cart: [],

      addToCart: (item) => {
        const existing = get().cart.find(
          (cartItem) => cartItem.id === item.id
        );

        if (existing) {
          set((state) => ({
            cart: state.cart.map((cartItem) =>
              cartItem.id === item.id
                ? {
                    ...cartItem,
                    quantity: cartItem.quantity + item.quantity,
                    totalPrice:
                      (cartItem.quantity + item.quantity) *
                      cartItem.price,
                  }
                : cartItem
            ),
          }));
        } else {
          set((state) => ({
            cart: [
              ...state.cart,
              {
                ...item,
                totalPrice: item.price * item.quantity,
              },
            ],
          }));
        }
      },

      removeFromCart: (id) => {
        set((state) => ({
          cart: state.cart.filter(
            (cartItem) => cartItem.id !== id
          ),
        }));
      },

      increaseQty: (id) => {
        set((state) => ({
          cart: state.cart.map((cartItem) =>
            cartItem.id === id
              ? {
                  ...cartItem,
                  quantity: cartItem.quantity + 1,
                  totalPrice:
                    (cartItem.quantity + 1) * cartItem.price,
                }
              : cartItem
          ),
        }));
      },

      decreaseQty: (id) => {
        set((state) => ({
          cart: state.cart.map((cartItem) =>
            cartItem.id === id
              ? {
                  ...cartItem,
                  quantity: Math.max(cartItem.quantity - 1, 1),
                  totalPrice:
                    Math.max(cartItem.quantity - 1, 1) *
                    cartItem.price,
                }
              : cartItem
          ),
        }));
      },

      clearCart: () => set({ cart: [] }),

      getCartStats: () => {
        const { cart } = get();

        return {
          total: cart.length,
          completed: cart.filter(
            (item) => item.status === "completed"
          ).length,
          active:
            cart.length -
            cart.filter((item) => item.status === "completed")
              .length,
        };
      },
    }),
    {
      name: "cart-storage",
    }
  )
);