import { CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScheduleGrid } from "./ScheduleGrid";
import { parseSubject } from "@/shared/utils/timetable";
import type { TimetableEntry } from "@/types/context/studentContext";

interface ClassScheduleProps {
  timetable: TimetableEntry[];
  subjectCodeToName: Record<string, string>;
  currentSlot?: string;
  viewMode?: "old" | "new";
  onViewChange?: (mode: "old" | "new") => void;
  onSelect?: (code: string, venue: string, day: string, time: string) => void;
}

export function ClassSchedule({ timetable, subjectCodeToName, currentSlot, viewMode, onViewChange, onSelect }: ClassScheduleProps) {
  const days = new Map(timetable.map(row => [row.day, row.subjects]));

  return (
    <Card className="min-w-0 bg-none">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0 px-3 pb-2 pt-3 sm:px-5 sm:pt-4">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <CalendarDays className="hidden size-5 text-blue-200 sm:block" /> Schedule
        </CardTitle>
        {onViewChange && (
          <div className="flex rounded-full bg-black/30 p-1" role="group" aria-label="Schedule detail">
            {(["old", "new"] as const).map(mode => (
              <button
                type="button"
                key={mode}
                aria-pressed={viewMode === mode}
                onClick={() => onViewChange(mode)}
                className="rounded-full px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-white aria-pressed:bg-white/15 aria-pressed:text-white sm:px-4 sm:text-sm"
              >
                {mode === "old" ? "Detailed" : "Minimal"}
              </button>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent className="px-1 pb-2 sm:px-3 sm:pb-3">
        <ScheduleGrid
          minimal={viewMode === "new"}
          currentSlot={currentSlot}
          getLessons={(day, index) => {
            const { code, venue } = parseSubject(days.get(day)?.[index] || "");
            if (!code) return [];
            return [{
              code,
              name: subjectCodeToName[code],
              venue,
              onSelect: onSelect && (time => onSelect(code, venue, day, time)),
            }];
          }}
        />
      </CardContent>
    </Card>
  );
}
