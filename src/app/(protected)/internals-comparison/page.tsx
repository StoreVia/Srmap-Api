"use client";

import { SessionPrompt } from "@/components/utils/SessionCard";
import InternalsComparison from "@/components/page/exams/InternalsComparison";
import { useSessionValidator } from "@/hooks/auth/useSessionValidator";

export default function InternalsComparisonPage() {
  const { sessionValid, sessionId } = useSessionValidator();

  return (
    <div className="space-y-6 animate-fade-in">
      {sessionValid && sessionId ? (
        <InternalsComparison key={sessionId} sessionId={sessionId} />
      ) : (
        <SessionPrompt description="Start a session to update your marks and compare results." />
      )}
    </div>
  );
}
