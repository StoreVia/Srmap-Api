import type { Metadata } from "next";

export const siteUrl = new URL("https://srmapi.mrpan.in");
export const siteName = "SRMAPI";
export const preview = { width: 600, height: 200 };

const pages = {
  "/": [
    "SRMAPI | Student Portal for SRM AP",
    "Check attendance, timetables, marks and grades in one student portal.",
  ],
  "/login": ["Student Login", "Sign in with your SRM AP student portal credentials."],
  "/forgot": ["Forgot Password", "Reset your SRM AP student portal password."],
  "/aboutus": ["About Us", "Learn about SRMAPI, an independent portal built by SRM AP students."],
  "/apps": ["Apps & Tools", "Find SRMAPI downloads and installation instructions for Android and iOS."],
  "/github": ["GitHub & Open Source", "Explore the SRMAPI source code, repositories and contributors."],
  "/privacy": [
    "Website Privacy Policy",
    "How SRMAPI handles accounts, academic records, public posts and deletion.",
  ],
  "/privacy/mobile": [
    "Mobile App Privacy Policy",
    "How the SRMAPI app handles sign-in, academic records and analytics.",
  ],
  "/terms": ["Terms and Conditions", "Read the terms for using SRMAPI and its academic tools."],
  "/attendance": ["Attendance Tracker", "Check attendance by subject and plan for upcoming classes."],
  "/hourly-attendance": ["Hourly Attendance", "View your attendance by date and class period."],
  "/markattendance": ["Mark Attendance", "Enter your class attendance code and check today’s attendance."],
  "/timetable": [
    "Timetable & Class Schedule",
    "Check class times, rooms and faculty details for your weekly schedule.",
  ],
  "/vacant": ["Vacant Rooms", "Find available classrooms and labs at SRM AP."],
  "/faculty": [
    "Faculty & Staff Directory",
    "Find SRM AP faculty and staff, office locations, ratings and reviews.",
  ],
  "/feedback": ["Faculty Feedback", "Submit faculty feedback for your SRM AP courses."],
  "/resources": [
    "Study Resources & Notes",
    "Find lecture notes, syllabi and previous exam papers for SRM AP courses.",
  ],
  "/subjects": ["My Subjects", "View course codes, credits and faculty for this semester."],
  "/calender": ["Academic Calendar", "Check SRM AP semester dates, holidays and exams."],
  "/cgpa-calculator": ["CGPA & SGPA Calculator", "Calculate your SGPA and CGPA using course credits and grades."],
  "/exams/internals": ["Internal Exam Marks", "Check your internal marks and assessment scores by subject."],
  "/exams/past-internals": ["Past Internal Marks", "View your internal marks from previous semesters."],
  "/exams/semester-results": ["Semester Results", "Check your semester results, course grades and SGPA."],
  "/internals-comparison": [
    "Internals Comparison",
    "Compare internal assessment averages across campus and sections.",
  ],
  "/profile": ["My Profile", "View your SRM AP student profile and registration details."],
  "/settings": ["Settings", "Manage saved accounts and portal preferences."],
  "/admin": ["Admin Panel", "Manage SRMAPI portal settings."],
  "/admin/captcha": ["CAPTCHA Admin", "Manage portal CAPTCHA settings."],
  "/admin/faculty": ["Faculty Admin", "Manage faculty profiles and timetables."],
  "/admin/resources": ["Resource Admin", "Manage study resources."],
};

export type PagePath = keyof typeof pages;
const excluded = new Set<PagePath>(["/profile", "/settings", "/internals-comparison", "/hourly-attendance"]);

export function isIndexable(path: PagePath) {
  return !path.startsWith("/admin") && !excluded.has(path);
}

export const pagePaths = Object.keys(pages) as PagePath[];

export function pageMetadata(path: PagePath): Metadata {
  const [title, description] = pages[path];
  const url = new URL(path, siteUrl).href;
  const alt = "SRMAPI logo";

  return {
    title: { absolute: path === "/" ? title : `${title} | ${siteName}` },
    description,
    alternates: { canonical: url },
    ...(!isIndexable(path) && { robots: { index: false, follow: false } }),
    openGraph: {
      title,
      description,
      url,
      siteName,
      locale: "en_IN",
      type: "website",
      images: [{ url: new URL("/share/preview.png", siteUrl), ...preview, type: "image/png", alt }],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [{ url: new URL("/icons/512x512.png", siteUrl), alt }],
    },
  };
}

const navigation: PagePath[] = [
  "/cgpa-calculator",
  "/attendance",
  "/timetable",
  "/exams/internals",
  "/resources",
  "/aboutus",
];

export const siteSchema = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    alternateName: ["SRMAP API", "Srmapi"],
    url: siteUrl.href,
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "SRMAPI Key Features",
    itemListElement: navigation.map((path, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: pages[path][0],
      url: new URL(path, siteUrl).href,
    })),
  },
];

export function breadcrumb(path: PagePath) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl.href },
      { "@type": "ListItem", position: 2, name: pages[path][0], item: new URL(path, siteUrl).href },
    ],
  };
}
