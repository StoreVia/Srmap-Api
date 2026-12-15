"use client";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogWindowClose } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatFacultyName } from "@/shared/utils/faculty";
import type { FacultyItem } from "@/types/faculty";
import { FacultyAbout } from "./FacultyAbout";
import { FacultyAvatar } from "./FacultyAvatar";
import { FacultyCommentsPanel } from "./FacultyComments";
import { FacultyRatingSummaryCard } from "./FacultyRatingSummaryCard";
import { FacultyTimetable } from "./FacultyTimetable";

interface ProfileProps {
  faculty: FacultyItem;
  onRateClick: (faculty: FacultyItem) => void;
  onCommentCountChange?: (count: number) => void;
}

// Timetable is last: it also has its own page.
const TABS = ["Reviews", "About", "Timetable"] as const;

function FacultyProfile({ faculty, onRateClick, onCommentCountChange }: ProfileProps) {
  const [tab, setTab] = useState<string>("Reviews");
  // A tab loads when first opened and then stays mounted, so drafts and loaded data survive switching.
  const [visited, setVisited] = useState<string[]>(["Reviews"]);
  const name = formatFacultyName(faculty.name);
  const slug = faculty.slug || faculty._id || "";

  const content = {
    Reviews: (
      <div className="space-y-6">
        <FacultyRatingSummaryCard summary={faculty.ratingSummary} onRate={() => onRateClick(faculty)} />
        <section className="space-y-3">
          <h3 className="font-semibold">Comments</h3>
          <FacultyCommentsPanel slug={slug} onCountChange={onCommentCountChange} />
        </section>
      </div>
    ),
    About: <FacultyAbout faculty={faculty} />,
    Timetable: <FacultyTimetable slug={slug} />,
  };

  return (
    <Tabs
      value={tab}
      onValueChange={(next) => {
        setTab(next);
        setVisited((current) => (current.includes(next) ? current : [...current, next]));
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <DialogHeader className="space-y-4 border-b p-4 text-left sm:p-6 sm:pb-4">
        <div className="flex items-center gap-4 pr-8">
          <FacultyAvatar name={name} imageUrl={faculty.imageUrl} zoomable className="h-16 w-16" />
          <div className="min-w-0">
            <DialogTitle className="text-lg leading-snug sm:text-xl">{name}</DialogTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              {[faculty.designation, faculty.departments?.join(", ")].filter(Boolean).join(" · ")}
            </p>
            {faculty.officeLocation && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" /> {faculty.officeLocation}
              </p>
            )}
          </div>
        </div>
        <DialogWindowClose />
        <TabsList className="grid w-full grid-cols-3">
          {TABS.map((value) => (
            <TabsTrigger key={value} value={value}>
              {value}
            </TabsTrigger>
          ))}
        </TabsList>
      </DialogHeader>
      {TABS.map((value) => (
        <TabsContent
          key={value}
          value={value}
          forceMount
          className="mt-0 min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 data-[state=inactive]:hidden sm:p-6"
        >
          {visited.includes(value) && content[value]}
        </TabsContent>
      ))}
    </Tabs>
  );
}

interface FacultyDetailModalProps extends Omit<ProfileProps, "faculty"> {
  faculty: FacultyItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FacultyDetailModal({ faculty, open, onOpenChange, ...props }: FacultyDetailModalProps) {
  if (!faculty) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[90dvh] max-w-3xl flex-col gap-0 overflow-hidden p-0 sm:h-[85dvh] sm:p-0">
        <FacultyProfile key={faculty.slug || faculty._id} faculty={faculty} {...props} />
      </DialogContent>
    </Dialog>
  );
}
