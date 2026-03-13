import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CreditCard, QrCode, Truck, MapPin, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useProducts } from "@/contexts/ProductContext";
import { useOrders } from "@/contexts/OrderContext";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { checkoutOrderApi } from "@/lib/api";

type PaymentMethod = "card" | "pix";
type DeliveryMethod = "shipping" | "pickup";

const Checkout = () => {
  const { items, totalPrice, refreshCart } = useCart();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { refreshProducts } = useProducts();
  const { loadMyOrders, loadAllOrders } = useOrders();
  const navigate = useNavigate();

  const [payment, setPayment] = useState<PaymentMethod>("card");
  const [delivery, setDelivery] = useState<DeliveryMethod>("shipping");
  const [isLoading, setIsLoading] = useState(false);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  }

  const hasPhysical = items.some((i) => i.product.type === "physical");

  if (items.length === 0) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">Nenhum item no carrinho</h1>
          <Link to="/catalogo" className="mt-4 inline-block text-secondary hover:underline">Ir ao catálogo</Link>
        </div>
      </Layout>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const token = localStorage.getItem("compia_token");
    if (!token) {
        toast.error("Você precisa estar logado!");
        setIsLoading(false);
        return;
    }

    try {
        await checkoutOrderApi(payment, delivery, token);

        await refreshCart();
        await refreshProducts();
        
        await loadMyOrders();
        if (isAdmin) await loadAllOrders();

        toast.success("Pedido realizado com sucesso!");
        navigate("/minha-conta");
    } catch (error: any) {
        toast.error(error.message || "Erro ao processar pedido. Verifique o estoque.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container py-8">
        <Link to="/carrinho" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Voltar ao carrinho
        </Link>
        <h1 className="mb-6 font-heading text-2xl font-bold text-foreground">Finalizar Compra</h1>

        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Delivery */}
            {hasPhysical && (
              <div className="rounded-lg border border-border bg-card p-6">
                <h2 className="mb-4 font-heading text-lg font-semibold">Entrega</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    className={`flex items-center gap-3 rounded-lg border-2 p-4 text-left transition-colors ${delivery === "shipping" ? "border-secondary bg-secondary/5" : "border-border"}`}
                    onClick={() => setDelivery("shipping")}
                  >
                    <Truck className="h-5 w-5 text-secondary" />
                    <div>
                      <p className="text-sm font-medium">Envio pelos Correios</p>
                      <p className="text-xs text-muted-foreground">Calcular prazo e valor</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`flex items-center gap-3 rounded-lg border-2 p-4 text-left transition-colors ${delivery === "pickup" ? "border-secondary bg-secondary/5" : "border-border"}`}
                    onClick={() => setDelivery("pickup")}
                  >
                    <MapPin className="h-5 w-5 text-secondary" />
                    <div>
                      <p className="text-sm font-medium">Retirada no Local</p>
                      <p className="text-xs text-muted-foreground">Sem custo de frete</p>
                    </div>
                  </button>
                </div>

                {delivery === "shipping" && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <input placeholder="CEP" className="rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" />
                    <Button type="button" variant="outline">Calcular Frete</Button>
                  </div>
                )}
              </div>
            )}

            {/* Payment */}
            <div className="rounded-lg border border-border bg-card p-6">
              <h2 className="mb-4 font-heading text-lg font-semibold">Pagamento</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  className={`flex items-center gap-3 rounded-lg border-2 p-4 text-left transition-colors ${payment === "card" ? "border-secondary bg-secondary/5" : "border-border"}`}
                  onClick={() => setPayment("card")}
                >
                  <CreditCard className="h-5 w-5 text-secondary" />
                  <div>
                    <p className="text-sm font-medium">Cartão de Crédito</p>
                    <p className="text-xs text-muted-foreground">Visa, MasterCard, Elo</p>
                  </div>
                </button>
                <button
                  type="button"
                  className={`flex items-center gap-3 rounded-lg border-2 p-4 text-left transition-colors ${payment === "pix" ? "border-secondary bg-secondary/5" : "border-border"}`}
                  onClick={() => setPayment("pix")}
                >
                  <QrCode className="h-5 w-5 text-secondary" />
                  <div>
                    <p className="text-sm font-medium">PIX</p>
                    <p className="text-xs text-muted-foreground">QR Code ou chave aleatória</p>
                  </div>
                </button>
              </div>

              {payment === "card" && (
                <div className="mt-4 space-y-3">
                  <input placeholder="Número do cartão" className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" />
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Validade (MM/AA)" className="rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" />
                    <input placeholder="CVV" className="rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" />
                  </div>
                  <input placeholder="Nome no cartão" className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring" />
                </div>
              )}

              {payment === "pix" && (
                <div className="mt-4 flex flex-col items-center rounded-lg border border-border bg-muted/50 p-6">
                  <QrCode className="mb-3 h-32 w-32 text-secondary" />
                  <p className="text-sm text-muted-foreground">O QR Code será gerado após a confirmação do pedido</p>
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="h-fit rounded-lg border border-border bg-card p-6">
            <h2 className="mb-4 font-heading text-lg font-bold text-card-foreground">Resumo</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span className="line-clamp-1 max-w-[60%] text-muted-foreground">
                    {item.quantity}x {item.product.title}
                  </span>
                  <span>R$ {(item.product.price * item.quantity).toFixed(2).replace(".", ",")}</span>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="mb-6 flex justify-between font-heading text-lg font-bold">
              <span>Total</span>
              <span>R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
            </div>
            <Button type="submit" disabled={isLoading} size="lg" className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
              {isLoading ? "Processando..." : "Confirmar Pedido"}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default Checkout;