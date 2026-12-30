"use client";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/utils/useToast";
import API from "@/lib/api/axiosClient";
import { extractErrorMessage } from "@/shared/utils/functions";
import type { CommentReport } from "@/types/facultyComments";

export function FacultyReports() {
  const [reports, setReports] = useState<CommentReport[]>([]);
  const [removing, setRemoving] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const showError = (error: unknown) => toast({ title: "Reported comments", description: extractErrorMessage(error), variant: "destructive" });

  const load = useCallback(() => API.get("/admin/faculty/reports").then((response) => setReports(response.data.data ?? [])).catch(showError), []);
  useEffect(() => void load(), [load]);

  const handle = async (id: string, action: "remove" | "keep") => {
    setBusy(true);
    try {
      await API.post("/admin/faculty/reports", { id, action });
      await load();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
      setRemoving(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Reported comments ({reports.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {reports.length === 0 && <p className="text-sm text-muted-foreground">No comments are reported.</p>}
        {reports.map((report) => (
          <div key={report.id} className="space-y-2 rounded-lg border p-3 text-sm">
            <p className="text-xs text-muted-foreground">
              {report.facultySlug} | {report.targetType} | {report.count} {report.count === 1 ? "report" : "reports"} | {report.reasons.join(", ")}
            </p>
            <p className="whitespace-pre-wrap break-words">{report.content}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={busy} onClick={() => handle(report.id, "keep")}>Keep</Button>
              <Button size="sm" variant="destructive" disabled={busy} onClick={() => (removing === report.id ? handle(report.id, "remove") : setRemoving(report.id))}>
                {removing === report.id ? "Remove permanently" : "Remove"}
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}