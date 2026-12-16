import { pageMetadata } from "@/config/metadata";

export const metadata = pageMetadata("/forgot");

export default function ForgotLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}