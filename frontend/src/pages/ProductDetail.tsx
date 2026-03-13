import { useParams, Link } from "react-router-dom";
import { ShoppingCart, ArrowLeft, BookOpen, Download, Package, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layout } from "@/components/layout/Layout";
import { useProducts } from "@/contexts/ProductContext";
import { useCart } from "@/contexts/CartContext";
import { useState } from "react";

const typeLabels = {
  physical: { label: "Livro Físico", icon: BookOpen },
  ebook: { label: "E-book", icon: Download },
  kit: { label: "Kit Completo", icon: Package },
};

const ProductDetail = () => {
  const { id } = useParams();
  const { products } = useProducts();
  const product = products.find((p) => p.id === id);
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">Produto não encontrado</h1>
          <Link to="/catalogo" className="mt-4 inline-block text-secondary hover:underline">
            Voltar ao catálogo
          </Link>
        </div>
      </Layout>
    );
  }

  const config = typeLabels[product.type];
  const Icon = config.icon;
  const isOutOfStock = product.type === "physical" && (product.stock === null || product.stock === 0);
  const maxQty = product.type === "physical" ? (product.stock || 1) : 99;

  return (
    <Layout>
      <div className="container py-8">
        <Link to="/catalogo" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Voltar ao catálogo
        </Link>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
          <div className="overflow-hidden rounded-2xl border border-border bg-muted">
            <img src={product.image} alt={product.title} className="h-full w-full object-cover" />
          </div>

          <div className="flex flex-col py-4">
            <div className="mb-6">
              <div className="mb-4 flex items-center justify-between">
                <Badge variant="secondary" className="gap-1">
                  <Icon className="h-3 w-3" />
                  {config.label}
                </Badge>
                {isOutOfStock && <Badge variant="destructive">Fora de Estoque</Badge>}
                {product.type === "physical" && !isOutOfStock && (
                  <span className="text-sm text-muted-foreground">{product.stock} em estoque</span>
                )}
              </div>
              <h1 className="mb-2 font-heading text-3xl font-bold text-foreground md:text-4xl">
                {product.title}
              </h1>
              <p className="text-lg text-muted-foreground">{product.author}</p>
            </div>

            <div className="prose prose-sm mb-8 text-muted-foreground">
              <p>{product.description}</p>
            </div>

            <div className="mb-8 space-y-2 text-sm text-muted-foreground">
              {product.pages && (
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span>Páginas:</span> <strong>{product.pages}</strong>
                </div>
              )}
              {product.isbn && (
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span>ISBN:</span> <strong>{product.isbn}</strong>
                </div>
              )}
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span>Categoria:</span> <strong className="capitalize">{product.category}</strong>
              </div>
            </div>

            <div className="mt-auto">
              <span className="mb-4 block font-heading text-3xl font-bold text-foreground">
                R$ {product.price.toFixed(2).replace(".", ",")}
              </span>

              {isOutOfStock ? (
                <Button disabled size="lg" className="w-full bg-muted text-muted-foreground">
                  Fora de Estoque
                </Button>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="flex items-center rounded-lg border border-border">
                    <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setQty(Math.max(1, qty - 1))}>
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-10 text-center font-medium">{qty}</span>
                    <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setQty(Math.min(maxQty, qty + 1))}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button
                    size="lg"
                    className="flex-1 gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                    onClick={() => addItem(product, qty)}
                  >
                    <ShoppingCart className="h-5 w-5" />
                    Adicionar ao Carrinho
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProductDetail;