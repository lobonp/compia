import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Product } from "@/lib/types";
import { useCart } from "@/contexts/CartContext";

const typeLabels: Record<string, string> = {
  physical: "Físico",
  ebook: "E-book",
  kit: "Kit",
};

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : null;

  const isOutOfStock = product.type === "physical" && (product.stock === null || product.stock === 0);

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
      <Link to={`/produto/${product.id}`} className="relative aspect-[4/5] overflow-hidden bg-muted">
        <img
          src={product.image}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {discount && (
          <Badge className="absolute left-3 top-3 bg-terracotta text-terracotta-foreground text-xs font-bold">
            -{discount}%
          </Badge>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm">
            <Badge variant="destructive" className="text-sm px-3 py-1 uppercase tracking-widest">
              Esgotado
            </Badge>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Badge variant="outline" className="mb-2 w-fit text-xs">
          {typeLabels[product.type]}
        </Badge>

        <Link to={`/produto/${product.id}`}>
          <h3 className="mb-1 line-clamp-2 font-heading text-sm font-bold leading-tight text-card-foreground transition-colors hover:text-secondary">
            {product.title}
          </h3>
        </Link>

        <p className="mb-2 text-xs text-muted-foreground">{product.author}</p>


        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            {product.oldPrice && (
              <span className="text-xs text-muted-foreground line-through">
                R$ {product.oldPrice.toFixed(2).replace(".", ",")}
              </span>
            )}
            <span className="font-heading text-lg font-bold text-foreground">
              R$ {product.price.toFixed(2).replace(".", ",")}
            </span>
          </div>
          
          {isOutOfStock ? (
              <Button disabled size="icon" className="h-9 w-9 rounded-lg bg-muted text-muted-foreground">
                <ShoppingCart className="h-4 w-4" />
              </Button>
          ) : (
              <Button
                size="icon"
                onClick={() => addItem(product)}
                className="h-9 w-9 rounded-lg bg-terracotta text-terracotta-foreground hover:bg-terracotta/90"
              >
                <ShoppingCart className="h-4 w-4" />
              </Button>
          )}
        </div>
      </div>
    </div>
  );
}