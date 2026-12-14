import type { Metadata } from "next";
import PolicyPage, { passwordProtection } from "@/components/page/legal/PolicyPage";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Read the terms for SRMAPI, including automated portal access, academic tools, public discussions and study materials.",
  alternates: {
    canonical: "https://srmapi.mrpan.in/terms",
  },
  openGraph: {
    title: "Terms and Conditions | SRMAP API",
    description: "Read the terms for SRMAPI, including automated portal access, academic tools, public discussions and study materials.",
    url: "https://srmapi.mrpan.in/terms",
  },
};

const sections = [
  {
    title: "Using the service",
    paragraphs: [
      "By using SRMAPI, you agree to these terms. If you disagree, do not use the service. You can use the university’s official student portal directly. The website and mobile privacy policies explain how each version handles your information.",
      "Students under 18 may use SRMAPI. University rules and any permissions required for your use still apply.",
    ],
  },
  {
    title: "Your account and university access",
    highlight: passwordProtection,
    paragraphs: [
      "Use only your own account and only features you are permitted to use. A successful SRMAPI sign-in does not establish that the university allows a particular action. If a university rule or instructor’s direction conflicts with an SRMAPI feature, follow that rule or direction.",
      "SRM AP has not authorized SRMAPI’s automated login, attendance submissions or collection of marks. You use these functions at your own risk.",
      "When you sign in, SRMAPI uses your credentials to automate the university login, including CAPTCHA processing, and to access your student session. It can renew sessions and refresh data automatically. The website handles credentials on its server. The native app signs in directly with the university.",
      "Protect your device, password, saved accounts, verification codes and session tokens. Never share them. If you suspect someone has obtained access, change your password through the official student portal and contact university support.",
    ],
  },
  {
    title: "Attendance, feedback and academic records",
    paragraphs: [
      "Submit an attendance code only for yourself, when present and when your instructor permits this method. Do not share codes, mark attendance for someone else or use the service to avoid attendance requirements. Review feedback and selected subjects before submitting them to the university.",
      "SRMAPI can display cached or incomplete data. A success message, calculation or simulation is not an official university record. Check submissions, grades, attendance and deadlines in the official portal. Direct requests to correct official records to the university.",
    ],
  },
  {
    title: "Marks comparisons and campus tools",
    paragraphs: [
      "The website automatically retrieves internal marks during live dashboard and marks refreshes. It stores scores for campus and section comparisons even if you do not open the comparison page. The website privacy policy explains which records are kept and how to delete your account.",
      "Statistics cover the records available to SRMAPI. They can omit students or assessments. Do not use group statistics to identify students or publish anyone’s individual results.",
      "Faculty timetables and vacant-room estimates can be incomplete or out of date. A room shown as vacant is not a reservation or permission to enter. Follow campus access rules.",
    ],
  },
  {
    title: "Faculty ratings and public discussions",
    paragraphs: [
      "You can browse the directory and discussions without an account. Sign in to rate, post, reply or vote. Each student can edit their rating. The discussion feature limits top-level comments to one per faculty member per browser identity and prevents replies to your own comment.",
      "Base feedback on your experience. Keep it about the teaching or course. Do not post personal attacks, threats, harassment, discriminatory abuse, false allegations, impersonations, spam or identifying details about other people. Do not manipulate votes or use additional identities to evade limits.",
      "Comments and replies are public under random aliases. Readers can copy them. The discussion screen has no edit or delete control. Deleting your website account does not remove them. Ratings and posts reflect users’ views.",
    ],
  },
  {
    title: "Study materials",
    paragraphs: [
      "Upload or redistribute only material you have permission to share. Respect copyright, confidentiality and university rules for notes, exam papers and other resources.",
      "Do not share credentials, private student records, intimate material without consent, child sexual abuse material, malware, harmful scripts or other unlawful content.",
    ],
  },
  {
    title: "Service misuse and restrictions",
    paragraphs: [
      "Do not access other people’s accounts or private data, interfere with service availability, bypass access or download restrictions, run unauthorized scripts or bots, or use SRMAPI to violate university rules or applicable law.",
      "The team may restrict access, block abusive requests or suspend access to the service for violations. For an issue on SRMAPI, identify the page, the date and the specific problem when you contact the team. Direct academic or disciplinary complaints to the university.",
    ],
  },
  {
    title: "Availability and responsibility",
    paragraphs: [
      "Access depends on university systems, networks and external services. Features can change, stop working or be discontinued. SRMAPI cannot guarantee uninterrupted access, acceptance of a submission or the accuracy of an estimate.",
      "To the extent permitted by applicable law, the team limits its liability for academic consequences of service interruptions and indirect or consequential losses. These terms do not exclude rights or responsibilities that the law does not allow either party to waive.",
    ],
  },
  {
    title: "Leaving the service and changes to these terms",
    paragraphs: [
      "You can stop using SRMAPI at any time. To remove your website account, use Settings → Delete Account. Signing out, removing a saved account and deleting the website account have different effects. The privacy policies explain what remains.",
      "The date at the top identifies the latest revision. Review this page when features change.",
    ],
  },
];

export default function TermsPage() {
  return (
    <PolicyPage
      path="/terms"
      summary="The SRMAPI Team operates this student service in India. SRMAPI is independent of SRM University AP. The university controls its official portal, academic records and campus rules."
      sections={sections}
    />
  );
}
