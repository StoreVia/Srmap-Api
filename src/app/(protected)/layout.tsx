"use client";
import { useEffect, useRef, useState, Suspense } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useStudentData } from "@/context/StudentContext";
import { useLocalStorageContext } from "@/context/LocalStorageContext";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import FetchClient from "@/components/client/loading/FetchLoading";
import SplashScreen from "@/components/client/loading/SplashScreen";

function ProtectedDashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { initialized } = useStudentData();
  const { ready } = useLocalStorageContext();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [checked, setChecked] = useState(false);
  const [showFetchLoading, setShowFetchLoading] = useState(false);
  const fetchLoadingStartedAt = useRef<number | null>(null);
  const publicRoutes = ["/", "/aboutus", "/faculty", "/github", "/apps"];
  const isPublicRoute = publicRoutes.includes(pathname);
  const skipFetchLoader = pathname === "/hourly-attendance";

  useEffect(() => {
    if (isLoading) return;

    if (isPublicRoute && !isAuthenticated) {
      setChecked(true);
      return;
    }

    if (!isAuthenticated && !isPublicRoute) {
      const search = searchParams?.toString();
      const fullPath = search ? `${pathname}?${search}` : pathname;
      router.push(`/login?redirect=${encodeURIComponent(fullPath)}`);
    } else if (isAuthenticated) {
      setChecked(true);
      if (!isPublicRoute && pathname && pathname !== "/dashboard") {
        try {
          if (typeof window !== "undefined") {
            localStorage.setItem("last_opened_page", pathname);
          }
        } catch {}
      }
    }
  }, [isAuthenticated, initialized, isLoading, isPublicRoute, pathname, searchParams, router]);

  useEffect(() => {
    if (!isAuthenticated || skipFetchLoader) {
      fetchLoadingStartedAt.current = null;
      setShowFetchLoading(false);
      return;
    }

    if (!checked || isLoading || !ready) return;

    if (!initialized) {
      if (fetchLoadingStartedAt.current === null) {
        fetchLoadingStartedAt.current = Date.now();
        setShowFetchLoading(true);
      }
      return;
    }

    const startedAt = fetchLoadingStartedAt.current;
    if (startedAt === null) return;

    const remaining = Math.max(0, 1600 - (Date.now() - startedAt));
    const timer = setTimeout(() => {
      fetchLoadingStartedAt.current = null;
      setShowFetchLoading(false);
    }, remaining);

    return () => clearTimeout(timer);
  }, [checked, initialized, isAuthenticated, isLoading, ready, skipFetchLoader]);

  if (!checked || isLoading || !ready) return <SplashScreen />;
  if (isAuthenticated && !skipFetchLoader && (!initialized || showFetchLoading)) return <FetchClient />;
  if (isPublicRoute && !isAuthenticated) return <>{children}</>;
  
  return <DashboardLayout>{children}</DashboardLayout>;
}

export default function ProtectedDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<SplashScreen />}>
      <ProtectedDashboardLayoutContent>{children}</ProtectedDashboardLayoutContent>
    </Suspense>
  );
}
