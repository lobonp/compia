import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/contexts/OrderContext";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LogOut, Package, User } from "lucide-react";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  pending: { label: "Pendente", variant: "outline" },
  confirmed: { label: "Confirmado", variant: "default" },
  shipped: { label: "Enviado", variant: "secondary" },
  delivered: { label: "Entregue", variant: "secondary" },
};

const ClientArea = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { getOrdersByUser } = useOrders();

  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;

  const myOrders = getOrdersByUser(user.email);

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Layout>
      <div className="container max-w-2xl py-10">
        <h1 className="mb-6 font-heading text-3xl font-bold text-foreground">Minha Conta</h1>

        {/* Profile */}
        <Card className="mb-6">
          <CardHeader className="flex-row items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarFallback className="bg-terracotta text-terracotta-foreground text-lg font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">{user.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span>Tipo de conta: <strong className="text-foreground">{user.role === "admin" ? "Administrador" : "Cliente"}</strong></span>
            </div>
          </CardContent>
        </Card>

        {/* Purchase History */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Package className="h-5 w-5 text-terracotta" />
              Histórico de Compras
            </CardTitle>
          </CardHeader>
          <CardContent>
            {myOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">Você ainda não realizou nenhuma compra.</p>
            ) : (
              <div className="space-y-4">
                {myOrders.map((order) => {
                  const st = statusLabels[order.status] ?? statusLabels.pending;
                  return (
                    <div key={order.id} className="rounded-lg border border-border p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground">{order.id}</span>
                        <Badge variant={st.variant}>{st.label}</Badge>
                      </div>
                      <div className="space-y-1 text-sm">
                        {order.items.map((item) => (
                          <div key={item.product.id} className="flex justify-between">
                            <span className="text-muted-foreground">{item.quantity}x {item.product.title}</span>
                            <span>R$ {(item.product.price * item.quantity).toFixed(2).replace(".", ",")}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                        <span className="font-heading font-bold">
                          R$ {order.totalPrice.toFixed(2).replace(".", ",")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Logout */}
        <Button variant="outline" className="gap-2" onClick={logout}>
          <LogOut className="h-4 w-4" />
          Sair da conta
        </Button>
      </div>
    </Layout>
  );
};

export default ClientArea;
