import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown, ArrowRight, ArrowUpRight, BarChart3, BookOpen, Building2, Calculator, CalendarDays,
  CalendarRange, ChartNoAxesCombined, CheckCheck, FileClock, Files, Github, GraduationCap,
  ListChecks, MessageSquare, Settings2, Smartphone, UserRound, Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Aurora from "./Aurora";
import PortalPreview from "./PortalPreview";

const features = [
  {
    title: "Plan your day",
    links: [
      { label: "Attendance & projections", href: "/attendance", icon: ListChecks },
      { label: "Mark attendance", href: "/markattendance", icon: CheckCheck },
      { label: "Weekly timetable", href: "/timetable", icon: CalendarRange },
      { label: "Academic calendar", href: "/calender", icon: CalendarDays },
      { label: "Vacant classrooms", href: "/vacant", icon: Building2 },
    ],
  },
  {
    title: "Track your grades",
    links: [
      { label: "Internal marks", href: "/exams/internals", icon: BarChart3 },
      { label: "Compare internals", href: "/internals-comparison", icon: ChartNoAxesCombined },
      { label: "Past internals", href: "/exams/past-internals", icon: FileClock },
      { label: "Semester results", href: "/exams/semester-results", icon: GraduationCap },
      { label: "CGPA calculator", href: "/cgpa-calculator", icon: Calculator },
    ],
  },
  {
    title: "Explore campus",
    links: [
      { label: "Notes & past papers", href: "/resources", icon: Files },
      { label: "Subjects", href: "/subjects", icon: BookOpen },
      { label: "Faculty & staff", href: "/faculty", icon: Users },
      { label: "Course feedback", href: "/feedback", icon: MessageSquare },
      { label: "Student profile", href: "/profile", icon: UserRound },
    ],
  },
];

const links = [
  { label: "Mobile apps", href: "/apps", icon: Smartphone, text: "Get SRMAPI for Android or iOS." },
  { label: "Your accounts", href: "/settings", icon: Settings2, text: "Switch between up to ten saved accounts." },
  { label: "Open source", href: "/github", icon: Github, text: "Read the code or contribute on GitHub." },
];

export default function Index() {
  return (
    <div className="min-h-screen overflow-clip bg-[#03060d] text-white antialiased">
      <header className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-10">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <Image src="/icons/192x192.png" alt="" width={32} height={32} className="rounded-[9px]" priority />
          SRMAPI
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-[13px] font-medium text-slate-300 sm:gap-9">
          <a href="#features" className="hidden hover:text-white sm:block">Features</a>
          <Link href="/faculty" className="hidden hover:text-white sm:block">Faculty</Link>
          <Link href="/apps" className="hidden hover:text-white min-[370px]:block">Apps</Link>
          <Link href="/github" className="hover:text-white">GitHub</Link>
          <Link href="/login" className="rounded-full border border-white/20 bg-white/[0.07] px-4 py-2 text-white transition hover:bg-white/15">Login</Link>
        </nav>
      </header>

      <main>
        <section className="relative isolate mx-auto px-4 pt-16 sm:pt-20 lg:pt-24">
          <div className="absolute inset-x-0 top-[190px] -z-10 h-[330px] sm:top-[185px] sm:h-[490px] lg:top-[180px] lg:h-[540px]">
            <Aurora />
          </div>
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-[clamp(2.85rem,7.5vw,6.5rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
              Your semester,<br />
              <span className="bg-gradient-to-r from-[#c6eaff] via-[#8dbfff] to-[#969bff] bg-clip-text pb-2 text-transparent">simplified.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-[26em] text-balance text-base leading-relaxed tracking-[-0.015em] text-slate-300 sm:text-xl">
              Attendance, timetables and grades in one place for SRM AP students.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-4 sm:gap-x-8">
              <Button asChild className="h-12 rounded-full bg-white px-4 text-sm sm:px-6 sm:text-[15px] font-semibold text-black hover:bg-blue-100">
                <Link href="/login">Open portal <ArrowRight /></Link>
              </Button>
              <a href="#features" className="group flex items-center gap-1.5 text-[13px] font-medium sm:gap-2 sm:text-sm hover:text-blue-200">
                Explore features <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" />
              </a>
            </div>
          </div>
          <div className="mt-14 sm:mt-[72px]">
            <PortalPreview />
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-32">
          <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">All your tools.</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3 lg:gap-16">
            {features.map(({ title, links }) => (
              <div key={title}>
                <h3 className="mb-4 text-xl font-medium tracking-tight">{title}</h3>
                {links.map(({ label, href, icon: Icon }) => (
                  <Link key={href} href={href} prefetch={false} className="group flex items-center gap-3 border-t border-white/10 py-4 text-sm text-slate-300 hover:text-white">
                    <Icon className="size-[18px] text-blue-300" strokeWidth={1.6} />{label}
                    <ArrowUpRight className="ml-auto size-4 text-slate-500 transition-colors group-hover:text-white" />
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {links.map(({ label, text, href, icon: Icon }) => (
              <Link key={href} href={href} className="group rounded-3xl border border-white/10 bg-gradient-to-br from-[#121a2a] to-[#090d17] p-6 transition-colors hover:border-blue-300/50">
                <div className="mb-6 flex justify-between">
                  <Icon className="size-6 text-blue-200" />
                  <ArrowUpRight className="size-5 text-slate-400 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                </div>
                <h3 className="text-xl font-semibold tracking-tight">{label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-5 border-t border-white/10 px-6 py-9 text-sm text-slate-400 sm:px-10">
        <p>SRMAPI is independent of SRM University AP.</p>
        <div className="flex gap-6">
          <Link href="/aboutus" className="hover:text-white">About</Link>
          <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white">Terms</Link>
        </div>
      </footer>
    </div>
  );
}
