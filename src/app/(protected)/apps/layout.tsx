import PageBreadcrumb from "@/components/utils/PageBreadcrumb";
import { pageMetadata } from "@/config/metadata";

const path = "/apps";
export const metadata = pageMetadata(path);

export default function AppsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageBreadcrumb path={path} />
      {children}
    </>
  );
}
