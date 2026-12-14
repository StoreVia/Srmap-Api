"use client";
import { useToast } from "@/hooks/utils/useToast";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import API from "@/lib/api/axiosClient";
import { SessionPrompt } from "@/components/utils/SessionCard";
import { useSessionValidator } from "@/hooks/auth/useSessionValidator";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { RefreshCw, AlertCircle } from "lucide-react";
import { InternalMarksList, type ProcessedSubject } from "@/components/page/exams/InternalMarksList";
import type { InternalData, InternalSubject as Subject } from "@/types/internals";

interface InternalMarksResponse {
  success: boolean;
  message: string;
  internals: InternalData;
}

const SkeletonCard = () => (
  <Card className="animate-pulse">
    <CardHeader className="pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-lg border bg-muted h-10 w-10" />

          <div className="space-y-2">
            <div className="h-4 w-24 bg-muted rounded" />
            <div className="h-3 w-40 bg-muted rounded" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-5 w-20 bg-muted rounded" />
          <div className="h-4 w-4 bg-muted rounded" />
        </div>
      </div>
    </CardHeader>
  </Card>
);

const InternalMarks: React.FC = () => {
  const { toast } = useToast();
  const { sessionValid, sessionId } = useSessionValidator();

  const [data, setData] = useState<ProcessedSubject[]>([]);
  const [lastFetched, setLastFetched] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const processSubjects = (subjects: Subject[]): ProcessedSubject[] => {
    return subjects.map((subject) => ({
      code: subject.subject_code,
      name: subject.subject_name,
      totalMarksObtained: Number(subject.marks_obtained) || 0,
      totalMaxMarks: Number(subject.max_marks) || 0,
      assessments: subject.exams.map((exam) => ({
        type: exam.name,
        conducted:
          exam.conducted_obtained || exam.conducted_max
            ? `${exam.conducted_obtained}${exam.conducted_max ? " / " + exam.conducted_max : ""}`
            : "",
        converted:
          exam.converted_obtained || exam.converted_max
            ? `${exam.converted_obtained}${exam.converted_max ? " / " + exam.converted_max : ""}`
            : "",
      })),
    }));
  };

  const fetchInternalMarks = async () => {
    if (!sessionValid) return;
    setIsLoading(true);
    setError("");
    try {
      const res = await API.post<InternalMarksResponse>("/srmapi/exams/internals", { sessionId });
      if (!res.data.success) {
        throw new Error(res.data.message || "Failed to fetch internal marks");
      }
      setData(processSubjects(res.data.internals.subjects));
      setLastFetched(res.data.internals.last_fetched);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message || "Failed to fetch internal marks";
      setError(msg);
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (sessionValid) {
      fetchInternalMarks();
    }
  }, [sessionValid]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {lastFetched && (
          <p className="text-sm text-muted-foreground">Last fetched: {lastFetched}</p>
        )}
        {sessionValid && (
          <Button onClick={fetchInternalMarks} disabled={isLoading} className="flex items-center gap-2">
            <RefreshCw className={isLoading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            Refresh
          </Button>
        )}
      </div>

      {!sessionValid && (
        <SessionPrompt description="Start a session to view your internal marks." />
      )}

      {error && sessionValid && (
        <Card className="border-destructive">
          <CardContent className="pt-6 flex items-center gap-2 text-destructive">
            <AlertCircle className="h-4 w-4" />
            {error}
          </CardContent>
        </Card>
      )}

      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {sessionValid && !isLoading && data.length > 0 && <InternalMarksList subjects={data} />}

      {sessionValid && !isLoading && data.length === 0 && !error && (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            No internal marks available.
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InternalMarks;