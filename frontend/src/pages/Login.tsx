import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, LogIn, UserPlus, AlertCircle } from "lucide-react";

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/minha-conta" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isRegister) {
      if (!name.trim()) { setError("Informe seu nome."); return; }
      if (!email.trim()) { setError("Informe seu e-mail."); return; }
      if (password.length < 4) { setError("A senha deve ter pelo menos 4 caracteres."); return; }
      const result = await register(name, email, password);
      if (!result.success) { setError(result.error || "Erro ao cadastrar."); return; }
    } else {
      if (!email.trim() || !password.trim()) { setError("Preencha todos os campos."); return; }
      const result = await login(email, password);
      if (!result.success) { setError(result.error || "Erro ao entrar."); return; }
    }
    navigate("/");
  };

  return (
    <Layout>
      <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-terracotta" />
              <span className="font-heading text-2xl font-bold text-primary">COMPIA</span>
              <span className="font-heading text-2xl font-bold text-terracotta">Editora</span>
            </div>
            <h1 className="font-heading text-xl font-semibold text-foreground">
              {isRegister ? "Criar conta" : "Entrar"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isRegister ? "Preencha os dados para se cadastrar" : "Acesse sua conta para continuar"}
            </p>
          </div>

          {/* Card */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div className="space-y-2">
                  <Label htmlFor="name">Nome</Label>
                  <Input
                    id="name"
                    placeholder="Seu nome completo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full gap-2">
                {isRegister ? <UserPlus className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
                {isRegister ? "Cadastrar" : "Entrar"}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-muted-foreground">
              {isRegister ? "Já tem uma conta?" : "Não tem uma conta?"}{" "}
              <button
                type="button"
                onClick={() => { setIsRegister(!isRegister); setError(""); }}
                className="font-medium text-terracotta hover:underline"
              >
                {isRegister ? "Entrar" : "Cadastrar-se"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Login;
