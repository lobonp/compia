import { useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/contexts/OrderContext";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LogOut, Package, Download } from "lucide-react";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  pending: { label: "Pendente", variant: "outline" },
  confirmed: { label: "Confirmado", variant: "default" },
  shipped: { label: "Enviado", variant: "secondary" },
  delivered: { label: "Entregue", variant: "secondary" },
};

const ClientArea = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { orders, loadMyOrders } = useOrders();

  useEffect(() => {
    loadMyOrders();
  }, [loadMyOrders]);

  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Layout>
      <div className="container max-w-2xl py-10">
        <h1 className="mb-8 font-heading text-3xl font-bold text-foreground">Minha Conta</h1>

        <Card className="mb-8 shadow-sm">
          <CardContent className="flex items-center gap-4 pt-6">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary text-lg text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-heading text-xl font-bold">{user.name}</h2>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading">
              <Package className="h-5 w-5 text-terracotta" /> Meus Pedidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-muted-foreground">Você ainda não possui pedidos.</p>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => {
                  const st = statusLabels[order.status] || statusLabels.pending;
                  
                  const extraItems = order.items.length - 1;
                  const orderTitle = order.items.length > 0 
                    ? `${order.items[0].product.title} ${extraItems > 0 ? `(+ ${extraItems} ${extraItems === 1 ? 'item' : 'itens'})` : ""}`
                    : `Pedido #${order.id}`;

                  const itemsTotal = order.items.reduce(
                    (sum, item) => sum + item.product.price * item.quantity,
                    0
                  );
                  const shippingTotal = Math.max(order.totalPrice - itemsTotal, 0);

                  return (
                    <div key={order.id} className="rounded-lg border border-border bg-muted/30 p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-heading font-bold">{orderTitle}</span>
                        <Badge variant={st.variant as any}>{st.label}</Badge>
                      </div>
                      <div className="space-y-3 text-sm">
                        {order.items.map((item, idx) => {
                          const canDownload = item.product.type === "ebook" && order.status !== "pending";

                          return (
                            <div key={idx} className="flex flex-col gap-2 border-b border-border/50 pb-3 last:border-0 last:pb-0">
                              <div className="flex justify-between items-center">
                                <span className="text-muted-foreground">{item.quantity}x {item.product.title}</span>
                                <span>R$ {(item.product.price * item.quantity).toFixed(2).replace(".", ",")}</span>
                              </div>
                              {canDownload && (
                                <div className="flex justify-start mt-1">
                                  <Button 
                                    size="sm" 
                                    className="h-9 gap-2 text-xs bg-blue-600 text-white hover:bg-blue-700 font-semibold"
                                    onClick={() => window.open(item.product.image, "_blank")}
                                  >
                                    <Download className="h-4 w-4" />
                                    Baixar e ler meu e-book
                                  </Button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-3 space-y-2 border-t border-border pt-3">
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>Itens</span>
                          <span>R$ {itemsTotal.toFixed(2).replace(".", ",")}</span>
                        </div>
                        {shippingTotal > 0 && (
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>Frete</span>
                            <span>R$ {shippingTotal.toFixed(2).replace(".", ",")}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                          </span>
                          <span className="font-heading font-bold">
                            R$ {order.totalPrice.toFixed(2).replace(".", ",")}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Button variant="outline" className="gap-2" onClick={logout}>
          <LogOut className="h-4 w-4" />
          Sair da conta
        </Button>
      </div>
    </Layout>
  );
};

export default ClientArea;
