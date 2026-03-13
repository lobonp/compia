import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { Product, Category } from "@/lib/types";
import { fetchProducts, fetchCategories, createProductApi, updateProductApi } from "@/lib/api";

interface ProductContextType {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => void;
  addCategory: (category: Category) => void;
  updateCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  refreshProducts: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProducts = useCallback(async () => {
    try {
      const [fetchedProducts, fetchedCategories] = await Promise.all([
        fetchProducts(),
        fetchCategories()
      ]);
      
      const mappedProducts = fetchedProducts.map((p: any) => ({
        ...p,
        title: p.name, 
        author: p.author || "Autor Desconhecido",
        description: p.description || "Descrição não disponível",
        image: p.image || "https://via.placeholder.com/300x400?text=Capa+Indisponivel", 
        tags: [],
        rating: 0,
        id: String(p.id)
      })) as Product[];

      setProducts(mappedProducts);
      setCategories(fetchedCategories);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    }
  }, []);

  useEffect(() => {
    async function init() {
      await refreshProducts();
      setIsLoading(false);
    }
    init();
  }, [refreshProducts]);

  const addProduct = async (product: Product) => {
    try {
      const token = localStorage.getItem("compia_token");
      if (!token) throw new Error("Você precisa estar logado!");

      const newProduct = await createProductApi(product, token);

      const mappedProduct: Product = {
        ...product,
        id: String(newProduct.id),
        title: newProduct.name,
        author: newProduct.author || "Autor Desconhecido",
        image: newProduct.image || "https://via.placeholder.com/300x400?text=Capa+Indisponivel"
      };

      setProducts((prev) => [...prev, mappedProduct]);
    } catch (error: any) {
      console.error(error);
      throw error;
    }
  };

  const updateProduct = async (product: Product) => {
    try {
      const token = localStorage.getItem("compia_token");
      if (!token) throw new Error("Você precisa estar logado!");

      // Envia os novos dados (como o estoque reabastecido) para o banco de dados
      await updateProductApi(product.id, product, token);

      // Atualiza a tela com o novo produto modificado
      setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
    } catch (error: any) {
      console.error(error);
      throw error;
    }
  };

  const deleteProduct = useCallback((id: string) => setProducts((prev) => prev.filter((p) => p.id !== id)), []);
  const addCategory = useCallback((category: Category) => setCategories((prev) => [...prev, category]), []);
  const updateCategory = useCallback((category: Category) => setCategories((prev) => prev.map((c) => (c.id === category.id ? category : c))), []);
  const deleteCategory = useCallback((id: string) => setCategories((prev) => prev.filter((c) => c.id !== id)), []);

  return (
    <ProductContext.Provider value={{ products, categories, isLoading, addProduct, updateProduct, deleteProduct, addCategory, updateCategory, deleteCategory, refreshProducts }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error("useProducts must be used within ProductProvider");
  return ctx;
}