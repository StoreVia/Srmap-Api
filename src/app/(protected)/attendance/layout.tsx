import PageBreadcrumb from "@/components/utils/PageBreadcrumb";
import { pageMetadata } from "@/config/metadata";

const path = "/attendance";
export const metadata = pageMetadata(path);

export default function AttendanceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageBreadcrumb path={path} />
      {children}
    </>
  );
}
