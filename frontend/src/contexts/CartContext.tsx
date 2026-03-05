import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Product, CartItem } from "@/lib/types";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cartsByUser, setCartsByUser] = useState<Record<string, CartItem[]>>({});

  const userKey = user?.email ?? "__guest__";
  const items = cartsByUser[userKey] ?? [];

  const setItems = useCallback(
    (updater: (prev: CartItem[]) => CartItem[]) => {
      setCartsByUser((prev) => ({
        ...prev,
        [userKey]: updater(prev[userKey] ?? []),
      }));
    },
    [userKey]
  );

  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (product.type === "physical" && product.stock && newQty > product.stock) {
          toast.error(`Apenas ${product.stock} unidades disponíveis em estoque.`);
          return prev;
        }
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: newQty } : i
        );
      }
      if (product.type === "physical" && product.stock && quantity > product.stock) {
        toast.error(`Apenas ${product.stock} unidades disponíveis em estoque.`);
        return prev;
      }
      return [...prev, { product, quantity }];
    });
    toast.success(`"${product.title}" adicionado ao carrinho!`);
  }, [setItems]);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  }, [setItems]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => {
        if (i.product.id === productId) {
          if (i.product.type === "physical" && i.product.stock && quantity > i.product.stock) {
            toast.error(`Apenas ${i.product.stock} unidades disponíveis.`);
            return i;
          }
          return { ...i, quantity };
        }
        return i;
      })
    );
  }, [setItems]);

  const clearCart = useCallback(() => setItems(() => []), [setItems]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
