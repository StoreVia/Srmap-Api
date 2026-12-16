"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SessionPrompt } from "@/components/utils/SessionCard";
import { HourlySummary } from "@/components/page/attendance/HourlySummary";
import { HourlyTable } from "@/components/page/attendance/HourlyTable";
import { useSessionValidator } from "@/hooks/auth/useSessionValidator";
import { useHourlyAttendance } from "@/hooks/attendance/useHourlyAttendance";

export default function HourlyAttendancePage() {
  const { sessionValid, sessionId } = useSessionValidator();

  if (!sessionValid || !sessionId) {
    return (
      <SessionPrompt sessionOnly description="Start a session to view your attendance for each class period." />
    );
  }
  return <HourlyReport key={sessionId} sessionId={sessionId} />;
}

function HourlyReport({ sessionId }: { sessionId: string }) {
  const { report, loading, expired, error, refresh } = useHourlyAttendance(sessionId);

  if (expired) {
    return (
      <SessionPrompt
        sessionOnly
        onStarted={refresh}
        description="Your student portal session has expired. Start a new session to continue."
      />
    );
  }

  return (
    <section className="space-y-4" aria-busy={loading}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight">Attendance overview</h2>
        <Button size="sm" variant="outline" disabled={loading} onClick={refresh}>
          <RefreshCw className={loading ? "animate-spin" : ""} />
          {error ? "Retry" : "Refresh"}
        </Button>
      </div>
      {error && (
        <div role="alert" className="portal-panel flex items-center gap-3 p-4 text-sm text-rose-200">
          <AlertCircle className="size-4 shrink-0" />
          <p>
            {error} {report && "Showing the previous report."}
          </p>
        </div>
      )}
      {loading && !report && (
        <div role="status" className="space-y-4">
          <span className="sr-only">Loading hourly attendance…</span>
          <Skeleton className="h-44 rounded-3xl" />
          <Skeleton className="h-80 rounded-3xl" />
        </div>
      )}
      {report && (
        <>
          {Object.values(report.summary).some((value) => value !== null) && (
            <HourlySummary summary={report.summary} />
          )}
          {report.days.length ? (
            <HourlyTable report={report} />
          ) : (
            <p className="portal-panel p-8 text-center text-sm text-muted-foreground">
              No daily attendance records are available yet.
            </p>
          )}
        </>
      )}
    </section>
  );
}
