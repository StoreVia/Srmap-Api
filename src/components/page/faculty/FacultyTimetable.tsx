"use client";
import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { MapPin } from "lucide-react";
import API from "@/lib/api/axiosClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogWindowClose,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { FacultyTimetableGrid } from "@/components/page/timetable/FacultyTimetableGrid";
import type { FacultyTimetableRecord, FacultyTimetableSlotEntry } from "@/types/faculty";

interface Period {
  entry: FacultyTimetableSlotEntry;
  day: string;
  time: string;
}

export function FacultyTimetable({ slug }: { slug: string }) {
  const [record, setRecord] = useState<FacultyTimetableRecord | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const [period, setPeriod] = useState<Period | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    API.get(`/faculty/timetables?slug=${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((response) => {
        setRecord(response.data?.data || null);
        setStatus("ready");
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        // 404 means this person has no timetable, which isn't a failure.
        setStatus(isAxiosError(error) && error.response?.status === 404 ? "ready" : "failed");
      });
    return () => controller.abort();
  }, [slug, attempt]);

  if (status === "loading") return <Skeleton className="h-64 rounded-2xl" role="status" aria-label="Loading timetable" />;
  if (status === "failed")
    return (
      <Button variant="outline" onClick={() => setAttempt((value) => value + 1)}>
        Couldn&apos;t load the timetable. Retry
      </Button>
    );
  if (!record?.schedule || !Object.keys(record.schedule).length)
    return <p className="text-sm text-muted-foreground">No teaching timetable found for this semester.</p>;

  return (
    <>
      <FacultyTimetableGrid
        schedule={record.schedule}
        onPeriodClick={(entry, day, time) => setPeriod({ entry, day, time })}
      />
      <Dialog open={!!period} onOpenChange={(open) => !open && setPeriod(null)}>
        {period && (
          <DialogContent className="max-w-md">
            <DialogHeader className="pr-6 text-left">
              <DialogTitle className="leading-snug">{period.entry.name || period.entry.code}</DialogTitle>
              <DialogDescription>
                {period.entry.code} · {period.day} · {period.time}
              </DialogDescription>
            </DialogHeader>
            <DialogWindowClose />
            <div className="space-y-3 text-sm">
              {period.entry.venue && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" /> {period.entry.venue}
                </p>
              )}
              {period.entry.section && (
                <div className="flex flex-wrap gap-1.5">
                  {period.entry.section.split(",").map((section) => (
                    <Badge key={section} variant="outline">
                      Section {section.trim()}
                    </Badge>
                  ))}
                </div>
              )}
              {(period.entry.program || period.entry.semester) && (
                <p className="text-muted-foreground">
                  {[period.entry.program, period.entry.semester].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
