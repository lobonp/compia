import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CreditCard, QrCode, Truck, MapPin, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/contexts/OrderContext";
import { useProducts } from "@/contexts/ProductContext";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { checkoutCartApi } from "@/lib/api";

type PaymentMethod = "card" | "pix";
type DeliveryMethod = "shipping" | "pickup";

const Checkout = () => {
  const { items, totalPrice, refreshCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { addOrder } = useOrders();
  const { refreshProducts } = useProducts();
  const navigate = useNavigate();
  
  const [payment, setPayment] = useState<PaymentMethod>("card");
  const [delivery, setDelivery] = useState<DeliveryMethod>("shipping");
  const [isLoading, setIsLoading] = useState(false);

  // Require login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  }

  const hasPhysical = items.some((i) => i.product.type === "physical");

  if (items.length === 0) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">Nenhum item no carrinho</h1>
          <Link to="/catalogo" className="mt-4 inline-block text-secondary hover:underline">
            Voltar ao catálogo
          </Link>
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
        // 1. Finaliza a compra no banco de dados e diminui os estoques
        await checkoutCartApi(token);

        // 2. Salva o pedido localmente na área do cliente (BD de pedidos virá em breve!)
        addOrder({
          userEmail: user.email,
          userName: user.name,
          items,
          totalPrice,
          paymentMethod: payment,
          deliveryMethod: delivery,
        });

        // 3. Puxa os novos estados do Banco (Carrinho vazio e Estoque atualizado)
        await refreshCart();
        await refreshProducts();

        toast.success("Pedido confirmado com sucesso!");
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

        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold text-foreground">Finalizar Compra</h1>
          <p className="text-muted-foreground">Escolha a forma de entrega e pagamento.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
          {/* Methods */}
          <div className="space-y-8 lg:col-span-2">
            {hasPhysical && (
              <div className="rounded-lg border border-border bg-card p-6">
                <h2 className="mb-4 flex items-center gap-2 font-heading text-xl font-bold">
                  <Truck className="h-5 w-5 text-terracotta" /> Entrega
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDelivery("shipping")}
                    className={`flex flex-col items-center justify-center rounded-xl border-2 p-4 transition-colors ${
                      delivery === "shipping"
                        ? "border-terracotta bg-terracotta/5"
                        : "border-border hover:border-terracotta/50"
                    }`}
                  >
                    <Truck className="mb-2 h-6 w-6" />
                    <span className="font-bold">Correios / Transportadora</span>
                    <span className="text-xs text-muted-foreground">Receba em casa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDelivery("pickup")}
                    className={`flex flex-col items-center justify-center rounded-xl border-2 p-4 transition-colors ${
                      delivery === "pickup"
                        ? "border-terracotta bg-terracotta/5"
                        : "border-border hover:border-terracotta/50"
                    }`}
                  >
                    <MapPin className="mb-2 h-6 w-6" />
                    <span className="font-bold">Retirada no Local</span>
                    <span className="text-xs text-muted-foreground">Grátis</span>
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-lg border border-border bg-card p-6">
              <h2 className="mb-4 flex items-center gap-2 font-heading text-xl font-bold">
                <CreditCard className="h-5 w-5 text-terracotta" /> Pagamento
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPayment("card")}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 p-4 transition-colors ${
                    payment === "card"
                      ? "border-terracotta bg-terracotta/5"
                      : "border-border hover:border-terracotta/50"
                  }`}
                >
                  <CreditCard className="mb-2 h-6 w-6" />
                  <span className="font-bold">Cartão de Crédito</span>
                  <span className="text-xs text-muted-foreground">Até 12x sem juros</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPayment("pix")}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 p-4 transition-colors ${
                    payment === "pix"
                      ? "border-terracotta bg-terracotta/5"
                      : "border-border hover:border-terracotta/50"
                  }`}
                >
                  <QrCode className="mb-2 h-6 w-6" />
                  <span className="font-bold">PIX</span>
                  <span className="text-xs text-muted-foreground">Aprovação imediata</span>
                </button>
              </div>

              {payment === "pix" && (
                <div className="mt-6 flex flex-col items-center justify-center rounded-lg bg-muted/50 p-6">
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