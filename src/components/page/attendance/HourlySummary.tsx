import { Card } from "@/components/ui/card";
import { cn } from "@/shared/utils/functions";
import type { HourlyAttendance } from "@/types/hourlyAttendance";

export function HourlySummary({ summary }: { summary: HourlyAttendance["summary"] }) {
  const { percentage, workingDays, totalHours, present, absent } = summary;
  const level =
    percentage === null || totalHours === 0
      ? null
      : percentage < 60
        ? "Must improve"
        : percentage < 80
          ? "Should improve"
          : "Satisfactory";
  const stats = [
    { label: "Working days", compact: "Days", value: workingDays },
    { label: "Total hours", compact: "Hours", value: totalHours },
    { label: "Present", value: present, color: "text-emerald-300" },
    { label: "Absent", value: absent, color: "text-rose-300" },
  ];
  const breakdown = [
    { label: "Leave", value: summary.leave },
    { label: "Casual leave", value: summary.CL },
    { label: "Medical leave", value: summary.ML },
    { label: "On duty", value: summary.OD },
    { label: "Disciplinary action", value: summary.DA },
    { label: "Late", value: summary.LA },
  ].filter(({ value }) => value !== null);

  return (
    <Card className="px-4 sm:px-6">
      <div className="flex flex-col gap-5 py-5 lg:flex-row lg:items-center lg:gap-10">
        <div className="flex shrink-0 items-center gap-4">
          <div
            className="grid size-20 place-items-center rounded-full"
            style={{ background: `conic-gradient(#86baff ${percentage ?? 0}%, #ffffff14 0)` }}
          >
            <span className="grid size-[70px] place-items-center rounded-full bg-card font-semibold tracking-tight tabular-nums">
              {percentage === null ? "—" : percentage + "%"}
            </span>
          </div>
          <div>
            <h3 className="font-semibold tracking-tight">Overall attendance</h3>
            {level && <p className="mt-1 text-sm text-muted-foreground">{level}</p>}
          </div>
        </div>
        <dl className="grid flex-1 grid-cols-4 gap-2">
          {stats.map(({ label, compact, value, color }) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">
                <span className="sm:hidden" title={label}>
                  {compact ?? label}
                </span>
                <span className="hidden sm:inline">{label}</span>
              </dt>
              <dd className={cn("mt-1 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums", color)}>
                {value ?? "—"}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {(breakdown.length > 0 || summary.calculation) && (
        <details className="border-t py-3 text-xs">
          <summary className="cursor-pointer font-medium text-muted-foreground hover:text-foreground">
            Absences and calculation
          </summary>
          <dl className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
            {breakdown.map(({ label, value }) => (
              <div key={label} className="flex items-center gap-1.5">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            The portal includes leave, on-duty hours, late arrivals and disciplinary action in the absent count. It
            reports the overall percentage separately.
          </p>
          {summary.calculation && (
            <p className="mt-2 whitespace-pre-line break-words leading-relaxed text-muted-foreground">
              {summary.calculation}
            </p>
          )}
        </details>
      )}
    </Card>
  );
}
