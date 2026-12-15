"use client";
import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/shared/utils/functions";

const FALLBACK_IMAGE = "https://www.srmap.edu.in/wp-content/uploads/2025/03/Faculty-Fallback_1.png";

interface FacultyAvatarProps {
  name: string;
  imageUrl?: string;
  className?: string;
  /** Opens the full photo when clicked. */
  zoomable?: boolean;
}

export function FacultyAvatar({ name, imageUrl, className, zoomable }: FacultyAvatarProps) {
  const [open, setOpen] = useState(false);
  const src = imageUrl || FALLBACK_IMAGE;
  const frame = cn("h-12 w-12 shrink-0 overflow-hidden rounded-full border bg-muted", className);

  if (!zoomable) return <img src={src} alt="" loading="lazy" className={cn(frame, "object-cover")} />;

  return (
    <>
      <button type="button" aria-label={`View photo of ${name}`} onClick={() => setOpen(true)} className={frame}>
        <img src={src} alt="" className="h-full w-full object-cover" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogTitle className="truncate text-center text-base">{name}</DialogTitle>
          <img src={src} alt={name} className="max-h-[70vh] w-full rounded-2xl object-contain" />
        </DialogContent>
      </Dialog>
    </>
  );
}
