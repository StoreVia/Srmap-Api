import { pageMetadata } from "@/config/metadata";

export const metadata = pageMetadata("/admin/captcha");

export default function CaptchaAdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
