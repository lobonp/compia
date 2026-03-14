import { categories } from "./mock-data";
import { Product, Category, ShippingProduct } from "./types";

const AUTH_BASE = import.meta.env.VITE_BASE_URL
const API_BASE = import.meta.env.VITE_API_BASE
const SHIPPING_BASE = import.meta.env.VITE_SHIPPING_BASE
const CART_BASE = import.meta.env.VITE_CART_BASE
const ORDER_BASE = import.meta.env.VITE_ORDER_BASE
const PAYMENT_BASE = import.meta.env.VITE_PAYMENT_BASE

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

export async function checkoutOrderApi(paymentMethod: string, deliveryMethod: string, token: string, shippingCost: number) {
  const response = await fetch(`${ORDER_BASE}/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ payment_method: paymentMethod, delivery_method: deliveryMethod, shipping_cost: shippingCost })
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

export async function quoteShippingApi(toPostalCode: string, products: ShippingProduct[]) {
  const mockEnabled = import.meta.env.VITE_SHIPPING_MOCK === "true";
  if (mockEnabled) {
    return {
      data: buildMockShippingOptions(toPostalCode, products),
    };
  }

  const response = await fetch(`${SHIPPING_BASE}/quote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to_postal_code: toPostalCode, products }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Erro ao calcular frete");
  }

  return response.json();
}

export async function createPaymentApi(payload: {
  method: "pix" | "card";
  amount: number;
  card_number?: string;
  card_name?: string;
  card_expiry?: string;
  card_cvv?: string;
}) {
  const response = await fetch(`${PAYMENT_BASE}/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Erro ao processar pagamento");
  }

  return response.json();
}

function buildMockShippingOptions(toPostalCode: string, products: ShippingProduct[]) {
  let totalPrice = 0;
  let totalWeight = 0;

  for (const product of products) {
    const qty = product.quantity || 1;
    totalPrice += (product.insurance_value || 0) * qty;
    totalWeight += (product.weight || 0) * qty;
  }

  const regionMultiplier = getRegionMultiplier(toPostalCode);
  const base = 12.9 * regionMultiplier;
  const weightFee = Math.max(totalWeight - 0.5, 0) * 6.0;
  const insuranceFee = totalPrice * 0.01;
  const pac = Number((base + weightFee + insuranceFee).toFixed(2));
  const sedex = Number((pac * 1.6).toFixed(2));

  return [
    {
      id: 1,
      name: "PAC",
      price: pac,
      delivery_time: 7,
      company: { name: "Correios" },
      custom_price: pac,
      custom_delivery_time: 7,
      mocked_at: new Date().toISOString(),
    },
    {
      id: 2,
      name: "SEDEX",
      price: sedex,
      delivery_time: 3,
      company: { name: "Correios" },
      custom_price: sedex,
      custom_delivery_time: 3,
      mocked_at: new Date().toISOString(),
    },
  ];
}

function getRegionMultiplier(postalCode: string) {
  if (!postalCode) return 1.0;
  const first = postalCode.trim()[0];
  if (["0", "1", "2", "3"].includes(first)) return 1.0;
  if (first === "4") return 1.1;
  if (first === "5") return 1.15;
  if (["6", "7"].includes(first)) return 1.2;
  if (["8", "9"].includes(first)) return 1.3;
  return 1.0;
}
