import PageBreadcrumb from "@/components/utils/PageBreadcrumb";
import { pageMetadata } from "@/config/metadata";

const path = "/subjects";
export const metadata = pageMetadata(path);

export default function SubjectsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageBreadcrumb path={path} />
      {children}
    </>
  );
}
