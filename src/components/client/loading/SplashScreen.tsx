import Image from "next/image";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="portal-backdrop flex flex-col items-center justify-center gap-4">
      <Image
        src="/icons/192x192.png"
        alt="Loading"
        width={64}
        height={64}
        priority
        className="rounded-2xl"
      />
      <Loader2 className="h-5 w-5 animate-spin text-blue-300" />
    </div>
  );
}