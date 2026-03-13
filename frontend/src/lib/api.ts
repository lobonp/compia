import { categories } from "./mock-data";
import { Product, Category } from "./types";

const API_BASE = "http://localhost:8000/products";
const AUTH_BASE = "http://localhost:8000/auth";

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