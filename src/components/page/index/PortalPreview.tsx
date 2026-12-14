"use client";

import { BarChart3, CalendarDays, CheckCircle2 } from "lucide-react";
import AttendanceCard from "@/components/page/attendance/AttendanceCard";
import { InternalMarksList } from "@/components/page/exams/InternalMarksList";
import { ClassSchedule } from "@/components/page/timetable/ClassSchedule";
import { TIME_SLOTS, WEEK_DAYS } from "@/shared/utils/timetable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const subjects = [
  { code: "CSE 201", name: "Data Structures", attended: 28, marks: 27, room: "S 304" },
  { code: "CSE 202", name: "Operating Systems", attended: 22, marks: 22, room: "S 210" },
];

const names = Object.fromEntries(subjects.map(({ code, name }) => [code, name]));
const lessons = subjects.map(({ code, room }) => `${code}(${room})`);
const timetable = WEEK_DAYS.map((day, index) => ({
  day,
  subjects: TIME_SLOTS.map((_, slot) => lessons[(slot + index) % 3] ?? ""),
}));
const internals = subjects.map(({ code, name, marks }) => ({
  code, name, totalMarksObtained: marks, totalMaxMarks: 30,
  assessments: [
    { type: "Quiz", conducted: "9 / 10", converted: "9 / 10" },
    { type: "Midterm", conducted: `${marks - 9} / 20`, converted: `${marks - 9} / 20` },
  ],
}));

const tabs = [
  { name: "Attendance", icon: CheckCircle2 },
  { name: "Timetable", icon: CalendarDays },
  { name: "Internals", icon: BarChart3 },
];

export default function PortalPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[840px] rounded-[28px] border border-white/20 bg-white/[0.07] p-1.5 shadow-[0_35px_90px_-32px_#000] backdrop-blur-xl sm:p-2">
      <Tabs defaultValue="Attendance" className="rounded-[21px] border border-white/10 bg-gradient-to-br from-[#151c2b] via-[#0d1320] to-[#080d16]">
        <div className="flex items-center justify-center border-b border-white/[0.08] px-2 py-3 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:px-6">
          <div className="hidden gap-2 sm:flex" aria-hidden="true">
            {["#ff7269", "#ffc558", "#57d88b"].map(color => <span key={color} className="size-2.5 rounded-full" style={{ background: color }} />)}
          </div>
          <TabsList aria-label="Portal preview" className="h-auto w-full rounded-full bg-black/25 p-1">
            {tabs.map(({ name, icon: Icon }) => (
              <TabsTrigger key={name} value={name} className="flex-1 gap-2 rounded-full px-2 text-xs data-[state=active]:bg-white/[0.14] sm:px-4">
                <Icon className="hidden size-3.5 sm:block" />{name}
              </TabsTrigger>
            ))}
          </TabsList>
          <span className="hidden text-right text-xs text-slate-400 sm:block">Sample data</span>
        </div>
        <TabsContent value="Attendance" className="mt-0 grid gap-4 p-3 data-[state=inactive]:hidden sm:grid-cols-2 sm:p-5">
          {subjects.map(({ code, name, attended }) => (
            <AttendanceCard key={code} subject={{
              subject_code: code, subject_name: name, attended, conducted: 30, absent: 30 - attended,
              od_ml_taken: 0, od_ml_percentage: 0, percentage: attended / 30 * 100, present_percentage: attended / 30 * 100,
            }} />
          ))}
        </TabsContent>
        <TabsContent value="Timetable" className="mt-0 min-w-0 p-3 sm:p-5">
          <ClassSchedule timetable={timetable} subjectCodeToName={names} />
        </TabsContent>
        <TabsContent value="Internals" className="mt-0 space-y-4 p-3 sm:p-5">
          <InternalMarksList subjects={internals} />
        </TabsContent>
        <p className="pb-4 text-center text-xs text-slate-400 sm:hidden">Sample data</p>
      </Tabs>
    </div>
  );
}
