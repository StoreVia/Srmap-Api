import type { Metadata } from "next";
import PolicyPage from "@/components/page/legal/PolicyPage";

export const metadata: Metadata = {
  title: "Mobile App Privacy Policy",
  description: "How the SRMAPI app handles university sign-in, saved accounts, academic records and analytics.",
  alternates: {
    canonical: "https://srmapi.mrpan.in/privacy/mobile",
  },
  openGraph: {
    title: "Mobile App Privacy Policy | SRMAP API",
    description: "How the SRMAPI app handles university sign-in, saved accounts, academic records and analytics.",
    url: "https://srmapi.mrpan.in/privacy/mobile",
  },
};

const sections = [
  {
    title: "How the app accesses university records",
    paragraphs: [
      "The app sends your registration number and password directly to the SRM AP student portal and processes the login CAPTCHA on your device. It uses the resulting university session to retrieve your academic information. When you use password recovery, the app submits the registration number, verification code and new password to the university.",
      "Depending on the screen you open, the app retrieves profile information, attendance, subjects, timetables, internal marks, semester results and grades. When you submit an attendance code, the app sends it with the session to the university. Check the official portal for the final record.",
    ],
  },
  {
    title: "Saved accounts and device storage",
    paragraphs: [
      "The app uses your device’s secure storage for saved usernames and passwords, session details, a cached registration number and navigation preferences. Saved accounts let you switch accounts or sign in again. Anyone with access to your unlocked device may be able to use a saved account.",
      "Signing out clears the active login details. Saved accounts and some preferences can remain. Remove saved entries from the account list and clear the app’s local data before giving someone else your device. These steps leave your university records unchanged.",
    ],
  },
  {
    title: "Usage analytics",
    paragraphs: [
      "In app versions with Google Analytics for Firebase enabled, the app sends screen views and feature events to Google. Events can include sign-ins, sign-outs, tabs opened, password reset outcomes and attendance submission outcomes. Google can receive app and device information and an app installation identifier.",
      "In those versions, the app can send your registration number as an analytics user ID, a user property and part of tab selection events. This can link activity to you. Signing out or removing a saved account does not erase events already sent to Google.",
    ],
  },
  {
    title: "Website features and deletion",
    paragraphs: [
      "The website handles sign-in, storage and internal marks comparisons separately. If you also use the website, its privacy policy explains automatic marks collection and public discussions. Opening this policy in a browser also loads the website’s analytics.",
      "Use Settings → Delete Account on the website to remove your website account and its individual comparison records. This does not remove saved accounts on your phone. Report app issues to the team below. Direct requests to correct official records to SRM AP.",
    ],
  },
  {
    title: "Students under 18",
    paragraphs: [
      "Students under 18 can use the app. Contact the university for academic concerns and the team below for app issues.",
    ],
  },
];

export default function MobilePrivacyPage() {
  return (
    <PolicyPage
      path="/privacy/mobile"
      summary="This policy covers the native SRMAPI app operated by the SRMAPI Team in India. If you use the website in a mobile browser, the website privacy policy applies."
      sections={sections}
    />
  );
}
