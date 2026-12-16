"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import API from "@/lib/api/axiosClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/utils/useToast";
import { useStudentData } from "@/context/StudentContext";
import SessionCard from "@/components/utils/SessionCard";
import { extractErrorMessage } from "@/shared/utils/functions";
import { useSessionValidator } from "@/hooks/auth/useSessionValidator";
import { useLocalStorageContext } from "@/context/LocalStorageContext";
import type { AttendanceShape } from "@/hooks/timetable/useSubjectMaps";
import { useSubjectMaps } from "@/hooks/timetable/useSubjectMaps";
import { useAbsentSimulation } from "@/hooks/timetable/useAbsentSimulation";
import { MultiDateSelectDialog } from "@/components/page/timetable/MultiDateSelectDialog";
import { WhatIfAbsentButton } from "@/components/page/timetable/WhatIfAbsentButton";
import AttendanceCard from "@/components/page/attendance/AttendanceCard";
import { mapManyToAttendanceShape } from "@/shared/utils/attendance";
import { Clock3, History, ArrowUpDown, ArrowUp, ArrowDown, Loader2, RotateCcw, MoreVertical } from "lucide-react";
import { AttendanceHistoryDialog } from "@/components/page/attendance/AttendanceHistoryDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type SortOption = "default" | "ascending" | "descending";

interface AttendanceDetailItem {
  date: string;
  day: string;
  hour: string;
  subject: string;
  status: string;
}

const SORT_OPTIONS: { value: SortOption; label: string; icon: React.ReactNode }[] = [
  { value: "default",    label: "Default",    icon: <ArrowUpDown size={13} /> },
  { value: "ascending",  label: "Ascending",  icon: <ArrowUp size={13} /> },
  { value: "descending", label: "Descending", icon: <ArrowDown size={13} /> },
];

const sortSubjects = (subjects: AttendanceShape[], sort: SortOption): AttendanceShape[] => {
  if (sort === "ascending")  return [...subjects].sort((a, b) => a.percentage - b.percentage);
  if (sort === "descending") return [...subjects].sort((a, b) => b.percentage - a.percentage);
  return subjects;
};

function findMatchingSubject(itemSubject: string, subjects: AttendanceShape[]): AttendanceShape | undefined {
  if (!itemSubject) return undefined;
  const normItem = itemSubject.toUpperCase().replace(/[^A-Z0-9]/g, "");

  for (const s of subjects) {
    const normCode = s.subject_code.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (normCode && (normItem.includes(normCode) || normCode.includes(normItem))) {
      return s;
    }
  }

  for (const s of subjects) {
    const normName = s.subject_name.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (normName && normName.length > 3 && (normItem.includes(normName) || normName.includes(normItem))) {
      return s;
    }
  }

  const numbersInItem = itemSubject.match(/\d{3,4}/g);
  if (numbersInItem) {
    for (const s of subjects) {
      for (const num of numbersInItem) {
        if (s.subject_code.includes(num)) {
          return s;
        }
      }
    }
  }

  return undefined;
}

