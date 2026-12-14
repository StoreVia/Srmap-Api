import { useEffect, useState } from "react";
import { ALL_DAYS, TIME_SLOTS, parseSubject, parseTime } from "@/shared/utils/timetable";
import type { TimetableEntry } from "@/types/context/studentContext";

function currentMinute() {
  return Math.floor(Date.now() / 60000);
}

export function useCurrentClass(timetable: TimetableEntry[], names: Record<string, string>) {
  const [minute, setMinute] = useState(currentMinute);

  useEffect(() => {
    const timer = setTimeout(() => setMinute(currentMinute()), (minute + 1) * 60000 - Date.now());
    return () => clearTimeout(timer);
  }, [minute]);

  const now = new Date(minute * 60000);
  const currentDay = ALL_DAYS[now.getDay()];
  const minsNow = now.getHours() * 60 + now.getMinutes();
  const row = timetable.find(entry => entry.day === currentDay);

  const classes = TIME_SLOTS.flatMap((timeSlot, i) => {
    const { code, venue } = parseSubject(row?.subjects[i] || "");
    if (!code) return [];
    const [startsAt, endsAt] = timeSlot.split("-").map(parseTime);
    return [{ code, name: names[code], venue, timeSlot, startsAt, endsAt }];
  });

  return {
    ongoingClass: classes.find(lesson => lesson.startsAt <= minsNow && minsNow < lesson.endsAt),
    upcomingClass: classes.find(lesson => lesson.startsAt > minsNow),
  };
}
