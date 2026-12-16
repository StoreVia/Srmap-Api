import { breadcrumb, type PagePath } from "@/config/metadata";

export default function PageBreadcrumb({ path }: { path: PagePath }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb(path)) }} />
  );
}
