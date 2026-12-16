import PageBreadcrumb from "@/components/utils/PageBreadcrumb";
import { pageMetadata } from "@/config/metadata";

const path = "/faculty";
export const metadata = pageMetadata(path);

export default function FacultyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageBreadcrumb path={path} />
      {children}
    </>
  );
}
