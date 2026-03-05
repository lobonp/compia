import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { Product, Category } from "@/lib/types";
import { products as initialProducts, categories as initialCategories } from "@/lib/mock-data";

interface ProductContextType {
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  categories: Category[];
  addCategory: (category: Category) => void;
  updateCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);

  const addProduct = useCallback((product: Product) => {
    setProducts((prev) => [...prev, product]);
  }, []);

  const updateProduct = useCallback((product: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addCategory = useCallback((category: Category) => {
    setCategories((prev) => [...prev, category]);
  }, []);

  const updateCategory = useCallback((category: Category) => {
    setCategories((prev) => prev.map((c) => (c.id === category.id ? category : c)));
  }, []);

  const deleteCategory = useCallback((id: string) => {
    const cat = categories.find((c) => c.id === id);
    if (cat) {
      setProducts((prev) =>
        prev.map((p) => (p.category === cat.slug ? { ...p, category: "sem-categoria" } : p))
      );
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, [categories]);

  return (
    <ProductContext.Provider value={{ products, addProduct, updateProduct, deleteProduct, categories, addCategory, updateCategory, deleteCategory }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error("useProducts must be used within ProductProvider");
  return ctx;
}
