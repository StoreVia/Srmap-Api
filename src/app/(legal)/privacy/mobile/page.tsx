import { pageMetadata } from "@/config/metadata";
import PolicyPage from "@/components/page/legal/PolicyPage";

export const metadata = pageMetadata("/privacy/mobile");

const sections = [
  {
    title: "Who we are",
    paragraphs: [
      "Srmapi is an unofficial app made by students. It is not owned, run or endorsed by SRM University AP.",
    ],
  },
  {
    title: "Where your data goes",
    paragraphs: [
      "The app talks directly to the student portal at student.srmap.edu.in. There is no Srmapi server in between, so we never receive your password, marks, attendance or profile.",
      "Your registration number and password are sent only to the student portal, over an encrypted connection, when you sign in and when the portal ends your session and the app signs you in again. The login CAPTCHA is read on your phone. Attendance codes, feedback and password recovery details that you submit also go only to the student portal.",
    ],
  },
  {
    title: "What is kept on your phone",
    paragraphs: [
      "Your registration number, password, portal session and saved accounts are kept in the secure storage of your phone. Anyone with access to your unlocked phone may be able to use a saved account.",
      "The pages you open, such as attendance, timetable, marks, results, profile and photo, are saved in the private storage of the app so they open quickly and work without internet. An attendance copy is also saved for each day the app loads it. None of this is included in Android backups.",
    ],
  },
  {
    title: "Usage statistics",
    paragraphs: [
      "The app uses Google Analytics for Firebase to count which pages are opened, whether actions such as submitting an attendance code or feedback worked, and basic device details such as model, system version and country. Google gives each installation a random identifier.",
      "We do not send your registration number, name, password, marks, attendance, codes or comments to Google. Usage statistics are part of the app and have no switch. They stop when you uninstall the app.",
    ],
  },
  {
    title: "Deleting your data",
    paragraphs: [
      "In the app’s Settings you can clear the saved pages and history, or remove an account together with its password. Uninstalling the app on Android removes everything saved on the phone. On an iPhone, remove your accounts in Settings before uninstalling, because the system can keep secure storage after an app is removed.",
      "The app does not create an account with us. These steps leave your university records unchanged. For questions or requests about the app, email srmapi.dev@gmail.com.",
    ],
  },
  {
    title: "Children",
    paragraphs: [
      "The app is meant for students of SRM University AP and not for children under 13.",
    ],
  },
];

export default function MobilePrivacyPage() {
  return (
    <PolicyPage
      path="/privacy/mobile"
      summary="This policy covers the native SRMAPI app operated by the SRMAPI Team in India. If you use the website in a mobile browser, the website privacy policy applies."
      updated="2026-12-29"
      sections={sections}
    />
  );
}
