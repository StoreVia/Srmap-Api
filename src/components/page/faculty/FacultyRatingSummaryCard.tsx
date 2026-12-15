import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SubCard } from "@/components/ui/sub-card";
import type { FacultyRatingSummary } from "@/types/faculty";

const CATEGORIES = [
  ["Teaching", "teachingAvg"],
  ["Exams", "examsAvg"],
  ["Correction", "correctionAvg"],
  ["Marks", "marksAvg"],
] as const;

export function FacultyRatingSummaryCard({
  summary,
  onRate,
}: {
  summary?: FacultyRatingSummary;
  onRate: () => void;
}) {
  if (!summary?.totalRatings) {
    return (
      <SubCard className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">No ratings yet. Be the first to rate.</p>
        <Button size="sm" onClick={onRate}>
          Rate
        </Button>
      </SubCard>
    );
  }

  return (
    <SubCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex items-center justify-between gap-4 sm:w-32 sm:flex-col sm:items-start">
        <div>
          <p className="flex items-center gap-2 text-3xl font-bold tabular-nums">
            {summary.overallAvg}
            <Star className="h-6 w-6 fill-amber-500 text-amber-500" />
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {summary.totalRatings} rating{summary.totalRatings === 1 ? "" : "s"}
          </p>
        </div>
        <Button size="sm" onClick={onRate}>
          Rate
        </Button>
      </div>
      <dl className="flex-1 space-y-2.5">
        {CATEGORIES.map(([label, key]) => (
          <div key={key} className="flex items-center gap-3 text-sm">
            <dt className="w-20 shrink-0 text-muted-foreground">{label}</dt>
            <Progress value={summary[key] * 20} aria-hidden="true" />
            <dd className="w-8 shrink-0 text-right font-semibold tabular-nums">{summary[key]}</dd>
          </div>
        ))}
      </dl>
    </SubCard>
  );
}
