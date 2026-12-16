import { pageMetadata } from "@/config/metadata";

export const metadata = pageMetadata("/admin/faculty");

export default function FacultyAdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
