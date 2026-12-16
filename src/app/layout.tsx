import "@/app/globals.css";
import "@/css/pages/feedback/RadioButton.css";

import { pageMetadata, siteName, siteSchema, siteUrl } from "@/config/metadata";
import { Suspense } from "react";
import ErrorFallBack from "./error";
import type { Metadata, Viewport } from "next";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/context/AuthContext";
import ErrorBoundary from "@/components/utils/ErrorBoundary";
import { StudentDataProvider } from "@/context/StudentContext";
import ServiceWorkerUpdates from "@/components/client/utils/ServiceWorkerUpdates";
import ProgressBar from "@/components/client/utils/PageProgress";
import { LocalStorageProvider } from "@/context/LocalStorageContext";
import GoogleAnalytics from "@/components/client/analytics/GoogleAnalytics";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#020817",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  ...pageMetadata("/"),
  metadataBase: siteUrl,
  referrer: "origin-when-cross-origin",
  applicationName: siteName,
  keywords: [
    "SRMAP API",
    "SRMAPI",
    "SRMAP student portal",
    "alternative portal",
    "SRM University AP",
    "CGPA Calculator",
    "Attendance Tracker",
    "SRMAP Timetable",
    "SRMAP Resources",
  ],
  authors: [{ name: "SRMAPI Team" }],
  icons: {
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
  verification: {
    google: "7jojaX5OVabW3qlu",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className="dark" lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" crossOrigin="use-credentials" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
      </head>
      <body>
        <ServiceWorkerUpdates />
        <GoogleAnalytics />
        <LocalStorageProvider>
          <AuthProvider>
            <StudentDataProvider>
              <ErrorBoundary fallback={<ErrorFallBack />}>
                <Suspense fallback={null}>
                  <ProgressBar />
                </Suspense>
                {children}
                <Toaster />
              </ErrorBoundary>
            </StudentDataProvider>
          </AuthProvider>
        </LocalStorageProvider>
      </body>
    </html>
  );
}
