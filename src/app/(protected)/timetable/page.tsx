"use client";
import { useState } from "react";
import { useStudentData } from "@/context/StudentContext";
import { useLocalStorageContext } from "@/context/LocalStorageContext";
import { useSubjectMaps } from "@/hooks/timetable/useSubjectMaps";
import { useCurrentClass } from "@/hooks/timetable/useCurrentClass";
import { useSubjectDialog } from "@/hooks/timetable/useSubjectDialog";
import { useAbsentSimulation } from "@/hooks/timetable/useAbsentSimulation";
import { SubjectDialog } from "@/components/page/timetable/SubjectDialog";
import { MultiDateSelectDialog } from "@/components/page/timetable/MultiDateSelectDialog";
import { WhatIfAbsentButton } from "@/components/page/timetable/WhatIfAbsentButton";
import { FacultyTimetableSection } from "@/components/page/timetable/FacultyTimetableSection";
import { mapManyToAttendanceShape } from "@/shared/utils/attendance";
import { Button } from "@/components/ui/button";
import { ClassSchedule } from "@/components/page/timetable/ClassSchedule";
import { ClassSummary } from "@/components/page/timetable/ClassSummary";
import { RotateCcw, GraduationCap } from "lucide-react";

const Timetable = () => {
  const { timetable, subjects, attendance } = useStudentData();
  const { settings, updateSettings } = useLocalStorageContext();
  const { subjectCodeToName, subjectCodeToAttendance } = useSubjectMaps(subjects, attendance);

  const [showFacultyTimetable, setShowFacultyTimetable] = useState(false);

  const viewMode = (settings.timeTableViewMode as "old" | "new") || "old";

  const { ongoingClass, upcomingClass } = useCurrentClass(timetable, subjectCodeToName);
  const { dialogOpen, setDialogOpen, selectedSubject, selectedSubjectAttendance, handleSubjectClick } = useSubjectDialog(subjectCodeToName, subjectCodeToAttendance);

  const mappedAttendance = mapManyToAttendanceShape(attendance);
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
  } = useAbsentSimulation(timetable, mappedAttendance, subjectCodeToName);

  return (
    <div className="flex flex-col space-y-4 pb-12">
      <div className="flex flex-wrap items-center gap-2">
        <WhatIfAbsentButton
          isSimulationActive={isSimulationActive}
          selectedCount={selectedDateStrings.length}
          onClick={() => setCalendarOpen(true)}
        />

        <Button
          type="button"
          variant={showFacultyTimetable ? "default" : "outline"}
          size="sm"
          onClick={() => setShowFacultyTimetable((prev) => !prev)}
          className="h-9 px-3 text-xs"
        >
          <GraduationCap className="w-3.5 h-3.5 shrink-0" />
          <span>Faculty Timetables</span>
        </Button>

        {isSimulationActive && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="h-8 text-xs text-muted-foreground hover:text-destructive gap-1 px-2.5"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </Button>
        )}
      </div>

      <ClassSummary ongoingClass={ongoingClass} upcomingClass={upcomingClass} />

      <SubjectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        subject={selectedSubject}
        attendance={selectedSubjectAttendance}
      />

      <MultiDateSelectDialog
        open={calendarOpen}
        onOpenChange={setCalendarOpen}
        selectedDates={selectedDateStrings}
        dateStatusMap={dateStatusMap}
        simulationSummary={simulationSummary}
        onToggleDate={toggleDate}
        onSetDateStatus={setDateStatus}
        onRemoveDate={removeDate}
        onReset={clearAll}
      />

      {showFacultyTimetable ? (
        <FacultyTimetableSection subjects={subjects} />
      ) : (
        <ClassSchedule
          timetable={timetable}
          subjectCodeToName={subjectCodeToName}
          currentSlot={ongoingClass?.timeSlot}
          viewMode={viewMode}
          onViewChange={mode => updateSettings({ timeTableViewMode: mode })}
          onSelect={handleSubjectClick}
        />
      )}
    </div>
  );
};

export default Timetable;