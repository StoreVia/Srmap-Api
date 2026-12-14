"use client";

import type { CSSProperties } from "react";
import { ALL_DAYS, TIME_SLOTS, WEEK_DAYS, formatCourseName } from "@/shared/utils/timetable";
import { cn } from "@/shared/utils/functions";
import styles from "@/css/pages/timetable/Schedule.module.css";

interface Lesson {
  code: string;
  name?: string;
  venue?: string;
  section?: string;
  onSelect?: (time: string) => void;
}

interface ScheduleGridProps {
  minimal?: boolean;
  getLessons: (day: string, index: number) => Lesson[];
  currentSlot?: string;
}

const colors = [
  "130 191 255", "188 166 255", "106 219 196", "249 191 125",
  "246 156 193", "143 212 240", "181 216 133", "243 155 145",
];

function ScheduleSlot({ lesson, color, day, time, minimal, current }: {
  lesson: Lesson;
  color: string;
  day: string;
  time: string;
  minimal?: boolean;
  current: boolean;
}) {
  const { code, name, venue, section, onSelect } = lesson;
  const description = [day, time, code, name, venue, section && `Section ${section}`].filter(Boolean).join(" · ");

  return (
    <button
      type="button"
      disabled={!onSelect}
      onClick={() => onSelect?.(time)}
      aria-current={current ? "time" : undefined}
      aria-label={description}
      title={description}
      style={{ "--course": color } as CSSProperties}
      className={styles.lesson}
    >
      <span className={styles.details}>
        <span className={styles.code}>{code}</span>
        {venue && <span className={styles.venue}>{venue}</span>}
      </span>
      {!minimal && name && <span className={styles.name}>{formatCourseName(name)}</span>}
      {section && <span className={styles.section}>Sec {section}</span>}
    </button>
  );
}

export function ScheduleGrid({ minimal, getLessons, currentSlot }: ScheduleGridProps) {
  const today = ALL_DAYS[new Date().getDay()];
  const week = WEEK_DAYS.map(day => TIME_SLOTS.map((_, index) => getLessons(day, index)));
  const codes = new Set(week.flat(2).map(lesson => lesson.code));
  const palette = new Map(Array.from(codes, (code, i) => [code, colors[i % colors.length]]));

  return (
    <div className={styles.schedule}>
      <table aria-label="Class schedule" className={cn(styles.table, minimal && styles.minimal)}>
        <thead>
          <tr>
            <th scope="col">Day</th>
            {TIME_SLOTS.map(time => {
              const [start, end] = time.split("-");
              return (
                <th scope="col" key={time} aria-label={time} title={time}>
                  {start}<span className={styles.end}>{end}</span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {WEEK_DAYS.map((day, row) => (
            <tr key={day}>
              <th scope="row" aria-label={day} aria-current={today === day ? "date" : undefined}>
                {day.slice(0, 3)}
              </th>
              {week[row].map((lessons, index) => (
                <td key={index}>
                  {lessons.length ? (
                    <div className={styles.slots}>
                      {lessons.map(lesson => (
                        <ScheduleSlot
                          key={`${lesson.code}-${lesson.venue}`}
                          lesson={lesson}
                          color={palette.get(lesson.code)!}
                          day={day}
                          time={TIME_SLOTS[index]}
                          current={today === day && currentSlot === TIME_SLOTS[index]}
                          minimal={minimal}
                        />
                      ))}
                    </div>
                  ) : <span className={styles.free}>Free</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
