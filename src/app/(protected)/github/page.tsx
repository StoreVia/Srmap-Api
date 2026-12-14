"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, CircleDot, GitFork, GitPullRequest, Github, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const repository = "StoreVia/Srmap-Api";
const url = `https://github.com/${repository}`;

const metrics = [
  { label: "Stars", field: "stargazers_count", href: "/stargazers", icon: Star },
  { label: "Forks", field: "forks_count", href: "/forks", icon: GitFork },
  { label: "Open issues & PRs", field: "open_issues_count", href: "/issues", icon: CircleDot },
] as const;

type RepositoryStats = Record<typeof metrics[number]["field"], number>;

const actions = [
  { label: "Browse issues", text: "Find a bug or feature request to work on.", href: "/issues", icon: CircleDot },
  { label: "Fork the project", text: "Create a copy to try your changes.", href: "/fork", icon: GitFork },
  { label: "Open a pull request", text: "Share your changes for review.", href: "/compare", icon: GitPullRequest },
];

export default function GitHubPage() {
  const { isAuthenticated } = useAuth();
  const [stats, setStats] = useState<RepositoryStats | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://api.github.com/repos/${repository}`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(setStats)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <div className={`w-full space-y-6 ${isAuthenticated ? "" : "p-4 sm:p-8 lg:p-12"}`}>
      {!isAuthenticated && (
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
          <ArrowLeft className="size-4" /> SRMAPI
        </Link>
      )}
      <section className="w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#080d17]">
        <div className="relative isolate flex flex-col-reverse items-start justify-between overflow-hidden px-6 py-9 sm:flex-row sm:items-center sm:p-12 lg:p-16">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_50%,#234888_0%,#10203e_28%,transparent_66%)]" />
          <div aria-hidden="true" className="absolute -inset-y-1/2 -right-[20%] -z-10 w-full -rotate-12 opacity-40 [background-image:radial-gradient(#9ecbff_1.2px,transparent_1.5px)] [background-size:16px_16px] [mask-image:linear-gradient(to_right,transparent_20%,black_80%)]" />
          <div className="sm:w-2/3">
            <p className="text-sm font-medium tracking-wide text-blue-200">{repository}</p>
            <h2 className="mt-5 text-balance text-[clamp(2.4rem,5vw,5.25rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
              Build SRMAPI<br /><span className="text-blue-300">with us.</span>
            </h2>
            <p className="mt-5 max-w-md text-pretty leading-relaxed text-slate-300">
              The portal is open source. Explore how it works, suggest a feature or fix something you use every day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild className="h-11 rounded-full px-5">
                <a href={url} target="_blank" rel="noreferrer">View repository <ArrowUpRight /></a>
              </Button>
              <Button asChild variant="outline" className="h-11 rounded-full border-white/20 bg-white/5 px-5">
                <a href={url + "/issues/new/choose"} target="_blank" rel="noreferrer">Open an issue <ArrowUpRight /></a>
              </Button>
            </div>
          </div>
          <Github aria-hidden="true" className="mb-6 size-14 fill-white stroke-white drop-shadow-[0_0_30px_#77b0ff99] sm:mb-0 sm:mr-[5%] sm:size-[20%]" strokeWidth={1.4} />
        </div>
        <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10">
          {metrics.map(({ label, field, href, icon: Icon }) => (
            <a key={field} href={url + href} target="_blank" rel="noreferrer" className="px-3 py-6 transition-colors hover:bg-white/5 sm:px-10 lg:px-16">
              <div className="flex min-h-8 items-center gap-2 text-xs text-slate-300 sm:min-h-0 sm:text-sm">
                <Icon className="hidden size-4 text-blue-300 sm:block" />{label}
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight tabular-nums sm:text-4xl">
                {stats?.[field]?.toLocaleString() ?? <ArrowUpRight className="size-6" aria-label="View on GitHub" />}
              </div>
            </a>
          ))}
        </div>
      </section>
      <div className="grid w-full gap-4 md:grid-cols-3">
        {actions.map(({ href, icon: Icon, label, text }) => (
          <a key={href} href={url + href} target="_blank" rel="noreferrer" className="group rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-blue-300/50 hover:bg-white/[0.05] sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <Icon className="size-6 text-blue-300" />
              <ArrowUpRight className="size-5 text-slate-400 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            </div>
            <h3 className="text-lg font-semibold tracking-tight">{label}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{text}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
