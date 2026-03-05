/**
 * API client for FastAPI backend integration.
 * Currently uses mock data. Replace with actual API calls when backend is ready.
 *
 * Example usage with FastAPI:
 *   const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";
 *   export const fetchProducts = () => fetch(`${API_BASE}/products`).then(r => r.json());
 */

import { products, categories } from "./mock-data";
import { Product, Category } from "./types";

// Simulates API delay
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function fetchProducts(): Promise<Product[]> {
  await delay(100);
  return products;
}

export async function fetchProductById(id: string): Promise<Product | undefined> {
  await delay(50);
  return products.find((p) => p.id === id);
}

export async function fetchProductsByCategory(slug: string): Promise<Product[]> {
  await delay(100);
  return products.filter((p) => p.category === slug);
}

export async function fetchCategories(): Promise<Category[]> {
  await delay(50);
  return categories;
}

export async function searchProducts(query: string): Promise<Product[]> {
  await delay(100);
  const q = query.toLowerCase();
  return products.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.author.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
  );
}
