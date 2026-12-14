import { useCallback, useEffect, useRef, useState } from "react";
import { extractErrorMessage } from "@/shared/utils/functions";
import API from "@/lib/api/axiosClient";
import type { InternalsComparisonScope, InternalsStatisticsResult } from "@/types/internals";

const SYNC_ERROR = "Could not update your marks. Showing the latest available comparison.";

export function useInternalsComparison(sessionId: string) {
  const [data, setData] = useState<InternalsStatisticsResult | null>(null);
  const [request, setRequest] = useState<InternalsComparisonScope>({ scope: "campus" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState("");
  const statsRequest = useRef<AbortController | null>(null);
  const syncRequest = useRef<AbortController | null>(null);
  const current = useRef(request);

  const load = useCallback(async (next: InternalsComparisonScope, { refresh = false, quiet = false } = {}) => {
    statsRequest.current?.abort();
    const controller = new AbortController();
    statsRequest.current = controller;
    const { signal } = controller;
    current.current = next;
    setRequest(next);
    if (!quiet) setLoading(true);
    setError("");

    try {
      const response = await API.post<{ statistics: InternalsStatisticsResult }>(
        "/srmapi/exams/internals/statistics",
        { ...next, refresh },
        { signal },
      );
      if (!signal.aborted) setData(response.data.statistics);
    } catch (error) {
      if (!signal.aborted) setError(extractErrorMessage(error));
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  // Fetches the student's latest marks without blocking the cached comparison.
  const syncMarks = useCallback(async () => {
    syncRequest.current?.abort();
    const controller = new AbortController();
    syncRequest.current = controller;
    const { signal } = controller;
    setSyncing(true);
    setSyncError("");
    try {
      const result = await API.post("/srmapi/exams/internals", { sessionId }, { signal });
      const synced = result.data.success && result.data.statisticsSynced !== false;
      if (!synced && !signal.aborted) setSyncError(SYNC_ERROR);
      return synced;
    } catch {
      if (!signal.aborted) setSyncError(SYNC_ERROR);
      return false;
    } finally {
      if (!signal.aborted) setSyncing(false);
    }
  }, [sessionId]);

  useEffect(() => {
    void load({ scope: "campus" });
    void syncMarks().then((synced) => {
      if (synced) void load(current.current, { quiet: true });
    });
    return () => {
      statsRequest.current?.abort();
      syncRequest.current?.abort();
    };
  }, [load, syncMarks]);

  return {
    data,
    request,
    loading,
    error,
    syncing,
    syncError,
    choose: (next: InternalsComparisonScope) => load(next),
    refresh: async () => {
      setLoading(true);
      await syncMarks();
      await load(current.current, { refresh: true });
    },
  };
}
