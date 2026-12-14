"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useStudentData } from "@/context/StudentContext";
import { useLocalStorageContext } from "@/context/LocalStorageContext";
import { toast } from "@/hooks/utils/useToast";

export const CachedDataBanner: React.FC = () => {
  const { initiateSession } = useStudentData();
  const { profile: lProfile } = useLocalStorageContext();
  const [isFetchingNewData, setIsFetchingNewData] = useState(false);

  if (!lProfile?.hasCachedData) return null;

  const handleFetchNewData = async () => {
    setIsFetchingNewData(true);
    try {
      const res = await initiateSession();
      if (res) {
        toast({
          title: "Success",
          description: `New data fetched for session: ${res.sessionTime}`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "SRM portal is still unreachable.",
        });
      }
    } finally {
      setIsFetchingNewData(false);
    }
  };

  return (
    <div className="w-full bg-amber-300/10 text-amber-200 text-xs py-2 px-4 font-medium z-30 flex items-center justify-center gap-2 sm:gap-4">
      <span>
        Showing saved data from {lProfile.sessionTime}
      </span>
      <Button
        size="sm"
        variant="outline"
        className="h-8 shrink-0 border-amber-300/25 bg-transparent px-3 text-xs text-amber-100 hover:bg-amber-200/10 hover:text-white"
        disabled={isFetchingNewData}
        onClick={handleFetchNewData}
      >
        {isFetchingNewData && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
        {isFetchingNewData ? "Fetching..." : "Refresh"}
      </Button>
    </div>
  );
};