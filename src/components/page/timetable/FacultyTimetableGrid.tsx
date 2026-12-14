"use client";
import { ScheduleGrid } from "./ScheduleGrid";
import { FacultyTimetableSlotEntry } from "@/types/faculty";

interface FacultyTimetableGridProps {
  schedule?: Record<string, Record<string, FacultyTimetableSlotEntry[]>>;
  onPeriodClick?: (entry: FacultyTimetableSlotEntry, day: string, timeSlot: string) => void;
}

export function FacultyTimetableGrid({ schedule = {}, onPeriodClick }: FacultyTimetableGridProps) {
  return (
    <ScheduleGrid
      getLessons={(day, slotIdx) => {
        const rawEntries = schedule[day]?.[slotIdx] || [];

        const groupedMap = new Map<string, FacultyTimetableSlotEntry>();
        for (const ent of rawEntries) {
          const key = `${ent.code}-${ent.venue || ""}`;
          if (groupedMap.has(key)) {
            const existing = groupedMap.get(key)!;
            if (ent.section && !existing.section.split(",").map(s => s.trim()).includes(ent.section)) {
              existing.section = existing.section ? `${existing.section}, ${ent.section}` : ent.section;
            }
          } else {
            groupedMap.set(key, { ...ent });
          }
        }
        return Array.from(groupedMap.values(), entry => ({
          ...entry,
          onSelect: onPeriodClick && (time => onPeriodClick(entry, day, time)),
        }));
      }}
    />
  );
}