const AttendanceDetails = () => {
  const { toast } = useToast();
  const { attendance, timetable, subjects } = useStudentData();
  const { sessionValid, sessionId } = useSessionValidator();
  const { settings, updateSettings } = useLocalStorageContext();
  const { subjectCodeToName } = useSubjectMaps(subjects, attendance);

  const [rawSubjects, setRawSubjects] = useState<AttendanceShape[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isPredicted, setIsPredicted] = useState(false);
  const [changedSubjectCodes, setChangedSubjectCodes] = useState<Set<string>>(new Set());
  const [sessionDialogOpen, setSessionDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const pendingCalculateRef = useRef(false);

  const baseMappedAttendance = useMemo(() => mapManyToAttendanceShape(attendance), [attendance]);

  const {
    calendarOpen,
    setCalendarOpen,
    dateStatusMap,
    selectedDateStrings,
    toggleDate,
    setDateStatus,
    removeDate,
    clearAll,
    simulationSummary,
    isSimulationActive,
  } = useAbsentSimulation(timetable, baseMappedAttendance, subjectCodeToName);

  const currentSort = (settings.attendanceSortOption as SortOption) || "default";

  const effectiveSubjects = useMemo(() => {
    if (isSimulationActive) {
      return baseMappedAttendance.map((sub) => {
        const sim = simulationSummary.subjects.find((s) => s.subject_code === sub.subject_code);
        if (!sim || (sim.missedClasses === 0 && sim.attendedClasses === 0)) return sub;
        return {
          ...sub,
          attended: sim.simulatedAttended,
          conducted: sim.simulatedConducted,
          percentage: sim.simulatedPercentage,
          absent: sub.absent + sim.missedClasses,
          present_percentage:
            sim.simulatedConducted === 0
              ? 0
              : Number(((sim.simulatedAttended / sim.simulatedConducted) * 100).toFixed(2)),
        };
      });
    }
    return rawSubjects.length > 0 ? rawSubjects : baseMappedAttendance;
  }, [isSimulationActive, baseMappedAttendance, simulationSummary, rawSubjects]);

  const effectiveChangedCodes = useMemo(() => {
    if (isSimulationActive) {
      const set = new Set<string>();
      simulationSummary.subjects.forEach((s) => {
        if (s.missedClasses > 0 || s.attendedClasses > 0) {
          set.add(s.subject_code);
        }
      });
      return set;
    }
    return changedSubjectCodes;
  }, [isSimulationActive, simulationSummary, changedSubjectCodes]);

  const displayedSubjects = sortSubjects(effectiveSubjects, currentSort);

  const handleReset = () => {
    setIsResetting(true);
    clearAll();
    setRawSubjects(baseMappedAttendance);
    setIsPredicted(false);
    setChangedSubjectCodes(new Set());
    setTimeout(() => {
      setIsResetting(false);
    }, 400);
  };

  useEffect(() => {
    if (isPredicted) return;
    setRawSubjects(baseMappedAttendance);
  }, [baseMappedAttendance, isPredicted]);

  const handleCalculateToday = async () => {
    if (!sessionValid || !sessionId) {
      pendingCalculateRef.current = true;
      setSessionDialogOpen(true);
      return;
    }

    setIsCalculating(true);
    try {
      const res = await API.post("/srmapi/attendance/details", { sessionId });
      if (!res.data.success) {
        throw new Error(res.data.message || "Failed to fetch today's attendance details");
      }

      const items: AttendanceDetailItem[] = res.data.attendance?.data || [];
      if (items.length === 0) {
        toast({ title: "Today's Attendance", description: "No attendance records found for today yet." });
        setIsCalculating(false);
        return;
      }

      const baseSubjects = mapManyToAttendanceShape(attendance);
      const counts = new Map<string, { p: number; a: number }>();

      items.forEach((item) => {
        const matched = findMatchingSubject(item.subject, baseSubjects);
        if (matched) {
          const curr = counts.get(matched.subject_code) || { p: 0, a: 0 };
          if (item.status.toUpperCase() === "P") curr.p += 1;
          else if (item.status.toUpperCase() === "A") curr.a += 1;
          counts.set(matched.subject_code, curr);
        }
      });

      const changed = new Set<string>();
      const updatedSubjects = baseSubjects.map((sub) => {
        const c = counts.get(sub.subject_code);
        if (!c || (c.p === 0 && c.a === 0)) return sub;

        changed.add(sub.subject_code);
        const newAttended = sub.attended + c.p;
        const newAbsent = sub.absent + c.a;
        const newConducted = sub.conducted + c.p + c.a;
        const newPresentPct = newConducted === 0 ? 0 : (newAttended / newConducted) * 100;

        const odMlRate = sub.od_ml_percentage / 100;
        const odMlEquivalent = odMlRate * newConducted;
        const effectiveAttended = newAttended + odMlEquivalent;
        const newPct = newConducted === 0 ? 0 : (effectiveAttended / newConducted) * 100;

        return {
          ...sub,
          attended: newAttended,
          absent: newAbsent,
          conducted: newConducted,
          present_percentage: Number(newPresentPct.toFixed(2)),
          percentage: Number(newPct.toFixed(2)),
        };
      });

      setRawSubjects(updatedSubjects);
      setChangedSubjectCodes(changed);
      setIsPredicted(true);
      toast({
        title: "Prediction Applied",
        description: `Predicted today's attendance changes from ${items.length} class record(s).`,
      });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: extractErrorMessage(err) });
    } finally {
      setIsCalculating(false);
    }
  };

  const getSortIcon = (sort: SortOption) => {
    if (sort === "ascending") return <ArrowUp className="h-4 w-4" />;
    if (sort === "descending") return <ArrowDown className="h-4 w-4" />;
    return <ArrowUpDown className="h-4 w-4" />;
  };

  const handleCycleSort = () => {
    const sortOrder: SortOption[] = ["default", "ascending", "descending"];
    const currentIndex = sortOrder.indexOf(currentSort);
    const nextSort = sortOrder[(currentIndex + 1) % sortOrder.length];
    updateSettings({ attendanceSortOption: nextSort });
  };

  useEffect(() => {
    if (sessionValid && pendingCalculateRef.current) {
      pendingCalculateRef.current = false;
      setSessionDialogOpen(false);
      handleCalculateToday();
    }
  }, [sessionValid]);

  const hasActiveModifications = isPredicted || isSimulationActive;

  return (
    <div className="relative">
      <MultiDateSelectDialog
        open={calendarOpen}
        onOpenChange={setCalendarOpen}
        selectedDates={selectedDateStrings}
        dateStatusMap={dateStatusMap}
        simulationSummary={simulationSummary}
        showAttendanceList={true}
        onToggleDate={toggleDate}
        onSetDateStatus={setDateStatus}
        onRemoveDate={removeDate}
        onReset={handleReset}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {hasActiveModifications && <h2 className="text-xl font-semibold tracking-tight">Projected attendance</h2>}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {hasActiveModifications && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={isResetting}
              className="text-xs px-2 sm:px-2.5 h-9 gap-1 dark:bg-white dark:text-black shrink-0 whitespace-nowrap"
            >
              <RotateCcw className={`h-3.5 w-3.5 shrink-0 ${isResetting ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          )}

          <Button asChild variant="outline" size="sm" className="gap-1 px-2 text-xs sm:px-3">
            <Link href="/hourly-attendance" aria-label="Hourly attendance">
              <Clock3 />
              Hourly
            </Link>
          </Button>

          <WhatIfAbsentButton
            isSimulationActive={isSimulationActive}
            selectedCount={selectedDateStrings.length}
            onClick={() => setCalendarOpen(true)}
          />

          <Button
            variant="default"
            size="sm"
            onClick={handleCalculateToday}
            disabled={isCalculating}
            className="text-xs px-2 sm:px-3 h-9 gap-1 sm:gap-1.5 shrink-0 whitespace-nowrap"
          >
            {isCalculating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                <span className="hidden sm:inline">Calculating...</span>
                <span className="sm:hidden">...</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">Calculate Today</span>
                <span className="sm:hidden">Today</span>
              </>
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 w-9 p-0 flex items-center justify-center shrink-0"
                title="Options"
              >
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onClick={() => setHistoryDialogOpen(true)}
                className="cursor-pointer gap-2"
              >
                <History className="h-4 w-4" />
                <span>Attendance History</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant={currentSort !== "default" ? "default" : "outline"}
            size="sm"
            onClick={handleCycleSort}
            className="h-9 w-9 p-0 flex items-center justify-center shrink-0"
            title={`Sort mode: ${currentSort}`}
          >
            {getSortIcon(currentSort)}
            <span className="sr-only">Cycle sort order</span>
          </Button>
        </div>
      </div>

      {displayedSubjects.length > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] gap-4">
          {displayedSubjects.map((subject) => (
            <AttendanceCard
              key={subject.subject_code}
              subject={subject}
              isPredictedChanged={effectiveChangedCodes.has(subject.subject_code)}
            />
          ))}
        </div>
      ) : (
        <div className="portal-panel px-6 py-16 text-center text-sm">
          <p className="text-muted-foreground">No attendance records are available yet.</p>
        </div>
      )}

      <AttendanceHistoryDialog
        open={historyDialogOpen}
        onOpenChange={setHistoryDialogOpen}
        onLoadToPage={(data) => {
          setRawSubjects(mapManyToAttendanceShape(data));
          setIsPredicted(true);
        }}
      />

      <Dialog open={sessionDialogOpen} onOpenChange={setSessionDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Active Session Required</DialogTitle>
            <DialogDescription>
              Fetching today&apos;s attendance details requires an active SRM portal session. Please initiate a session to continue.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <SessionCard />
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default AttendanceDetails;