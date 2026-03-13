import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { loginUser, registerUser } from "@/lib/api";

export type UserRole = "admin" | "editor" | "customer";

export interface User {
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAdmin: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("compia_token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({
          email: "usuario@autenticado.com",
          name: "Usuário",
          role: payload.role as UserRole
        });
      } catch (e) {
        localStorage.removeItem("compia_token");
      }
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const data = await loginUser(email, password);
      const token = data.access_token;
      
      localStorage.setItem("compia_token", token);
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      setUser({ 
        email: email, 
        name: "Usuário",
        role: payload.role as UserRole
      });
      
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      await registerUser(name, email, password);
      return await login(email, password);
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem("compia_token");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAdmin: user?.role === "admin" || user?.role === "editor",
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}