"use client";
import { useAuthActions } from "@/hooks/context/useAuthActions";
import { useLocalStorageContext } from "@/context/LocalStorageContext";
import { LogoutDialog } from "@/components/utils/LogoutDialog";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  isLoginLoading: boolean;
  accounts: Array<{ id: string; username: string }>;
  activeAccountId: string;
  login: (username: string, password: string, wantCachedData?: boolean, turnstileToken?: string) => Promise<{ success: boolean; error?: string | null; hasCachedData?: boolean; accessToken?: string; sessionId?: string; sessionTime?: string; } | void>;
  switchAccount: (accountId: string) => void;
  logout: () => void;
  requestLogout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, ready } = useLocalStorageContext();
  const [showLogout, setShowLogout] = useState(false);
  const { login, logout, logoutAll, switchAccount, checkAuthStatus, isLoading, isLoginLoading, isAuthenticated, isAdmin } = useAuthActions();

  useEffect(() => {
    if(ready) checkAuthStatus();
  }, [profile.accessToken, ready]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isAdmin,
        isLoading,
        isLoginLoading,
        accounts: (profile.accounts || []).map((a: any) => ({ id: a.id, username: a.username })),
        activeAccountId: profile.activeAccountId || "",
        login,
        switchAccount,
        logout,
        requestLogout: () => setShowLogout(true),
      }}
    >
      {children}
      <LogoutDialog
        open={showLogout}
        onOpenChange={setShowLogout}
        username={profile.username}
        count={profile.accounts?.length || 0}
        onLogout={logout}
        onLogoutAll={logoutAll}
      />
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
};