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
      "Almost every page talks directly to the student portal at student.srmap.edu.in, with no Srmapi server in between. We never receive your password. Four pages, Files, Compare, Vacant Rooms and Faculty, use the Srmapi server at srmapi.mrpan.in and are described below.",
      "Compare, Vacant Rooms, Faculty, Files, home screen widgets, the calendar download and the version check are part of the versions after 1.1.1. Version 1.1.1 and older versions do not have them and contact only the student portal and Google Analytics.",
      "Your registration number and password are sent only to the student portal, over an encrypted connection, when you sign in and when the portal ends your session and the app signs you in again. The login CAPTCHA is read on your phone. Attendance codes, feedback and password recovery details that you submit also go only to the student portal.",
    ],
  },
  {
    title: "Comparing internal marks",
    paragraphs: [
      "Compare is optional. Each time you open it, the app tells you that it will contact the Srmapi server and sends nothing until you tap Continue.",
      "The app then sends your current portal session, not your password. The server uses it to read your profile, registered subjects and internal marks from the student portal, and does not store the session. While the page stays open, the app checks your marks on the student portal, and sends the session again only when they have changed or your access has ended. It stores your registration number, semester, program and section, when and how often you used Compare, your course codes, and your internal marks with their assessment names. The marks are stored under a code derived from your registration number.",
      "Signed-in students see averages, highest and lowest marks and the number of students for a course or section, never names or registration numbers. A group can have a single contributor, so someone in a small group may be able to work out your marks.",
      "The temporary access token for Compare is deleted when you leave the page. If the phone cannot reach the server at that moment, the token expires within 15 minutes. Deleting it does not sign you out of the student portal or the Srmapi website.",
    ],
  },
  {
    title: "Finding vacant rooms",
    paragraphs: [
      "Vacant Rooms is optional and works the same way: nothing is sent until you tap Continue, and then the app sends your current portal session, not your password. The server uses it once to read your profile and timetable, and does not store the session. It stores your registration number, and when and how often you used the page.",
      "It stores your timetable separately, with its subjects, teachers and rooms and your institution, program, semester, section and specialization, but without your name or registration number. Free rooms and teachers’ public timetables are worked out from these timetables. In a small group, a set of classes may still point to one person.",
    ],
  },
  {
    title: "Rating and commenting on faculty",
    paragraphs: [
      "Faculty is optional. Each time you open it, nothing is sent until you tap Continue, and then the app sends your current portal session, not your password. The server reads your profile and the other details of that session to check that you are a student, keeps none of them, and does not store the session. It keeps your registration number with a temporary access that is deleted when you leave the page or ends within 15 minutes. To show your own faculty, the app sends the names of the teachers in your timetable, and they are not saved.",
      "Comments, replies and votes are saved with a random alias and a code made from a random secret on your phone, not with your name or registration number. While you post, the server does check your access, which is tied to your registration number, but it does not save that with the post. Anyone can read comments and replies, also on the website without signing in, and someone may recognise you from what you write. You cannot edit or delete a post in the app. If you clear the app or remove your account from the phone, the server no longer recognises your earlier posts as yours.",
      "A rating is different. It is saved with your registration number, your four scores and the time, so you can change it later. Other students see only the averages, but when a faculty member has a single rating, the average is that rating.",
      "When you report a comment, the server saves the comment, the reason and a code that does not name you. The text of the comment and the reason are sent to the team’s private Discord channel, and the team can remove the comment.",
    ],
  },
  {
    title: "Files, calendar and updates",
    paragraphs: [
      "Files asks the Srmapi server for the list of question papers and notes. It sends the year, course and subject or the search words you choose, without your name, registration number or session. When you open or download a file, the app gets it from the site that hosts it, such as Google Drive, and keeps a temporary copy in its private storage. A file you download is saved in the Downloads folder of your phone.",
      "The app downloads the academic calendar and checks for a new version on GitHub. As with any website, these servers can see your IP address.",
    ],
  },
  {
    title: "What is kept on your phone",
    paragraphs: [
      "Your registration number, password, portal session, saved accounts and the random secret for faculty posts are kept in the secure storage of your phone. Anyone with access to your unlocked phone may be able to use a saved account.",
      "The pages you open, such as attendance, timetable, marks, results, profile and photo, are saved in the private storage of the app so they open quickly and work without internet. An attendance copy is also saved for each day the app loads it. None of this is included in Android backups.",
      "If you add a home screen widget on Android, a copy of your timetable, subjects and attendance is kept for it, and anyone who sees your home screen can read it. Marks are never shown on a widget. Logging out clears the widgets.",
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
      "These steps leave your university records unchanged. If you used Compare or Vacant Rooms, the record on the Srmapi server stays until you delete it. Sign in at srmapi.mrpan.in, open Settings, then Delete Account, or email srmapi.dev@gmail.com. A shared timetable and your faculty comments are not linked to you, so they stay until the team removes them. Deleting the account does not remove your faculty ratings. Email us to remove them.",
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
      updated="2026-12-30"
      sections={sections}
    />
  );
}
