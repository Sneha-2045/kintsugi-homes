import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, setApiAccessToken } from "@/lib/api";

export type AccountType = "buyer" | "seller" | "tenant" | "landlord";
export type AuthUser = {
  id: string;
  email: string;
  displayName?: string;
  roles: string[];
  accountType?: AccountType;
  phone?: string;
};
type AuthResponse = { user: AuthUser; accessToken: string };
type SignupInput = {
  displayName: string;
  email: string;
  phone: string;
  password: string;
  accountType: AccountType;
  termsAccepted: true;
};
type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  signup: (input: SignupInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    try {
      setUser((await api<{ user: AuthUser }>("/api/auth/me")).user);
    } catch {
      try {
        const result = await api<AuthResponse>("/api/auth/refresh", { method: "POST" });
        setApiAccessToken(result.accessToken);
        setUser(result.user);
      } catch {
        setApiAccessToken(null);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      refresh,
      login: async (email, password) => {
        const result = await api<AuthResponse>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        setApiAccessToken(result.accessToken);
        setUser(result.user);
        return result.user;
      },
      signup: async (input) => {
        const result = await api<AuthResponse>("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify(input),
        });
        setApiAccessToken(result.accessToken);
        setUser(result.user);
        return result.user;
      },
      logout: async () => {
        await api("/api/auth/logout", { method: "POST" });
        setApiAccessToken(null);
        setUser(null);
      },
    }),
    [user, loading, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
