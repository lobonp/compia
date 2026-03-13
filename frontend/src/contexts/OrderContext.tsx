import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { Order } from "@/lib/types";
import { useAuth } from "@/contexts/AuthContext";
import { fetchMyOrdersApi, fetchAllOrdersApi, updateOrderStatusApi } from "@/lib/api";

interface OrderContextType {
  orders: Order[];
  allOrders: Order[];
  loadMyOrders: () => Promise<void>;
  loadAllOrders: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order["status"]) => Promise<void>;
}

const OrderContext = createContext<OrderContextType | null>(null);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const { isAuthenticated, isAdmin } = useAuth();

  const loadMyOrders = useCallback(async () => {
    const token = localStorage.getItem("compia_token");
    if (!token || !isAuthenticated) return;
    try {
        const data = await fetchMyOrdersApi(token);
        const mapped = data.map((o: any) => ({
            id: String(o.id),
            userEmail: o.user_email, 
            userName: o.user_name,
            items: o.items.map((i: any) => ({
                product: { 
                    id: String(i.product_id), 
                    title: i.product_name, 
                    price: i.price,
                    type: i.product_type,
                    image: i.product_image,
                    author: "",
                    description: "",
                    category: "",
                    tags: [],
                    rating: 0
                },
                quantity: i.quantity
            })),
            totalPrice: o.total_price,
            paymentMethod: o.payment_method,
            deliveryMethod: o.delivery_method,
            status: o.status,
            createdAt: o.created_at
        }));
        setOrders(mapped);
    } catch (error) {
        console.error(error);
    }
  }, [isAuthenticated]);

  const loadAllOrders = useCallback(async () => {
    const token = localStorage.getItem("compia_token");
    if (!token || !isAdmin) return;
    try {
        const data = await fetchAllOrdersApi(token);
        const mapped = data.map((o: any) => ({
            id: String(o.id),
            userEmail: o.user_email,
            userName: o.user_name,
            items: o.items.map((i: any) => ({
                product: { 
                    id: String(i.product_id), 
                    title: i.product_name, 
                    price: i.price,
                    type: i.product_type,
                    image: i.product_image,
                    author: "",
                    description: "",
                    category: "",
                    tags: [],
                    rating: 0
                },
                quantity: i.quantity
            })),
            totalPrice: o.total_price,
            paymentMethod: o.payment_method,
            deliveryMethod: o.delivery_method,
            status: o.status,
            createdAt: o.created_at
        }));
        setAllOrders(mapped);
    } catch (error) {
        console.error(error);
    }
  }, [isAdmin]);

  const updateOrderStatus = async (orderId: string, status: Order["status"]) => {
    const token = localStorage.getItem("compia_token");
    if (!token) return;
    try {
        await updateOrderStatusApi(orderId, status, token);
        await loadAllOrders();
    } catch (error) {
        console.error(error);
    }
  };

  useEffect(() => {
      loadMyOrders();
      if (isAdmin) {
          loadAllOrders();
      }
  }, [loadMyOrders, loadAllOrders, isAdmin]);

  return (
    <OrderContext.Provider value={{ orders, allOrders, loadMyOrders, loadAllOrders, updateOrderStatus }}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrders must be used within OrderProvider");
  return ctx;
}