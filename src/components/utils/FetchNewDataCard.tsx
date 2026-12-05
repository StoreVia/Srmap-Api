"use client";

import { useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { useStudentData } from "@/context/StudentContext";
import { Button } from "@/components/ui/button";
import WarningPopup from "@/components/ui/warningBox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface FetchNewDataCardProps {
  compact?: boolean;
  confirmBeforeFetch?: boolean;
  title?: string;
  description?: string;
  onFetched?: () => void;
}

export default function FetchNewDataCard({
  compact = false,
  confirmBeforeFetch = false,
  title = "Fetch New Data",
  description = "Manually sync your latest student data",
  onFetched,
}: FetchNewDataCardProps) {
  const { initiateSession, loading } = useStudentData();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const isLoading = loading || isFetching;

  const fetchNewData = async () => {
    setConfirmOpen(false);
    setIsFetching(true);
    try {
      const session = await initiateSession();
      if (session) onFetched?.();
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <>
      {confirmBeforeFetch && confirmOpen && (
        <WarningPopup
          title="Fetch New Data"
          description="Srmapi automatically fetches your data when you login after 1 AM."
          warning="Do you want to still continue?"
          buttonName="Continue"
          buttonTheme="bg-university-700 hover:bg-university-800 text-white"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={fetchNewData}
        />
      )}
      {compact ? (
        <button
          onClick={() => confirmBeforeFetch ? setConfirmOpen(true) : fetchNewData()}
          disabled={isLoading}
          className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed hover:bg-muted/50"
        >
          <span className="shrink-0 text-muted-foreground">
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium leading-none">
              {isLoading ? "Fetching..." : title}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
          </div>
        </button>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center space-y-4 py-8">
              <Button
                onClick={() => confirmBeforeFetch ? setConfirmOpen(true) : fetchNewData()}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Fetching
                  </>
                ) : (
                  "Fetch New Data"
                )}
              </Button>
              <Alert>
                <AlertDescription className="text-red-500 animate-bounce">
                  Click above to fetch your latest student data and calculate CGPA.
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
