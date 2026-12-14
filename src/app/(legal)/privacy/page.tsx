import type { Metadata } from "next";
import PolicyPage, { passwordProtection } from "@/components/page/legal/PolicyPage";

export const metadata: Metadata = {
  title: "Website Privacy Policy",
  description: "How SRMAPI handles sign-in, academic records, automatic marks comparisons, public posts, sharing and account deletion.",
  alternates: {
    canonical: "https://srmapi.mrpan.in/privacy",
  },
  openGraph: {
    title: "Website Privacy Policy | SRMAP API",
    description: "How SRMAPI handles sign-in, academic records, automatic marks comparisons, public posts, sharing and account deletion.",
    url: "https://srmapi.mrpan.in/privacy",
  },
};

const sections = [
  {
    title: "Signing in and resetting your password",
    highlight: passwordProtection,
    paragraphs: [
      "SRM AP has not authorized SRMAPI’s automated access. You can use the university portal directly if you do not want SRMAPI to handle your credentials or collect your marks.",
      "You can read the faculty directory and public discussions without signing in. To access student features, you send your registration number and SRM AP password to the SRMAPI server. It handles login, including the portal’s CAPTCHA, and uses your university session to request information or submit actions on your behalf.",
      "The website saves a signed access token in your browser and sends it with authenticated requests. The token contains your registration number and password in readable form. Anyone who obtains it could read your password. Use a trusted device, remove saved accounts from shared browsers and never send a token or a screenshot of it to support.",
      "If you use Forgot Password, SRMAPI passes your registration number, reset code and new password to the university portal to complete the reset.",
    ],
  },
  {
    title: "Academic records and saved sessions",
    paragraphs: [
      "The dashboard retrieves your name, registration number, photograph, institution, program, section, semester and other profile fields the portal supplies, which can include date of birth and gender. It also retrieves courses, instructors, rooms, timetables, attendance, marks, grades and credits. These records support the dashboard, attendance history, exam views and grade calculations.",
      "You can save up to ten accounts in this browser. It stores session details, a local copy of academic data and preferences. The website also caches pages and assets. Logout removes the active account and switches to another saved account if available. Logout All removes every saved account from this browser. Preferences and cached files can remain. Clear site data on each device to remove local copies.",
      "The account record also includes your registration number, session time, selected settings, semester, program and section.",
      "When live data is unavailable, the website can show an older copy. Attendance codes and any course feedback you submit through the portal tools go to SRM AP. Those submissions are separate from public faculty comments.",
    ],
  },
  {
    title: "Automatic collection of internal marks",
    highlight: "Your dashboard cache is encrypted with your password. Separate comparison scores are stored outside that encryption.",
    paragraphs: [
      "A successful live dashboard refresh can fetch your internal assessments in the background, even if you never open Internals Comparison. Opening or refreshing internal marks also updates the comparison records. There is no separate opt-in or switch to turn off this collection.",
      "SRMAPI stores individual scores, maximum marks, assessment names, course codes and names, semester, program, section and update times. The server reads the individual scores to calculate group statistics. It uses a code derived from your registration number and a secret key to match updates and delete your records.",
      "Signed-in students can see course and assessment statistics across their semester and for sections in their program. These include participant counts, averages, highest and lowest scores. A score summary needs at least two contributors. Whole-course totals also require complete results from every tracked student in that course.",
      "The comparison page omits names and registration numbers. In a small group, someone who knows another score may still be able to infer yours.",
    ],
  },
  {
    title: "Timetables and the faculty directory",
    paragraphs: [
      "When timetable collection is enabled, SRMAPI stores distinct timetables with course, instructor, classroom, institution, program, semester, section and specialization details. The stored timetable omits the student’s name and registration number. A particular combination of classes may still identify a small group.",
      "These schedules help estimate vacant classrooms and build faculty timetables. The public directory displays staff and faculty details from university pages, including names, photos, departments, office locations, professional contact details and profile information where available. Faculty timetables are also public.",
    ],
  },
  {
    title: "Ratings, comments and votes",
    paragraphs: [
      "A faculty rating is saved with your registration number, the faculty member, your category scores and timestamps so you can view and edit it. The directory displays rating summaries. Ratings are separate from discussion posts.",
      "Anyone can read comments and replies, including their text, random aliases, dates, reply counts and vote totals. You must sign in to post or vote. A random alias does not prevent someone from recognizing you from what you write.",
      "The browser stores random identifiers. The server stores derived codes to recognize a browser’s top-level comment on a faculty profile and its votes. Clearing browser storage can reset that recognition. You cannot edit or delete a published comment or reply through the discussion screen.",
    ],
  },
  {
    title: "Google Analytics, Cloudflare and Discord",
    paragraphs: [
      "We use Google Analytics to understand visits and page use. Google can receive page URLs, browser and device information, and identifiers stored in cookies. Your browser settings let you restrict cookies or clear existing site data.",
      "Cloudflare Turnstile checks requests such as sign-ins. SRMAPI sends the verification response and, when available, your IP address to Cloudflare. The separate CAPTCHA service records IP addresses, request counts, timestamps and block status for access management.",
      "Settings → Report an Issue sends your registration number, any email you provide, the report category, message and time to the team through Discord. The deletion process also sends your registration number and the reason you entered to Discord. Keep credentials and sensitive records out of these messages.",
    ],
  },
  {
    title: "How long we keep information",
    paragraphs: [
      "Except where a feature has a specific expiry or limit, SRMAPI has no fixed deletion schedule. Account and comparison records remain until you delete the account or the team removes them. Other records, including timetables, ratings, discussions, votes and access controls, can remain until the team removes them.",
      "The SRMAPI Team does not maintain separate server log archives or backups. This does not cover the IP counts, access records and reports described above or records that service providers keep under their own policies.",
    ],
  },
  {
    title: "Viewing and deleting your account",
    paragraphs: [
      "Settings → View Database Record shows your main account record. The separate comparison and faculty records do not appear in this view.",
      "To delete your website account, open Settings → Delete Account, enter a reason and confirm. This removes the main account record and your individual comparison records. The affected comparison summaries are discarded and recalculated when requested. Your university account and official records stay with SRM AP.",
      "Account deletion does not automatically remove separate timetables, ratings, comments, replies, votes, reports, access restrictions or records held by external services. Clear site data on your other devices as well.",
    ],
  },
  {
    title: "Students under 18",
    paragraphs: [
      "Students under 18 can use SRMAPI. For concerns about official student records, contact the university. For an issue with SRMAPI itself, use the contact below.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <PolicyPage
      path="/privacy"
      summary="The SRMAPI Team operates this independent student portal in India. This policy covers the website and its APIs. The mobile app handles sign-in differently and has its own privacy policy."
      sections={sections}
    />
  );
}
