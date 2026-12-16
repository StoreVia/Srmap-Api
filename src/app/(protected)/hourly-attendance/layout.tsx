import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hourly Attendance",
  description: "View your attendance by date and class period.",
  robots: { index: false, follow: false },
};

export default function HourlyAttendanceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
