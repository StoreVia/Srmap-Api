"use client";
import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import SplashScreen from "@/components/client/loading/SplashScreen";
import { useLocalStorageContext } from "@/context/LocalStorageContext";

function PublicLayoutContent({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { settings, ready } = useLocalStorageContext();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (isLoading || !ready) return;
    if (isAuthenticated) {
      const redirectParam = searchParams.get("redirect") || searchParams.get("callbackUrl");
      if (redirectParam && redirectParam.startsWith("/") && !redirectParam.startsWith("//") && redirectParam !== "/dashboard") {
        router.replace(redirectParam);
      } else {
        if (settings.startupPage === "timetable") {
          router.replace("/timetable");
        } else if (settings.startupPage === "attendance") {
          router.replace("/attendance");
        } else {
          let lastPage = typeof window !== "undefined" ? localStorage.getItem("last_opened_page") : null;
          if (lastPage && lastPage.startsWith("/") && lastPage !== "/dashboard") {
            router.replace(lastPage);
          } else {
            router.replace("/attendance");
          }
        }
      }
    }
  }, [isLoading, isAuthenticated, ready, settings.startupPage, searchParams, router]);

  if (!ready || isLoading || isAuthenticated) return <SplashScreen />;
  return <>{children}</>;
}

export default function App({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<SplashScreen />}>
      <PublicLayoutContent>{children}</PublicLayoutContent>
    </Suspense>
  );
}