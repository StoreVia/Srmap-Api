import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AndroidLogo, AppleLogo, PlayStoreLogo } from "@/components/icons/AppLogos";
import { iosDownloadUrl, playStoreUrl } from "@/config/apps";
import SideloadSteps from "./SideloadSteps";

const cardClass = "rounded-3xl border border-white/10 bg-gradient-to-br from-[#121a2a] to-[#090d17] p-6 sm:p-8";

const MobileApps = () => (
  <section id="apps" className="mx-auto max-w-6xl px-6 pt-20 sm:px-10 sm:pt-32">
    <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">Mobile apps.</h2>
    <div className="mt-12 grid items-start gap-4 md:grid-cols-2">
      <div className={cardClass}>
        <AndroidLogo className="size-8 text-blue-200" />
        <h3 className="mt-6 text-xl font-semibold tracking-tight">Android</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">Install SRMAPI from Google Play.</p>
        <Button asChild className="mt-6 h-12 w-full bg-white font-semibold text-black hover:bg-blue-100">
          <a href={playStoreUrl} target="_blank" rel="noopener noreferrer"><PlayStoreLogo />Get it on Google Play</a>
        </Button>
      </div>
      <div className={cardClass}>
        <AppleLogo className="size-8 text-blue-200" />
        <h3 className="mt-6 text-xl font-semibold tracking-tight">iOS / iPhone</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">Download the latest IPA and install it with Sideloadly.</p>
        <Button asChild variant="outline" className="mt-6 h-12 w-full">
          <a href={iosDownloadUrl} target="_blank" rel="noopener noreferrer">Download latest IPA</a>
        </Button>
        <details className="group mt-5 text-slate-300">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium hover:text-white [&::-webkit-details-marker]:hidden">
            Installation steps
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-4">
            <SideloadSteps />
          </div>
        </details>
      </div>
    </div>
  </section>
);

export default MobileApps;