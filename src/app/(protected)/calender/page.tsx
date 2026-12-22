"use client";
import { Badge } from "@/components/ui/badge";
import { Check, CircleDot, Clock } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import calendarData from "@/static/academic_calendar.json";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface CalendarEvent {
  id: number;
  details: string;
  date: string;
  day: string;
}

interface Holiday {
  id: number;
  occasion: string;
  date: string;
  day: string;
}

type Status = "completed" | "ongoing" | "upcoming";

const parseDate = (dateString: string): Date => {
  const [day, month, year] = dateString.split(".").map(Number);
  return new Date(year, month - 1, day);
};

const formatDate = (date: string): string =>
  date
    .split(" - ")
    .map((part) => parseDate(part).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }))
    .join(" - ");

// The last day still counts as ongoing; an event completes the day after it ends.
const getStatus = (date: string): Status => {
  const [start, end = start] = date.split(" - ").map(parseDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (end < today) return "completed";
  return start <= today ? "ongoing" : "upcoming";
};

const byStartDate = (a: { date: string }, b: { date: string }) =>
  parseDate(a.date.split(" - ")[0]).getTime() - parseDate(b.date.split(" - ")[0]).getTime();

const oddEvents: CalendarEvent[] = [...calendarData.oddSemesterData].sort(byStartDate);
const evenEvents: CalendarEvent[] = [...calendarData.evenSemesterData].sort(byStartDate);
const summerEvents: CalendarEvent[] = [...calendarData.summerTermData];
const oddHolidays: Holiday[] = [...calendarData.oddSemesterHolidays].sort(byStartDate);
const evenHolidays: Holiday[] = [...calendarData.evenSemesterHolidays].sort(byStartDate);

const LISTS: Record<string, { key: string; items: { date: string }[] }[]> = {
  odd: [
    { key: "odd", items: oddEvents },
    { key: "odd-holiday", items: oddHolidays },
  ],
  even: [
    { key: "even", items: evenEvents },
    { key: "even-holiday", items: evenHolidays },
  ],
  summer: [{ key: "summer", items: summerEvents }],
};

const STATUS_STYLES: Record<Status, { label: string; card: string; title: string; badge: string; text: string }> = {
  completed: {
    label: "Completed",
    card: "border-dashed border-white/10 bg-transparent",
    title: "text-muted-foreground",
    badge: "border-white/10 bg-transparent text-muted-foreground",
    text: "text-muted-foreground",
  },
  ongoing: {
    label: "Ongoing",
    card: "border-emerald-400/60 bg-emerald-400/10",
    title: "text-foreground",
    badge: "border-emerald-400/50 bg-emerald-400/15 text-emerald-300",
    text: "text-emerald-300",
  },
  upcoming: {
    label: "Upcoming",
    card: "border-blue-400/40 bg-blue-400/[0.08]",
    title: "text-foreground",
    badge: "border-blue-400/40 bg-blue-400/10 text-blue-200",
    text: "text-blue-300",
  },
};

const AcademicCalendar = () => {
  const [activeTab, setActiveTab] = useState("odd");
  const scrollRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Bring the first date that isn't over into view in each list.
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const { key, items } of LISTS[activeTab] ?? []) {
        const index = items.findIndex((item) => getStatus(item.date) !== "completed");
        const event = scrollRefs.current[`${key}-${index}`];
        const viewport = event?.closest("[data-radix-scroll-area-viewport]");
        if (!event || !viewport) continue;
        const top = viewport.scrollTop + event.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
        viewport.scrollTo({ top: top - (viewport.clientHeight - event.clientHeight) / 2 });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const renderCard = (title: string, { id, date, day }: { id: number; date: string; day: string }, refKey: string) => {
    const status = getStatus(date);
    const styles = STATUS_STYLES[status];
    const Icon = status === "completed" ? Check : status === "ongoing" ? CircleDot : Clock;
    return (
      <div
        key={id}
        ref={(el) => {
          scrollRefs.current[refKey] = el;
        }}
        className={`rounded-2xl border p-4 ${styles.card}`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <h4 className={`text-sm font-medium sm:text-base ${styles.title}`}>{title}</h4>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground sm:text-sm">
              <span className={`inline-flex items-center gap-1 font-medium ${styles.text}`}>
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {styles.label}
              </span>
              {day}
            </p>
          </div>
          <Badge variant="outline" className={`self-start whitespace-nowrap text-xs sm:text-sm ${styles.badge}`}>
            {formatDate(date)}
          </Badge>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full">
      <div className="mb-4 sm:mb-6">
        <h2 className="portal-heading mb-2">
          Academic Calendar AY 2026-27
        </h2>
        <p className="text-muted-foreground text-xs sm:text-sm md:text-base">
          SRM University-AP, Andhra Pradesh – Applicable to all programs of UG,
          PG &amp; PhD
        </p>
      </div>

      <Tabs
        value={activeTab}
        className="w-full"
        onValueChange={setActiveTab}
      >
        <TabsList className="grid w-full grid-cols-3 mb-4 sm:mb-6">
          <TabsTrigger value="odd" className="text-xs sm:text-sm">
            Odd
          </TabsTrigger>
          <TabsTrigger value="even" className="text-xs sm:text-sm">
            Even
          </TabsTrigger>
          <TabsTrigger value="summer" className="text-xs sm:text-sm">
            Summer
          </TabsTrigger>
        </TabsList>

        <TabsContent value="odd">
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
            <Card className="overflow-hidden">
              <CardHeader className="p-3 sm:p-4 md:p-6">
                <CardTitle className="text-base sm:text-lg md:text-xl">
                  Odd Semester Schedule
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Academic Year 2026-27
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 md:p-6">
                <ScrollArea className="h-[300px] sm:h-[400px] md:h-[500px] pr-3">
                  <div className="space-y-2 sm:space-y-3">
                    {oddEvents.map((item, index) => renderCard(item.details, item, `odd-${index}`))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader className="p-3 sm:p-4 md:p-6">
                <CardTitle className="text-base sm:text-lg md:text-xl">
                  Holidays – Odd Semester
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  AY 2026-27
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 md:p-6">
                <ScrollArea className="h-[300px] sm:h-[400px] md:h-[500px] pr-3">
                  <div className="space-y-2 sm:space-y-3">
                    {oddHolidays.map((item, index) => renderCard(item.occasion, item, `odd-holiday-${index}`))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="even">
          <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
            <Card className="overflow-hidden">
              <CardHeader className="p-3 sm:p-4 md:p-6">
                <CardTitle className="text-base sm:text-lg md:text-xl">
                  Even Semester Schedule
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Academic Year 2026-27
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 md:p-6">
                <ScrollArea className="h-[300px] sm:h-[400px] md:h-[500px] pr-3">
                  <div className="space-y-2 sm:space-y-3">
                    {evenEvents.map((item, index) => renderCard(item.details, item, `even-${index}`))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader className="p-3 sm:p-4 md:p-6">
                <CardTitle className="text-base sm:text-lg md:text-xl">
                  Holidays – Even Semester
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  AY 2026-27
                </CardDescription>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 md:p-6">
                <ScrollArea className="h-[300px] sm:h-[400px] md:h-[500px] pr-3">
                  <div className="space-y-2 sm:space-y-3">
                    {evenHolidays.map((item, index) => renderCard(item.occasion, item, `even-holiday-${index}`))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="summer">
          <Card className="overflow-hidden">
            <CardHeader className="p-3 sm:p-4 md:p-6">
              <CardTitle className="text-base sm:text-lg md:text-xl">
                Summer Term Schedule (Optional)
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Academic Year 2026-27
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 md:p-6">
              <ScrollArea className="h-[250px] sm:h-[300px] md:h-[350px] pr-3">
                <div className="space-y-2 sm:space-y-3">
                  {summerEvents.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      The amended academic calendar doesn&apos;t list summer term dates.
                    </p>
                  )}
                  {summerEvents.map((item, index) => renderCard(item.details, item, `summer-${index}`))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-4 sm:mt-6">
        <Card>
          <CardHeader className="p-3 sm:p-4 md:p-6">
            <CardTitle className="text-base sm:text-lg md:text-xl">
              Important Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 md:p-6">
            <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2 text-xs sm:text-sm md:text-base">
              {calendarData.importantNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AcademicCalendar;