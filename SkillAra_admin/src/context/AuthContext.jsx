import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  bootstrapSession,
  getMe,
  logout as apiLogout,
  superAdminLogin,
  verifySuperAdminMfa,
} from "../api/admin.js";
import { decodeJwtClaims } from "../lib/jwtClaims.js";
import { getAccessToken } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sessionClaims, setSessionClaims] = useState(null);
  const [loading, setLoading] = useState(true);
  const superAdmin = true;

  const syncClaims = useCallback(() => {
    setSessionClaims(decodeJwtClaims(getAccessToken()));
  }, []);

  const refresh = useCallback(async () => {
    try {
      const data = await bootstrapSession();
      if (data?.user) {
        setUser(data.user);
        syncClaims();
      } else {
        setUser(null);
        setSessionClaims(null);
      }
    } catch {
      setUser(null);
      setSessionClaims(null);
    } finally {
      setLoading(false);
    }
  }, [syncClaims]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email, password, rememberMe = true) => {
    const data = await superAdminLogin(email, password, rememberMe);
    if (data?.mfaRequired) return data;
    setUser(data.user);
    syncClaims();
    return data;
  };

  const verifyMfa = async (mfaToken, code, rememberMe = true) => {
    const data = await verifySuperAdminMfa(mfaToken, code, rememberMe);
    setUser(data.user);
    syncClaims();
    return data;
  };

  const logout = async () => {
    await apiLogout();
    setUser(null);
    setSessionClaims(null);
  };

  const value = useMemo(
    () => ({
      user,
      sessionClaims,
      loading,
      superAdmin,
      isAuthenticated: Boolean(user),
      login,
      verifyMfa,
      logout,
      refresh,
    }),
    [user, sessionClaims, loading, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
