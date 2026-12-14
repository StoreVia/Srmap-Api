import { useEffect, useState } from "react";
import { Clock3, CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatCountdown, formatCourseName } from "@/shared/utils/timetable";
import type { useCurrentClass } from "@/hooks/timetable/useCurrentClass";

type ClassSummaryProps = ReturnType<typeof useCurrentClass>;

function secondsToday() {
  const now = new Date();
  return now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
}

export function ClassSummary({ ongoingClass, upcomingClass }: ClassSummaryProps) {
  const [seconds, setSeconds] = useState(secondsToday);

  const active = !!(ongoingClass || upcomingClass);

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => setSeconds(secondsToday()), 1000);
    return () => clearInterval(interval);
  }, [active]);

  if (!active) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarDays className="size-4" /> No more classes today
      </div>
    );
  }

  return (
    <Card className="grid grid-cols-2 divide-x divide-white/10">
      {[
        { label: "Ongoing", lesson: ongoingClass, target: ongoingClass?.endsAt, icon: Clock3 },
        { label: "Next", lesson: upcomingClass, target: upcomingClass?.startsAt, icon: CalendarDays },
      ].map(({ label, lesson, target, icon: Icon }) => (
        <div key={label} className="min-w-0 space-y-1.5 px-3.5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-medium text-muted-foreground">
            <span className="flex items-center gap-2"><Icon className="hidden size-4 sm:block" />{label}</span>
            {target && <span className="tabular-nums text-blue-200">{formatCountdown(Math.max(0, target * 60 - seconds))}</span>}
          </div>
          <p className="text-sm font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-base">
            {lesson ? (lesson.name ? formatCourseName(lesson.name) : lesson.code) : label === "Next" ? "No more classes" : "Free period"}
          </p>
          {lesson && (
            <p className="flex flex-wrap items-center gap-x-1.5 text-xs leading-relaxed text-muted-foreground">
              <span className="hidden sm:inline">{lesson.code} ·</span>
              <span className="whitespace-nowrap">{lesson.timeSlot.replace("-", "–")}</span>
              {lesson.venue && <span className="break-words"><span className="hidden sm:inline">· </span>{lesson.venue}</span>}
            </p>
          )}
        </div>
      ))}
    </Card>
  );
}
