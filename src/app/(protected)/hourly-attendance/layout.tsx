import { pageMetadata } from "@/config/metadata";

export const metadata = pageMetadata("/hourly-attendance");

export default function HourlyAttendanceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
