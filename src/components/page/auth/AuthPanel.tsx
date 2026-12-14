import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import Aurora from "@/components/page/index/Aurora";

export function AuthPanel({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="portal-backdrop relative isolate grid grid-rows-[1fr_auto_1fr]">
      <header className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-5 sm:px-10">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <Image src="/icons/192x192.png" alt="" width={32} height={32} priority className="rounded-[9px]" />
          SRMAPI
        </Link>
        <Link href="/" className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10">
          <ArrowLeft className="size-4" /> Home
        </Link>
      </header>
      <main className="relative grid min-w-0 place-items-center px-3 py-4">
        <div className="absolute inset-x-0 top-1/2 -z-10 overflow-clip h-[min(70dvh,560px)] [mask-image:linear-gradient(transparent,black_18%,black_78%,transparent)] -translate-y-1/2">
          <Aurora />
        </div>
        <section className="w-full min-w-0 max-w-[444px] rounded-[28px] border border-white/15 bg-card shadow-2xl">
          <div className="px-4 py-8 sm:p-10">
            <h1 className="text-[2rem] font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">{title}</h1>
            <p className="mb-7 mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
            {children}
          </div>
        </section>
      </main>
      <footer className="flex flex-wrap justify-center gap-6 self-end px-5 py-7 text-sm text-muted-foreground">
        <Link className="hover:text-white" href="/privacy">Privacy Policy</Link>
        <Link className="hover:text-white" href="/terms">Terms and Conditions</Link>
      </footer>
    </div>
  );
}
