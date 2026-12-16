"use client";
import axios from "axios";
import { useState } from "react";
import { Loader2, LockKeyhole } from "lucide-react";
import { useToast } from "@/hooks/utils/useToast";
import { Button } from "@/components/ui/button";
import { useStudentData } from "@/context/StudentContext";
import { useSessionValidator } from "@/hooks/auth/useSessionValidator";

interface SessionOptions {
  sessionOnly?: boolean;
  onStarted?: () => void;
}

const SessionCard = ({ sessionOnly, onStarted }: SessionOptions) => {
  const { toast } = useToast();
  const { initiateSession } = useStudentData();
  const { sessionValid } = useSessionValidator();
  const [loadingFetch, setLoadingFetch] = useState(false);

  const handleFetchData = async () => {
    setLoadingFetch(true);
    try {
      const res = await initiateSession({ sessionOnly });
      if (res) onStarted?.();
      if (!res) toast({ variant: "destructive", title: "Error", description: "Failed to initiate session. SRM server might be unreachable." });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const message = err.response?.data?.message || "Error Fetching Data!";
        toast({ variant: "destructive", title: "Error", description: message });
      } else {
        toast({ variant: "destructive", title: "Error", description: "Unexpected Error!" });
      }
    } finally {
      setLoadingFetch(false);
    }
  };

  if (sessionValid && !onStarted) return null;

  return (
    <div className="flex justify-center py-2">
      <Button onClick={handleFetchData} disabled={loadingFetch}>
        {loadingFetch ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Connecting…
          </>
        ) : (
          "Start session"
        )}
      </Button>
    </div>
  );
};

export function SessionPrompt({ description, ...options }: SessionOptions & { description: string }) {
  return (
    <section className="portal-panel mx-auto max-w-xl p-6 text-center sm:p-9">
      <span className="portal-icon"><LockKeyhole className="size-5" /></span>
      <h2 className="mt-4 text-xl font-semibold tracking-tight">Session required</h2>
      <p className="mb-4 mt-1.5 text-sm text-muted-foreground">{description}</p>
      <SessionCard {...options} />
    </section>
  );
}

export default SessionCard;