import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type UserRole = "admin" | "client";

export interface User {
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => { success: boolean; error?: string };
  register: (name: string, email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  isAdmin: boolean;
  isAuthenticated: boolean;
}

const USERS_DB: Record<string, { password: string; name: string; role: UserRole }> = {
  "admin@email.com": { password: "admin", name: "Administrador", role: "admin" },
  "cliente@email.com": { password: "cliente", name: "Cliente", role: "client" },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [registeredUsers, setRegisteredUsers] = useState<Record<string, { password: string; name: string; role: UserRole }>>({});

  const allUsers = { ...USERS_DB, ...registeredUsers };

  const login = useCallback((email: string, password: string) => {
    const normalizedEmail = email.toLowerCase().trim();
    const found = { ...USERS_DB, ...registeredUsers }[normalizedEmail];
    if (!found) return { success: false, error: "E-mail não encontrado." };
    if (found.password !== password) return { success: false, error: "Senha incorreta." };
    setUser({ email: normalizedEmail, name: found.name, role: found.role });
    return { success: true };
  }, [registeredUsers]);

  const register = useCallback((name: string, email: string, password: string) => {
    const normalizedEmail = email.toLowerCase().trim();
    const all = { ...USERS_DB, ...registeredUsers };
    if (all[normalizedEmail]) return { success: false, error: "E-mail já cadastrado." };
    setRegisteredUsers((prev) => ({
      ...prev,
      [normalizedEmail]: { password, name, role: "client" },
    }));
    setUser({ email: normalizedEmail, name, role: "client" });
    return { success: true };
  }, [registeredUsers]);

  const logout = useCallback(() => setUser(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAdmin: user?.role === "admin",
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
