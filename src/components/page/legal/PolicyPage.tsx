import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export const passwordProtection =
  "SRMAPI encrypts your dashboard cache, university session ID and up to ten attendance history snapshots on the server. Decryption requires a key derived from your password. The website’s server uses the password in your access token to derive that key.";

const policies = {
  "/privacy": "Website Privacy Policy",
  "/privacy/mobile": "Mobile App Privacy Policy",
  "/terms": "Terms and Conditions",
};

interface PolicyPageProps {
  path: keyof typeof policies;
  summary: string;
  updated?: string;
  sections: {
    title: string;
    highlight?: string;
    paragraphs: string[];
  }[];
}

export default function PolicyPage({ path, summary, updated = "2026-12-14", sections }: PolicyPageProps) {
  return (
    <article className="mx-auto w-full max-w-3xl select-text space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <header className="space-y-4">
        <nav
          aria-label="SRMAPI policies"
          className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-primary print:hidden"
        >
          <Link href="/" className="hover:underline">
            Home
          </Link>
          {Object.entries(policies).map(
            ([href, title]) =>
              href !== path && (
                <Link key={href} href={href} className="hover:underline">
                  {title}
                </Link>
              ),
          )}
        </nav>
        <h1 className="text-3xl font-bold tracking-tight">{policies[path]}</h1>
        <p className="text-sm text-muted-foreground">
          SRMAPI Team, India · Updated <time dateTime={updated}>{new Date(updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
        </p>
        <p className="leading-7">{summary}</p>
      </header>

      {sections.map(({ title, highlight, paragraphs }) => (
        <section key={title} className="space-y-3 border-t pt-6">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          {highlight && (
            <p className="border-l-2 border-blue-400 pl-4 leading-7 text-blue-100">
              <strong className="font-medium">{highlight}</strong>
            </p>
          )}
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="break-words text-[0.95rem] leading-7 text-foreground/90">
              {paragraph}
            </p>
          ))}
        </section>
      ))}

      <Card id="contact" className="scroll-mt-24 bg-muted/30">
        <CardContent className="space-y-3 pt-6">
          <h2 className="text-xl font-semibold">Where to get help</h2>
          <p className="text-sm leading-6">
            Contact SRM AP through the{" "}
            <a
              className="text-primary underline underline-offset-4"
              href="https://student.srmap.edu.in/srmapstudentcorner/StudentLoginPage"
            >
              official student portal
            </a>{" "}
            for corrections to academic records, attendance disputes and university complaints.
          </p>
          <p className="text-sm leading-6">
            For SRMAPI bugs, issues or suggestions, use Settings → Report an Issue on the website or email{" "}
            <a
              className="break-all font-medium text-primary underline underline-offset-4"
              href="mailto:srmap.api@gmail.com"
            >
              srmap.api@gmail.com
            </a>
            . For a privacy or content issue on SRMAPI, identify the page and describe the problem. Leave out
            passwords, one-time codes, access tokens and private academic records.
          </p>
        </CardContent>
      </Card>
    </article>
  );
}
