import { BarChart3 } from "lucide-react";
import type { MySubjectMarks, SubjectStatistics } from "@/types/internals";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogWindowClose,
} from "@/components/ui/dialog";

interface SubjectStatisticsDialogProps {
  subject: SubjectStatistics;
  mine?: MySubjectMarks;
  onClose: () => void;
}

export const formatMark = (value: number | null) => (value === null ? "—" : value.toFixed(2));

export function SubjectStatisticsDialog({ subject, mine, onClose }: SubjectStatisticsDialogProps) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogWindowClose />
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 shrink-0" />
            <span>{subject.code}</span>
          </DialogTitle>
          <DialogDescription>{subject.name} · Component averages for this comparison</DialogDescription>
        </DialogHeader>

        {mine?.obtained != null && (
          <div className="rounded-lg border border-primary/50 bg-primary/5 p-3">
            <p className="text-xs text-muted-foreground">Your marks</p>
            <p className="mt-1 font-semibold">
              {formatMark(mine.obtained)} / {formatMark(mine.max)}
            </p>
          </div>
        )}

        {subject.complete ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-foreground/15 p-3">
              <p className="text-xs text-muted-foreground">Overall average</p>
              <p className="mt-1 font-semibold">
                {formatMark(subject.average)} / {formatMark(subject.averageMax)}
              </p>
            </div>
            <div className="rounded-lg border border-foreground/15 p-3">
              <p className="text-xs text-muted-foreground">Highest in this group</p>
              <p className="mt-1 font-semibold">{formatMark(subject.highest)}</p>
            </div>
            <div className="rounded-lg border border-foreground/15 p-3">
              <p className="text-xs text-muted-foreground">Lowest in this group</p>
              <p className="mt-1 font-semibold">{formatMark(subject.lowest)}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Totals appear once every tracked student in this course has shared a score for every component.
          </p>
        )}

        {subject.components.length > 0 ? (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Component averages</h3>
            {subject.components.map((component) => {
              const own = mine?.components.find(
                (item) => item.name.trim().toUpperCase() === component.name.trim().toUpperCase(),
              );
              return (
                <div
                  key={component.name}
                  className="flex flex-col gap-2 rounded-lg border border-foreground/15 bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-medium">{component.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {component.studentCount}/{subject.participantCount} students have this score
                    </p>
                  </div>
                  <div className="text-sm sm:text-right">
                    <p className="font-semibold text-primary">
                      Average {formatMark(component.convertedAverage)} / {formatMark(component.convertedAverageMax)}
                    </p>
                    {own?.obtained != null && (
                      <p className="font-semibold">
                        You {formatMark(own.obtained)} / {formatMark(own.max)}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      <span className="whitespace-nowrap">
                        Conducted {formatMark(component.conductedAverage)} / {formatMark(component.conductedAverageMax)}
                      </span>
                      {" · "}
                      <span className="whitespace-nowrap">High {formatMark(component.highest)}</span>
                      {" · "}
                      <span className="whitespace-nowrap">Low {formatMark(component.lowest)}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No assessment scores have been shared yet.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
