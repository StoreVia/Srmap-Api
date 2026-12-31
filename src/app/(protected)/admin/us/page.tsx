"use client";

import { useEffect, useState } from "react";
import API from "@/lib/api/axiosClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Counts = { today: number; total: number; clicks: Record<string, number> };

function CountCard({ title, count }: { title: string; count: number }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium capitalize">{title}</CardTitle>
      </CardHeader>
      <CardContent className="text-3xl font-semibold tabular-nums">
        {count.toLocaleString("en-IN")}
      </CardContent>
    </Card>
  );
}

export default function UsAdmin() {
  const [counts, setCounts] = useState<Counts>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await API.get<Counts>("/aboutus", { signal: controller.signal });
        setCounts(response.data);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void refresh();
    const timer = setInterval(refresh, 60000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">US Admin</h1>
      {failed && <p role="alert">Couldn’t refresh counts. Retrying in a minute.</p>}
      {!counts && !failed && <p role="status">Loading counts…</p>}
      {counts && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <CountCard title="Unique visitors today (IST)" count={counts.today} />
            <CountCard title="Total unique visitors" count={counts.total} />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Unique visitors who clicked a social link</h2>
            <p className="text-sm text-muted-foreground">
              Each visitor counts once per team member across all platforms, all time.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Object.entries(counts.clicks).map(([member, count]) => (
              <CountCard key={member} title={member} count={count} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
