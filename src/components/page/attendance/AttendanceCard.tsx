"use client";
import { useState, useEffect } from "react";
import { CalendarDays, CircleCheck, CircleMinus, CircleX, RotateCcw, Target } from "lucide-react";
import AttendanceDialog from "./OdMlDialog";
import SimulationDialog from "./SimulationDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export interface Subject {
  subject_code: string;
  subject_name: string;
  attended: number;
  conducted: number;
  od_ml_taken: number;
  od_ml_percentage: number;
  present_percentage: number;
  percentage: number;
  absent: number;
}

const AttendanceCard = ({
  subject,
  isPredictedChanged = false,
}: {
  subject: Subject;
  isPredictedChanged?: boolean;
}) => {
  const [simulatedBunks, setSimulatedBunks] = useState(0);
  const [futureAttendedClasses, setFutureAttendedClasses] = useState(0);
  const [simulatedPercentage, setSimulatedPercentage] = useState(0);
  const [classesNeeded, setClassesNeeded] = useState(0);
  const [remainingBunks, setRemainingBunks] = useState(0);
  const [absentClasses, setAbsentClasses] = useState(0);
  const [isRotating, setIsRotating] = useState(false);
  const [bunksDialogOpen, setBunksDialogOpen] = useState(false);
  const [futureDialogOpen, setFutureDialogOpen] = useState(false);

  useEffect(() => {
    setSimulatedPercentage(subject.percentage);
  }, [subject]);

  useEffect(() => {
    const odMlRate = subject.od_ml_percentage / 100;

    const totalConducted = subject.conducted + simulatedBunks + futureAttendedClasses;
    const totalAttended = subject.attended + futureAttendedClasses;

    const odMlEquivalentClasses = odMlRate * totalConducted;
    const totalEffectiveAttended = totalAttended + odMlEquivalentClasses;

    const effectivePercentage =
      totalConducted === 0 ? 0 : (totalEffectiveAttended / totalConducted) * 100;
    setSimulatedPercentage(effectivePercentage);

    const absent = totalConducted - totalAttended;
    setAbsentClasses(absent);

    const remaining = Math.floor(
      (0.25 * totalConducted - (totalConducted - totalEffectiveAttended)) / 0.75
    );
    setRemainingBunks(remaining > 0 ? remaining : 0);

    if (effectivePercentage >= 75 || totalConducted === 0) {
      setClassesNeeded(0);
    } else {
      const needed = Math.ceil(
        (0.75 * totalConducted - totalEffectiveAttended) / (0.25 + odMlRate)
      );
      setClassesNeeded(needed > 0 ? needed : 0);
    }
  }, [simulatedBunks, futureAttendedClasses, subject]);

  const handlePlanBunks = (bunks: number) => {
    setSimulatedBunks(bunks);
  };

  const handleFutureAttendance = (futureAttend: number) => {
    setFutureAttendedClasses(futureAttend);
  };

  const handleRevertChanges = () => {
    setIsRotating(true);
    setSimulatedBunks(0);
    setFutureAttendedClasses(0);
    setTimeout(() => setIsRotating(false), 600);
  };

  const displayedTotal = subject.conducted + simulatedBunks + futureAttendedClasses;
  const displayedAttended = subject.attended + futureAttendedClasses;
  const hasSimulations = simulatedBunks > 0 || futureAttendedClasses > 0;

  const tone = simulatedPercentage < 75
    ? "text-destructive"
    : simulatedPercentage <= 80 ? "text-amber-300" : "text-blue-300";

  const stats = [
    { label: "Present", value: displayedAttended, icon: CircleCheck, color: "text-emerald-300" },
    { label: "Absent", value: absentClasses, icon: CircleX, color: "text-rose-300" },
    { label: "Total", value: displayedTotal, icon: CalendarDays, color: "text-blue-300" },
    classesNeeded
      ? { label: "Must attend", value: classesNeeded, icon: Target, color: "text-amber-300" }
      : { label: "Can skip", value: remainingBunks, icon: CircleMinus, color: "text-violet-300" },
  ];

  return (
    <>
      <Card className={`flex flex-col ${isPredictedChanged || hasSimulations ? "border-blue-400/60" : ""}`}>
        <CardContent className="flex flex-1 flex-col gap-5 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                <span>{subject.subject_code}</span>
                {(isPredictedChanged || hasSimulations) && (
                  <span className="text-blue-300">{hasSimulations ? "Simulated" : "Predicted"}</span>
                )}
              </div>
              <h3 className="mt-1.5 break-words text-base font-semibold leading-snug tracking-tight">{subject.subject_name}</h3>
            </div>
            <AttendanceDialog subject={subject} />
          </div>
          <div className={`mt-auto ${tone}`}>
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-2xl font-semibold tracking-tight tabular-nums">{simulatedPercentage.toFixed(2)}%</span>
              <span className="text-xs text-muted-foreground">Target 75%</span>
            </div>
            <div className="relative h-1.5 rounded-full bg-white/10">
              <div className="h-full rounded-full bg-current transition-[width] duration-300"
                style={{ width: `${Math.min(100, simulatedPercentage)}%` }} />
              <span className="absolute -top-1 left-3/4 h-3.5 w-0.5 rounded-full bg-white/80" />
            </div>
          </div>
          <dl className="grid grid-cols-[1fr_1fr_1fr_minmax(max-content,1fr)] divide-x divide-white/10 text-center text-white">
            {stats.map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex flex-col-reverse items-center justify-end gap-1 px-1">
                <dt className="text-xs font-medium">{label}</dt>
                <dd className="flex items-center justify-center gap-1.5 text-lg font-semibold leading-6 tabular-nums">
                  <Icon aria-hidden="true" className={`size-4 shrink-0 ${color}`} />
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-2 border-t pt-4">
            <Button type="button" variant="secondary" size="sm" className="flex-1 px-2 text-xs" onClick={() => setBunksDialogOpen(true)}>
              Plan bunks
            </Button>
            <Button type="button" variant="secondary" size="sm" className="flex-1 px-2 text-xs" onClick={() => setFutureDialogOpen(true)}>
              Future classes
            </Button>
            {hasSimulations && (
              <Button
                type="button"
                onClick={handleRevertChanges}
                variant="ghost"
                size="icon"
                title="Reset simulation"
                className={`h-8 w-8 shrink-0 rounded-md text-muted-foreground hover:text-foreground ${
                  isRotating ? "animate-spin" : ""
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <SimulationDialog
        isOpen={bunksDialogOpen}
        onClose={() => setBunksDialogOpen(false)}
        onConfirm={handlePlanBunks}
        title="Plan Your Bunks"
        description="Enter the number of classes you want to bunk."
        inputLabel="Number of classes to bunk"
        buttonText="Apply Bunks"
      />

      <SimulationDialog
        isOpen={futureDialogOpen}
        onClose={() => setFutureDialogOpen(false)}
        onConfirm={handleFutureAttendance}
        title="Future Attendance"
        description="Enter the number of classes you plan to attend in the future."
        inputLabel="Number of classes to attend"
        buttonText="Apply Future Attendance"
      />
    </>
  );
};

export default AttendanceCard;