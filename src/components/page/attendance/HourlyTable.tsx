import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/shared/utils/functions";
import type { HourlyAttendance } from "@/types/hourlyAttendance";

const statuses = new Map([
  ["P", { label: "Present", color: "bg-emerald-400/10 text-emerald-300" }],
  ["A", { label: "Absent", color: "bg-rose-400/15 text-rose-300" }],
  ["OD", { label: "On duty", color: "bg-cyan-400/15 text-cyan-200" }],
  ["ML", { label: "Medical leave", color: "bg-violet-400/15 text-violet-200" }],
  ["CL", { label: "Casual leave", color: "bg-blue-400/15 text-blue-200" }],
  ["DA", { label: "Disciplinary action", color: "bg-orange-400/15 text-orange-200" }],
  ["LA", { label: "Late", color: "bg-amber-400/15 text-amber-200" }],
]);

const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });

function Period({ code }: { code: string | null }) {
  if (!code)
    return (
      <span aria-label="Unmarked" className="text-muted-foreground/70">
        –
      </span>
    );
  const status = statuses.get(code);
  return (
    <span
      title={status?.label ?? code}
      aria-label={status?.label ?? code}
      className={cn(
        "inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-1 text-xs font-semibold max-[359px]:h-6 max-[359px]:min-w-5 max-[359px]:px-0.5 sm:min-w-10",
        status?.color ?? "bg-white/10 text-foreground",
      )}
    >
      {code}
    </span>
  );
}

export function HourlyTable({ report }: { report: HourlyAttendance }) {
  const [month, setMonth] = useState("all");
  const [status, setStatus] = useState("all");
  const months = Array.from(new Set(report.days.map((day) => day.date.slice(0, 7))));
  const codes = new Set(report.days.flatMap((day) => day.periods));
  const selectedMonth = months.includes(month) ? month : "all";
  const selectedStatus = codes.has(status) ? status : "all";
  const days = report.days.filter(
    (day) =>
      (selectedMonth === "all" || day.date.startsWith(selectedMonth)) &&
      (selectedStatus === "all" || day.periods.includes(selectedStatus)),
  );

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
        <h3 className="font-semibold tracking-tight">
          Daily record{" "}
          <span className="ml-1 text-sm font-normal text-muted-foreground max-[359px]:hidden">
            {days.length} {days.length === 1 ? "day" : "days"}
          </span>
        </h3>
        <Select value={selectedMonth} onValueChange={setMonth}>
          <SelectTrigger aria-label="Filter by month" className="h-9 w-auto gap-3 rounded-full text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All months</SelectItem>
            {months.map((key) => (
              <SelectItem key={key} value={key}>
                {monthLabel.format(new Date(key + "-01"))}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div
        className="flex flex-wrap items-center gap-2 px-4 pb-4 text-xs sm:px-6"
        role="group"
        aria-label="Filter days by status"
      >
        {Array.from(
          statuses,
          ([code, item]) =>
            codes.has(code) && (
              <button
                key={code}
                aria-pressed={selectedStatus === code}
                onClick={() => setStatus(selectedStatus === code ? "all" : code)}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-full px-3 transition hover:brightness-125 aria-pressed:ring-1 aria-pressed:ring-current",
                  item.color,
                )}
              >
                <strong>{code}</strong> {item.label}
              </button>
            ),
        )}
        <span className="px-1 text-muted-foreground">– Unmarked</span>
      </div>
      {days.length ? (
        <div
          key={selectedMonth + selectedStatus}
          tabIndex={0}
          role="region"
          aria-label="Attendance by period"
          className="max-h-[60dvh] overflow-auto border-t"
        >
          <table className="w-full border-separate border-spacing-0 text-center text-sm">
            <caption className="sr-only">Hourly attendance, newest dates first</caption>
            <thead>
              <tr>
                {["Date", ...report.periods].map((label, index) => (
                  <th
                    key={index}
                    scope="col"
                    className={cn(
                      "sticky top-0 z-10 h-10 min-w-8 border-b bg-card px-1 max-[359px]:min-w-6 max-[359px]:px-0.5 text-xs font-medium text-muted-foreground",
                      index === 0 && "left-0 z-20 w-[18%] pl-3 text-left max-[359px]:pl-2 sm:w-[16%] sm:pl-6",
                    )}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map(({ date, periods }, row) => (
                <tr key={date + row} className="hover:bg-white/[0.025]">
                  <th
                    scope="row"
                    className="sticky left-0 whitespace-nowrap border-b border-white/5 bg-card py-2 pl-3 pr-2 text-left text-xs font-medium max-[359px]:pl-2 max-[359px]:pr-1 sm:pl-6 sm:text-sm"
                  >
                    <time dateTime={date} title={date}>
                      {dayLabel.format(new Date(date))}
                    </time>
                    <span className="block text-xs font-normal text-muted-foreground sm:ml-2 sm:inline">
                      {weekday.format(new Date(date))}
                    </span>
                  </th>
                  {periods.map((code, index) => (
                    <td key={index} className="border-b border-white/5 px-0.5 py-2">
                      <Period code={code} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="border-t px-4 py-8 text-center text-sm text-muted-foreground">
          No days match these filters.
        </p>
      )}
    </Card>
  );
}
