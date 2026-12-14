import { BarChart3 } from "lucide-react";
import type { SubjectStatistics } from "@/types/internals";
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
  onClose: () => void;
}

export const formatMark = (value: number | null) => (value === null ? "—" : value.toFixed(2));

export function SubjectStatisticsDialog({ subject, onClose }: SubjectStatisticsDialogProps) {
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

        {subject.complete ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Overall average</p>
              <p className="mt-1 font-semibold">
                {formatMark(subject.average)} / {formatMark(subject.averageMax)}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Highest in this group</p>
              <p className="mt-1 font-semibold">{formatMark(subject.highest)}</p>
            </div>
            <div className="rounded-lg border p-3">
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
            {subject.components.map((component) => (
              <div
                key={component.name}
                className="flex flex-col gap-2 rounded-lg border bg-muted/20 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-medium">{component.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {component.studentCount}/{subject.participantCount} students have this score
                  </p>
                </div>
                <div className="text-sm sm:text-right">
                  <p className="font-medium">
                    Average {formatMark(component.convertedAverage)} / {formatMark(component.convertedAverageMax)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Conducted {formatMark(component.conductedAverage)} /{" "}
                    {formatMark(component.conductedAverageMax)}
                    {" · "}High {formatMark(component.highest)}
                    {" · "}Low {formatMark(component.lowest)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No assessment scores have been shared yet.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
