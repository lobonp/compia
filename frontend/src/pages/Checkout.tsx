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
import { checkoutOrderApi, createPaymentApi, quoteShippingApi } from "@/lib/api";
import { ShippingOption, ShippingProduct } from "@/lib/types";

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
  const [cep, setCep] = useState("");
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [isShippingLoading, setIsShippingLoading] = useState(false);
  const [selectedShippingId, setSelectedShippingId] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [pixCode, setPixCode] = useState<string | null>(null);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  }

  const hasPhysical = items.some((i) => i.product.type === "physical");
  const physicalItems = items.filter((i) => i.product.type === "physical");
  const selectedShipping = shippingOptions.find((o, i) => String(o.id ?? i) === selectedShippingId);
  const shippingCost = Number(selectedShipping?.custom_price || selectedShipping?.price || 0);
  const totalWithShipping = totalPrice + (delivery === "shipping" && hasPhysical ? shippingCost : 0);
  const needsShippingInfo = delivery === "shipping" && hasPhysical;
  const needsCardInfo = payment === "card";

  const cartFieldsOk =
    (!needsShippingInfo || (cep.trim().length >= 8 && !!selectedShippingId)) &&
    (!needsCardInfo || (!!cardNumber && !!cardExpiry && !!cardCvv && !!cardName));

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
    if (!cartFieldsOk) {
      toast.error("Preencha todos os campos obrigatorios para finalizar a compra.");
      return;
    }
    setIsLoading(true);

    const token = localStorage.getItem("compia_token");
    if (!token) {
        toast.error("Você precisa estar logado!");
        setIsLoading(false);
        return;
    }

    try {
        const paymentResult = await createPaymentApi({
          method: payment,
          amount: totalWithShipping,
          card_number: payment === "card" ? cardNumber : undefined,
          card_name: payment === "card" ? cardName : undefined,
          card_expiry: payment === "card" ? cardExpiry : undefined,
          card_cvv: payment === "card" ? cardCvv : undefined,
        });

        if (paymentResult.method === "pix" && paymentResult.pix_qr_code) {
          setPixCode(paymentResult.pix_qr_code);
          toast.success("PIX gerado com sucesso!");
        }

        await checkoutOrderApi(payment, delivery, token, totalWithShipping - totalPrice);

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

  const buildShippingProducts = (): ShippingProduct[] => {
    return physicalItems.map((item) => ({
      id: String(item.product.id),
      width: 11,
      height: 2,
      length: 16,
      weight: 0.5,
      insurance_value: item.product.price,
      quantity: item.quantity,
    }));
  };

  const handleCalculateShipping = async () => {
    if (!cep) {
      toast.error("Informe o CEP de destino");
      return;
    }
    if (physicalItems.length === 0) return;

    setIsShippingLoading(true);
    setShippingError(null);

    try {
      const response = await quoteShippingApi(cep, buildShippingProducts());
      setShippingOptions(response.data || []);
      setSelectedShippingId(null);
      if (!response.data || response.data.length === 0) {
        setShippingError("Nenhuma opcao de frete encontrada");
      }
    } catch (error: any) {
      setShippingError(error.message || "Erro ao calcular frete");
    } finally {
      setIsShippingLoading(false);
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
                    <input
                      value={cep}
                      onChange={(e) => setCep(e.target.value)}
                      placeholder="CEP"
                      className="rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                    />
                    <Button type="button" variant="outline" onClick={handleCalculateShipping} disabled={isShippingLoading}>
                      {isShippingLoading ? "Calculando..." : "Calcular Frete"}
                    </Button>
                  </div>
                )}

                {delivery === "shipping" && shippingError && (
                  <p className="mt-3 text-sm text-destructive">{shippingError}</p>
                )}

                {delivery === "shipping" && shippingOptions.length > 0 && (
                  <div className="mt-4 space-y-2 rounded-lg border border-border bg-muted/30 p-4">
                    <p className="text-sm font-medium">Opções de frete</p>
                    {shippingOptions.map((option, index) => {
                      const optionId = String(option.id ?? index);
                      const optionPrice = option.custom_price || option.price;
                      const optionDelivery = option.custom_delivery_time || option.delivery_time;
                      return (
                      <label key={optionId} className="flex items-center justify-between gap-3 text-sm">
                        <input
                          type="radio"
                          name="shipping-option"
                          value={optionId}
                          checked={selectedShippingId === optionId}
                          onChange={() => setSelectedShippingId(optionId)}
                        />
                        <span className="text-muted-foreground">
                          {option.company?.name || "Transportadora"} - {option.name || "Servico"}
                        </span>
                        <span>
                          {optionPrice
                            ? `R$ ${String(optionPrice).replace(".", ",")}`
                            : "-"}
                          {optionDelivery
                            ? ` / ${optionDelivery} dias`
                            : ""}
                        </span>
                      </label>
                    )})}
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
                  <input
                    placeholder="Número do cartão"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                    required
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      placeholder="Validade (MM/AA)"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                      required
                    />
                    <input
                      placeholder="CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                      required
                    />
                  </div>
                  <input
                    placeholder="Nome no cartão"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                    required
                  />
                </div>
              )}

              {payment === "pix" && (
                <div className="mt-4 flex flex-col items-center rounded-lg border border-border bg-muted/50 p-6">
                  <QrCode className="mb-3 h-32 w-32 text-secondary" />
                  <p className="text-sm text-muted-foreground">
                    {pixCode ? `Chave PIX: ${pixCode}` : "O QR Code será gerado após a confirmação do pedido"}
                  </p>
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
            {delivery === "shipping" && hasPhysical && (
              <div className="mb-2 flex justify-between text-sm text-muted-foreground">
                <span>Frete</span>
                <span>R$ {shippingCost.toFixed(2).replace(".", ",")}</span>
              </div>
            )}
            <div className="mb-6 flex justify-between font-heading text-lg font-bold">
              <span>Total</span>
              <span>R$ {totalWithShipping.toFixed(2).replace(".", ",")}</span>
            </div>
            <Button
              type="submit"
              disabled={isLoading || !cartFieldsOk}
              size="lg"
              className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
            >
              {isLoading ? "Processando..." : "Confirmar Pedido"}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default Checkout;
