import PageBreadcrumb from "@/components/utils/PageBreadcrumb";
import { pageMetadata } from "@/config/metadata";

const path = "/exams/semester-results";
export const metadata = pageMetadata(path);

export default function SemesterResultsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageBreadcrumb path={path} />
      {children}
    </>
  );
}
