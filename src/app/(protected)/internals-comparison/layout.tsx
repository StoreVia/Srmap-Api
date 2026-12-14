import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Internals Comparison",
  description: "Compare internal assessment averages across campus and sections.",
  alternates: {
    canonical: "https://srmapi.mrpan.in/internals-comparison",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function InternalsComparisonLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
