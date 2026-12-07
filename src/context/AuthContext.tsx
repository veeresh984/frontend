import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { api, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from "../services/api";
import type {
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
} from "../types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
}

const isAuthUser = (value: unknown): value is AuthUser =>
  typeof value === "object" &&
  value !== null &&
  "id" in value &&
  typeof value.id === "string" &&
  "name" in value &&
  typeof value.name === "string" &&
  "email" in value &&
  typeof value.email === "string";

const readStoredUser = (): AuthUser | null => {
  const storedUser = sessionStorage.getItem(USER_STORAGE_KEY);
  if (!storedUser) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(storedUser);
    return isAuthUser(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [user, setUser] = useState<AuthUser | null>(readStoredUser);
  const [isLoading, setIsLoading] = useState(
    () => Boolean(sessionStorage.getItem(TOKEN_STORAGE_KEY))
  );

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const handleExpiredSession = () => {
      clearSession();
      toast.error("Your session has expired. Please sign in again.");
    };

    window.addEventListener(
      "appointment-session-expired",
      handleExpiredSession
    );
    return () => {
      window.removeEventListener(
        "appointment-session-expired",
        handleExpiredSession
      );
    };
  }, [clearSession]);

  useEffect(() => {
    let active = true;

    if (!token) {
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    setIsLoading(true);
    api
      .get<{ user: AuthUser }>("/api/auth/profile")
      .then(({ data }) => {
        if (!active) {
          return;
        }
        setUser(data.user);
        sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      })
      .catch(() => {
        if (active && !sessionStorage.getItem(TOKEN_STORAGE_KEY)) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { data } = await api.post<{ token: string; user: AuthUser }>(
      "/api/auth/login",
      credentials
    );
    sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  }, []);

  const register = useCallback(
    async (credentials: RegisterCredentials) => {
      const { data } = await api.post<{ token: string; user: AuthUser }>(
        "/api/auth/register",
        credentials
      );
      sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    },
    []
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, token, isLoading, login, register, logout }),
    [user, token, isLoading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
