"use client";

import DashboardLayout from "@/components/layouts/DashboardLayout";
import { useAuth } from "@/context/AuthContext";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <DashboardLayout>{children}</DashboardLayout> : children;
}
