import { Link } from "react-router-dom";
import { Trash2, Minus, Plus, ShoppingBag, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { useCart } from "@/contexts/CartContext";
import { Separator } from "@/components/ui/separator";

const Cart = () => {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <Layout>
        <div className="container flex flex-col items-center py-20 text-center">
          <ShoppingBag className="mb-4 h-16 w-16 text-muted-foreground/40" />
          <h1 className="mb-2 font-heading text-2xl font-bold text-foreground">Carrinho Vazio</h1>
          <p className="mb-6 text-muted-foreground">Adicione produtos para começar suas compras.</p>
          <Button asChild className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
            <Link to="/catalogo">Explorar Catálogo</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8">
        <Link to="/catalogo" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Continuar comprando
        </Link>
        <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">Carrinho de Compras</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="rounded-lg border border-border bg-card">
              {items.map((item, i) => (
                <div key={item.product.id}>
                  {i > 0 && <Separator />}
                  <div className="flex gap-4 p-4">
                    <Link to={`/produto/${item.product.id}`} className="h-24 w-18 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                      <img src={item.product.image} alt={item.product.title} className="h-full w-full object-cover" />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <Link to={`/produto/${item.product.id}`} className="font-heading text-sm font-semibold text-card-foreground hover:text-secondary">
                        {item.product.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">{item.product.author}</p>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center rounded border border-border">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center text-sm">{item.quantity}</span>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-heading font-bold text-foreground">
                            R$ {(item.product.price * item.quantity).toFixed(2).replace(".", ",")}
                          </span>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => removeItem(item.product.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="ghost" className="mt-3 text-sm text-muted-foreground" onClick={clearCart}>
              Limpar carrinho
            </Button>
          </div>

          {/* Summary */}
          <div className="h-fit rounded-lg border border-border bg-card p-6">
            <h2 className="mb-4 font-heading text-lg font-bold text-card-foreground">Resumo do Pedido</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Frete</span>
                <span className="text-xs text-muted-foreground">Calcular no checkout</span>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="mb-6 flex justify-between font-heading text-lg font-bold">
              <span>Total</span>
              <span>R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
            </div>
            <Button asChild size="lg" className="w-full gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Link to="/checkout">Finalizar Compra</Link>
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Aceitamos Visa, MasterCard, Elo e PIX
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Cart;
