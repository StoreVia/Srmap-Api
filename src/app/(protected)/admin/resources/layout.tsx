import { pageMetadata } from "@/config/metadata";

export const metadata = pageMetadata("/admin/resources");

export default function ResourcesAdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
