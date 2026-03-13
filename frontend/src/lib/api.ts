import { categories } from "./mock-data";
import { Product, Category } from "./types";

const API_BASE = "http://localhost:8000/products";
const AUTH_BASE = "http://localhost:8000/auth";
const CART_BASE = "http://localhost:8000/cart";
const ORDER_BASE = "http://localhost:8000/orders";

export async function loginUser(email: string, password: string) {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  const response = await fetch(`${AUTH_BASE}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData,
  });

  if (!response.ok) throw new Error("Credenciais inválidas");
  return response.json();
}

export async function registerUser(name: string, email: string, password: string) {
  const response = await fetch(`${AUTH_BASE}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role: "customer" }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Erro ao cadastrar");
  }
  return response.json();
}

export async function createProductApi(product: Omit<Product, "id">, token: string) {
  const backendPayload = {
    name: product.title,
    author: product.author,
    description: product.description,
    price: product.price,
    type: product.type,
    category: product.category,
    stock: product.stock || 0,
    image: product.image,
    pages: product.pages,
    isbn: product.isbn
  };

  const response = await fetch(`${API_BASE}/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(backendPayload),
  });

  if (!response.ok) throw new Error("Erro ao criar produto ou sem permissão.");
  return response.json();
}

export async function updateProductApi(id: string, product: Omit<Product, "id">, token: string) {
  const backendPayload = {
    name: product.title,
    author: product.author,
    description: product.description,
    price: product.price,
    type: product.type,
    category: product.category,
    stock: product.stock || 0,
    image: product.image,
    pages: product.pages,
    isbn: product.isbn
  };

  const response = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(backendPayload),
  });

  if (!response.ok) throw new Error("Erro ao atualizar produto ou sem permissão.");
  return response.json();
}

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE}/`);
  if (!response.ok) throw new Error("Erro ao buscar produtos");
  return response.json();
}

export async function fetchProductById(id: string): Promise<Product | undefined> {
  const products = await fetchProducts();
  return products.find((p: any) => String(p.id) === id);
}

export async function fetchProductsByCategory(slug: string): Promise<Product[]> {
  const response = await fetch(`${API_BASE}/category/${slug}`);
  if (!response.ok) throw new Error("Erro ao buscar produtos da categoria");
  return response.json();
}

export async function fetchCategories(): Promise<Category[]> {
  return categories;
}

export async function searchProducts(query: string): Promise<Product[]> {
  const products = await fetchProducts();
  const q = query.toLowerCase();
  return products.filter(
    (p: any) =>
      p.name.toLowerCase().includes(q) ||
      (p.author && p.author.toLowerCase().includes(q))
  );
}

export async function fetchCartApi(token: string) {
  const response = await fetch(`${CART_BASE}`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (!response.ok) throw new Error("Erro ao buscar carrinho");
  return response.json();
}

export async function addToCartApi(productId: string, quantity: number, token: string) {
  const response = await fetch(`${CART_BASE}/items`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ product_id: Number(productId), quantity })
  });
  if (!response.ok) {
     const err = await response.json();
     throw new Error(err.detail || "Erro ao adicionar ao carrinho");
  }
  return response.json();
}

export async function updateCartItemApi(productId: string, quantity: number, token: string) {
  const response = await fetch(`${CART_BASE}/items/${productId}?quantity=${quantity}`, {
    method: "PUT",
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (!response.ok) {
     const err = await response.json();
     throw new Error(err.detail || "Erro ao atualizar carrinho");
  }
  return response.json();
}

export async function removeFromCartApi(productId: string, token: string) {
  const response = await fetch(`${CART_BASE}/items/${productId}`, {
    method: "DELETE",
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (!response.ok) throw new Error("Erro ao remover do carrinho");
  return response.json();
}

export async function checkoutOrderApi(paymentMethod: string, deliveryMethod: string, token: string) {
  const response = await fetch(`${ORDER_BASE}/checkout`, {
    method: "POST",
    headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
    },
    body: JSON.stringify({ payment_method: paymentMethod, delivery_method: deliveryMethod })
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Erro ao finalizar compra");
  }
  return response.json();
}

export async function fetchMyOrdersApi(token: string) {
  const response = await fetch(`${ORDER_BASE}/my-orders`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (!response.ok) throw new Error("Erro ao buscar pedidos");
  return response.json();
}

export async function fetchAllOrdersApi(token: string) {
  const response = await fetch(`${ORDER_BASE}/all`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (!response.ok) throw new Error("Erro ao buscar todos os pedidos");
  return response.json();
}

export async function updateOrderStatusApi(orderId: string, status: string, token: string) {
  const response = await fetch(`${ORDER_BASE}/${orderId}/status?status=${status}`, {
    method: "PUT",
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (!response.ok) throw new Error("Erro ao atualizar status");
  return response.json();
}