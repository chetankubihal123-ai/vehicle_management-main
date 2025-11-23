import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

interface User {
  id?: string;
  email: string;
  name?: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    role: string
  ) => Promise<void>;
  loginWithToken: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  loginWithToken: () => {},
  logout: () => {},
});

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user from token on refresh
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        setUser({
          email: decoded.email,
          name: decoded.name,
          role: decoded.role,
        });
      } catch {
        localStorage.removeItem("token");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await axios.post(`${API}/auth/login`, { email, password });

    if (!res.data?.token) throw new Error("Invalid login response");

    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    role: string
  ) => {
    const res = await axios.post(`${API}/auth/register`, {
      email,
      password,
      name,
      role,
    });

    if (!res.data?.token) throw new Error("Invalid register response");

    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
  };

  const loginWithToken = (token: string) => {
    localStorage.setItem("token", token);

    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      setUser({
        email: decoded.email,
        name: decoded.name,
        role: decoded.role,
      });
    } catch {
      localStorage.removeItem("token");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, loginWithToken, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
