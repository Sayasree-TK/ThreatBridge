"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface User {
  username: string;
  role: string;
  initials: string;
}

interface AuthContextValue {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const VALID_CREDENTIALS: Record<string, { password: string; role: string; initials: string }> = {
  admin01: { password: "Password@123", role: "SOC Administrator", initials: "A1" },
  analyst01: { password: "Password@123", role: "Security Analyst", initials: "AN" },
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const stored = localStorage.getItem("tb_user");
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    const cred = VALID_CREDENTIALS[username];
    if (!cred || cred.password !== password) return false;
    const u: User = { username, role: cred.role, initials: cred.initials };
    setUser(u);
    localStorage.setItem("tb_user", JSON.stringify(u));
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("tb_user");
    router.push("/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export const demoCredentials = [
  { username: "admin01", password: "Password@123", role: "SOC Administrator" },
  { username: "analyst01", password: "Password@123", role: "Security Analyst" },
];
