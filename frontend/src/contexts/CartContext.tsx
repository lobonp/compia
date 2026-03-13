import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Product, CartItem } from "@/lib/types";
import { useAuth } from "@/contexts/AuthContext";
import { useProducts } from "@/contexts/ProductContext";
import { fetchCartApi, addToCartApi, updateCartItemApi, removeFromCartApi } from "@/lib/api";
import { toast } from "sonner";

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  refreshCart: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { products } = useProducts();
  const [items, setItems] = useState<CartItem[]>([]);

  const loadCart = useCallback(async () => {
    const token = localStorage.getItem("compia_token");
    if (!token || !isAuthenticated) {
      setItems([]);
      return;
    }
    try {
      const data = await fetchCartApi(token);
      
      const loadedItems: CartItem[] = data.items.map((backendItem: any) => {
        const fullProduct = products.find(p => p.id === String(backendItem.product_id));
        if (fullProduct) {
            return { product: fullProduct, quantity: backendItem.quantity };
        }
        return {
            product: {
                id: String(backendItem.product_id),
                title: backendItem.product_name,
                price: backendItem.price,
                author: "Autor Desconhecido",
                description: "",
                image: "https://via.placeholder.com/150",
                type: "physical",
                category: "sem-categoria",
                tags: [],
                rating: 0
            } as Product,
            quantity: backendItem.quantity
        };
      });
      setItems(loadedItems);
    } catch (error) {
      console.error("Erro ao carregar carrinho:", error);
    }
  }, [isAuthenticated, products]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addItem = async (product: Product, quantity = 1) => {
    const token = localStorage.getItem("compia_token");
    if (!token) {
        toast.error("Faça login para adicionar ao carrinho.");
        return;
    }

    const existingItem = items.find(i => i.product.id === product.id);
    const currentQty = existingItem ? existingItem.quantity : 0;
    
    if (product.type === "physical") {
        const maxStock = product.stock ?? 0;
        if (currentQty + quantity > maxStock) {
            toast.error(`Apenas ${maxStock} unidades disponíveis em estoque.`);
            return;
        }
    }

    try {
        await addToCartApi(product.id, quantity, token);
        toast.success(`"${product.title}" adicionado ao carrinho!`);
        loadCart();
    } catch(e: any) {
        toast.error(e.message || "Erro ao adicionar produto.");
    }
  };

  const removeItem = async (productId: string) => {
    const token = localStorage.getItem("compia_token");
    if (!token) return;
    try {
        await removeFromCartApi(productId, token);
        loadCart();
    } catch(e) {
        toast.error("Erro ao remover produto.");
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    const token = localStorage.getItem("compia_token");
    if (!token) return;

    const item = items.find(i => i.product.id === productId);
    if (item && item.product.type === "physical") {
        const maxStock = item.product.stock ?? 0;
        if (quantity > maxStock) {
            toast.error(`Apenas ${maxStock} unidades disponíveis em estoque.`);
            return;
        }
    }

    try {
        if (quantity <= 0) {
            await removeFromCartApi(productId, token);
        } else {
            await updateCartItemApi(productId, quantity, token);
        }
        loadCart();
    } catch(e: any) {
        toast.error(e.message || "Erro ao atualizar quantidade.");
    }
  };

  const clearCart = async () => {
     const token = localStorage.getItem("compia_token");
     if (!token) return;
     try {
        await Promise.all(items.map(i => removeFromCartApi(i.product.id, token)));
        loadCart();
     } catch(e) {
        console.error(e);
     }
  };

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, refreshCart: loadCart, totalItems, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}