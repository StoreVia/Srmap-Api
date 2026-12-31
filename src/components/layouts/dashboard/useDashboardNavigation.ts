import { useState, useEffect, useMemo, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { MenuItem } from "./types";
import routePrefetch from "@/config/route-prefetch.json";
import { List, Clock3, Calendar, Video, ListChecks, Building, FileSpreadsheet, Folder, Calculator, CalendarDays, Library, User, Settings, Users, Shield, Gamepad2, GraduationCap, BarChart3, Smartphone } from "lucide-react";

export function useDashboardNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin } = useAuth();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    const baseMenu: MenuItem[] = [
      { title: "Resources", group: "Campus", shortTitle: "Files", path: "/resources", icon: Folder },
      { title: "Attendance Details", shortTitle: "Attendance", path: "/attendance", icon: List },
      { title: "Hourly Attendance", shortTitle: "Hourly", path: "/hourly-attendance", icon: Clock3 },
      { title: "Timetable", shortTitle: "Timetable", path: "/timetable", icon: Calendar },
      { title: "Mark Attendance", shortTitle: "Mark Code", path: "/markattendance", icon: ListChecks },
      { title: "Vacant Rooms", shortTitle: "Rooms", path: "/vacant", icon: Building },
      {
        title: "Exams", group: "Academics",
        shortTitle: "Exam",
        path: "/exams",
        icon: FileSpreadsheet,
        subItems: [
          { title: "Internals", path: "/exams/internals" },
          { title: "Past Internals", path: "/exams/past-internals" },
          { title: "Semester Results", path: "/exams/semester-results" },
        ],
      },
      { title: "Internals Comparison", shortTitle: "Compare", path: "/internals-comparison", icon: BarChart3 },
      { title: "CGPA Calculator", shortTitle: "CGPA", path: "/cgpa-calculator", icon: Calculator },
      { title: "Academic Calendar", shortTitle: "Calendar", path: "/calender", icon: CalendarDays },
      { title: "Subjects", shortTitle: "Subjects", path: "/subjects", icon: Library },
      { title: "Mobile Apps", group: "More", shortTitle: "Apps", path: "/apps", icon: Smartphone },
      { title: "Profile", shortTitle: "Profile", path: "/profile", icon: User },
      { title: "Faculty & Staff", shortTitle: "Faculty", path: "/faculty", icon: GraduationCap },
      { title: "Settings", shortTitle: "Settings", path: "/settings", icon: Settings },
      {
        title: "About & GitHub",
        shortTitle: "About",
        path: "/aboutus",
        icon: Users,
        subItems: [
          { title: "About Us", path: "/aboutus" },
          { title: "GitHub", path: "/github" },
        ],
      },
    ];

    const menu = [...baseMenu];
    if (isAdmin) {
      menu.push({
        title: "Admin Panel",
        shortTitle: "Admin",
        path: "/admin",
        icon: Shield,
        subItems: [
          { title: "Admin", path: "/admin" },
          { title: "Resource Admin", path: "/admin/resources" },
          { title: "Faculty Admin", path: "/admin/faculty" },
          { title: "US Admin", path: "/admin/us" },
          { title: "Captcha Admin", path: "/admin/captcha" },
        ],
      });

    }
    setMenuItems(menu);
  }, [isAdmin]);

  useEffect(() => {
    if (menuItems.length > 0) {
      menuItems.forEach((item) => {
        if (routePrefetch[item.path as keyof typeof routePrefetch]) router.prefetch(item.path);
        if (item.subItems) {
          item.subItems.forEach((sub) => {
            if (routePrefetch[sub.path as keyof typeof routePrefetch]) router.prefetch(sub.path);
          });
        }
      });
    }
  }, [menuItems, router]);

  const isActive = useCallback(
    (path: string) => pathname === path,
    [pathname]
  );

  const isSubPathActive = useCallback(
    (basePath: string) => {
      if (pathname === basePath) return true;
      if (basePath === "/admin") {
        return pathname === basePath;
      }
      return pathname.startsWith(basePath + "/");
    },
    [pathname]
  );

  const currentTitle = useMemo(() => {
    for (const item of menuItems) {
      if (item.subItems) {
        const subItemMatch = item.subItems.find((subItem) => isActive(subItem.path));
        if (subItemMatch) return subItemMatch.title;
      }
    }
    const exactMatch = menuItems.find((item) => isActive(item.path));
    if (exactMatch) return exactMatch.title;
    const subPathMatch = menuItems.find(
      (item) => pathname.startsWith(item.path + "/")
    );
    if (subPathMatch) return subPathMatch.title;
    if (pathname === "/feedback") return "Feedback";
    return "SRMAPI";
  }, [menuItems, pathname, isActive]);

  return {
    menuItems,
    pathname,
    isActive,
    isSubPathActive,
    currentTitle,
  };
}
