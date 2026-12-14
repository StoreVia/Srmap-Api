import { useMemo, useState } from "react";
import { AlertCircle, Building2, Globe2, RefreshCw, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useInternalsComparison } from "@/hooks/exams/useInternalsComparison";
import { SubjectStatisticsDialog, formatMark } from "./SubjectStatisticsDialog";
import { SectionPicker } from "./SectionPicker";
import type { MySubjectMarks, SubjectStatistics } from "@/types/internals";

type Mode = "campus" | "your-section" | "sections";

// CSE302, CSE 302 and CSE-302 all match the same course.
const courseKey = (value: string) => value.toUpperCase().replace(/[\s-]/g, "");
// Course names match case-insensitively, ignoring extra spaces.
const nameKey = (value: string) => value.toUpperCase().replace(/\s+/g, " ").trim();

export default function InternalsComparison({ sessionId }: { sessionId: string }) {
  const { data, request, loading, error, syncing, syncError, choose, refresh } = useInternalsComparison(sessionId);
  const [mode, setMode] = useState<Mode>("campus");
  const [picked, setPicked] = useState<string[] | null>(null);
  const [courseSearch, setCourseSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<SubjectStatistics | null>(null);
  const ownSection = data?.sections.find((option) => option.section === data.section);
  // Preselect the student's own section until they pick something else.
  const selectedSections = picked ?? (ownSection ? [ownSection.section] : []);
  const busy = loading || syncing;

  const chooseMode = (next: Mode) => {
    setMode(next);
    if (next === "campus") void choose({ scope: "campus" });
    if (next === "your-section" && ownSection) void choose({ scope: "section", section: ownSection.section });
  };

  const { mine, others } = useMemo(() => {
    if (!data) return { mine: [], others: [] };
    const codeQuery = courseKey(courseSearch);
    const nameQuery = nameKey(courseSearch);
    const own = new Set(data.mySubjectCodes.map(courseKey));
    const sorted = [...data.stats.subjects]
      .sort((a, b) => {
        if (request.scope === "campus" && data.coursePrefix) {
          const aPreferred = a.code.toUpperCase().startsWith(data.coursePrefix);
          const bPreferred = b.code.toUpperCase().startsWith(data.coursePrefix);
          if (aPreferred !== bPreferred) return aPreferred ? -1 : 1;
        }
        return a.code.localeCompare(b.code);
      })
      .filter(
        (subject) =>
          !nameQuery || courseKey(subject.code).includes(codeQuery) || nameKey(subject.name).includes(nameQuery),
      );
    // The student's own courses come first so they don't have to hunt for them.
    return {
      mine: sorted.filter((subject) => own.has(courseKey(subject.code))),
      others: sorted.filter((subject) => !own.has(courseKey(subject.code))),
    };
  }, [courseSearch, data, request.scope]);
  const visibleCount = mine.length + others.length;
  const marksByCode = useMemo(
    () => new Map<string, MySubjectMarks>((data?.myMarks || []).map((marks) => [courseKey(marks.code), marks])),
    [data],
  );

  const renderSubject = (subject: SubjectStatistics) => {
    const own = marksByCode.get(courseKey(subject.code));
    return (
      <Card key={subject.code}>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setSelectedSubject(subject)}
          className="flex w-full items-center justify-between gap-4 p-4 text-left"
        >
          <span className="min-w-0">
            <span className="block font-semibold">{subject.code}</span>
            <span className="block truncate text-sm text-muted-foreground">{subject.name}</span>
            <span className="mt-1 block text-xs text-muted-foreground">View component averages</span>
          </span>
          <span className="shrink-0 text-right">
            {subject.complete ? (
              <span className="block font-semibold text-primary">
                Avg {formatMark(subject.average)} / {formatMark(subject.averageMax)}
              </span>
            ) : (
              <span className="block text-xs text-muted-foreground">Average awaiting scores</span>
            )}
            {own?.obtained != null && (
              <span className="block text-sm font-semibold">
                You {formatMark(own.obtained)} / {formatMark(own.max)}
              </span>
            )}
            <span className="block text-xs text-muted-foreground">
              {subject.completeStudentCount}/{subject.participantCount} complete
            </span>
          </span>
        </button>
      </Card>
    );
  };

  const label = !data
    ? ""
    : request.scope === "campus"
      ? "Campus-wide"
      : [data.program, data.comparisonSections.length > 1 ? "Sections" : "Section", data.comparisonSections.join(", ")]
          .filter(Boolean)
          .join(" ");

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Choose a comparison</CardTitle>
          <p className="hidden text-sm text-muted-foreground sm:block">
            Marks sync in the background. Averages and ranges appear as soon as one student has shared a score, so a
            group with a single contributor shows that student's score.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <Button
              variant={mode === "campus" ? "default" : "outline"}
              aria-pressed={mode === "campus"}
              onClick={() => chooseMode("campus")}
              disabled={loading}
            >
              <Globe2 className="h-4 w-4" /> Campus
            </Button>
            <Button
              variant={mode === "your-section" ? "default" : "outline"}
              aria-pressed={mode === "your-section"}
              onClick={() => chooseMode("your-section")}
              disabled={loading || !ownSection}
            >
              <Users className="h-4 w-4" /> Your section
            </Button>
            <Button
              variant={mode === "sections" ? "default" : "outline"}
              aria-pressed={mode === "sections"}
              onClick={() => chooseMode("sections")}
              disabled={loading || !data?.sections.length}
            >
              <Building2 className="h-4 w-4" /> Sections
            </Button>
          </div>
          {mode === "sections" && data && (
            <SectionPicker
              options={data.sections}
              selected={selectedSections}
              onChange={setPicked}
              onCompare={() => void choose({ scope: "sections", sections: selectedSections })}
              disabled={loading}
            />
          )}
          <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div aria-live="polite" className="min-w-0">
              {data && (
                <>
                  <p className="truncate font-medium">{label}</p>
                  <p className="text-sm text-muted-foreground">
                    {data.semester} · {data.stats.reportingStudents} of {data.stats.studentCount} students reporting
                  </p>
                </>
              )}
              {syncing && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <RefreshCw className="h-3 w-3 animate-spin" /> Syncing your latest marks…
                </p>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={busy}>
              <RefreshCw className={busy ? "h-4 w-4 animate-spin" : "h-4 w-4"} /> Refresh marks & averages
            </Button>
          </div>
          {data?.isStale && !syncing && (
            <p className="text-xs text-muted-foreground">
              Newer marks have been shared since this comparison was calculated. Refresh to include them.
            </p>
          )}
        </CardContent>
      </Card>

      {error && (
        <Card className="border-destructive">
          <CardContent className="flex items-center gap-2 pt-6 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </CardContent>
        </Card>
      )}

      {syncError && (
        <Card className="border-amber-500/50">
          <CardContent className="flex items-center gap-2 pt-6 text-sm text-amber-600 dark:text-amber-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {syncError}
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            <Skeleton className="h-6 w-full" />
            <span className="sr-only">Loading comparison data…</span>
          </CardContent>
        </Card>
      ) : (
        data && (
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={courseSearch}
              onChange={(event) => setCourseSearch(event.target.value)}
              placeholder="Search by course code or name"
              aria-label="Search courses by code or name"
              className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm"
            />
          </label>
        )
      )}

      {!loading && data && visibleCount > 0 ? (
        <div className="space-y-6">
          {mine.length > 0 && (
            <div className="space-y-3">
              <h2 className="px-1 text-sm font-semibold">
                Your courses <span className="font-normal text-muted-foreground">({mine.length})</span>
              </h2>
              {mine.map(renderSubject)}
            </div>
          )}
          {others.length > 0 && (
            <div className="space-y-3">
              <h2 className="px-1 text-sm font-semibold">
                {mine.length > 0 ? "Other courses" : "Courses"}{" "}
                <span className="font-normal text-muted-foreground">({others.length})</span>
              </h2>
              {others.map(renderSubject)}
            </div>
          )}
        </div>
      ) : !loading && data && !error ? (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            {data.stats.subjects.length === 0
              ? "No internal marks are available for this comparison yet."
              : "No courses match your search."}
          </CardContent>
        </Card>
      ) : null}

      {selectedSubject && (
        <SubjectStatisticsDialog
          subject={selectedSubject}
          mine={marksByCode.get(courseKey(selectedSubject.code))}
          onClose={() => setSelectedSubject(null)}
        />
      )}
    </section>
  );
}
