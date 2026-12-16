import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import API from "@/lib/api/axiosClient";
import { extractErrorMessage } from "@/shared/utils/functions";
import type { HourlyAttendance } from "@/types/hourlyAttendance";

export function useHourlyAttendance(sessionId: string) {
  const [report, setReport] = useState<HourlyAttendance | null>(null);
  const [loading, setLoading] = useState(true);
  const [expired, setExpired] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setLoading(true);
      setError("");
      setExpired(false);
      try {
        const { data } = await API.post<{ report: HourlyAttendance }>(
          "/srmapi/attendance/hourly",
          { sessionId },
          { signal },
        );
        if (!data.report) throw new Error("No attendance report was returned.");
        if (!signal.aborted) setReport(data.report);
      } catch (error) {
        if (signal.aborted) return;
        if (isAxiosError(error) && error.response?.data?.sessionExpired) {
          setReport(null);
          setExpired(true);
        } else {
          setError(extractErrorMessage(error));
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [sessionId, revision]);

  return { report, loading, expired, error, refresh: () => setRevision((value) => value + 1) };
}
