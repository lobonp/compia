export type ProductType = "physical" | "ebook" | "kit";

export interface Product {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  oldPrice?: number;
  image: string;
  type: ProductType;
  category: string;
  tags: string[];
  stock?: number;
  rating: number;
  pages?: number;
  isbn?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export interface Order {
  id: string;
  userEmail: string;
  userName: string;
  items: CartItem[];
  totalPrice: number;
  paymentMethod: "card" | "pix";
  deliveryMethod: "shipping" | "pickup";
  status: "pending" | "confirmed" | "shipped" | "delivered";
  createdAt: string;
}

export interface ShippingProduct {
  id?: string;
  width: number;
  height: number;
  length: number;
  weight: number;
  insurance_value?: number;
  quantity: number;
}

export interface ShippingOption {
  id?: number | string;
  name?: string;
  price?: number | string;
  delivery_time?: number;
  custom_price?: number | string;
  custom_delivery_time?: number;
  company?: { name?: string };
  error?: string;
}
