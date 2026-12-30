"use client";
import { X, Plus } from "lucide-react";
import { toast } from "@/hooks/utils/useToast";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useStudentData } from "@/context/StudentContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import FetchNewDataCard from "@/components/utils/FetchNewDataCard";
import { roundToTwoDecimals } from "@/shared/utils/functions";

type Subject = {
    id: string;
    name: string;
    credits: number;
    grade: string;
};

const gradePoints = {
    "O": 10,
    "A+": 9,
    "A": 8,
    "B+": 7,
    "B": 6,
    "C": 5,
    "P": 4,
    "F": 0,
};

const romanMap = {
    I: 1,
    II: 2,
    III: 3,
    IV: 4,
    V: 5,
    VI: 6,
    VII: 7,
    VIII: 8,
    IX: 9,
    X: 10,
    XI: 11,
    XII: 12,
    XIII: 13,
    XIV: 14,
    XV: 15,
    XVI: 16,
    XVII: 17,
    XVIII: 18,
    XIX: 19,
    XX: 20
} as const;

type GradeKey = keyof typeof gradePoints;
type RomanKey = keyof typeof romanMap;

const CGPACalculator = () => {
    const { profile, cgpa, examResults, subjects } = useStudentData();

    const currentCGPA = cgpa?.cgpa || "0.00";
    const parseSemesterNumber = (value: string) => {
        const key = value.trim().split(/\s+/)[0].toUpperCase() as RomanKey;
        const numericSemester = Number(key);
        return Number.isInteger(numericSemester) && numericSemester > 0
            ? numericSemester
            : Number(romanMap[key]) || 0;
    };

    const contextSubjects = subjects.map((s) => ({
        id: s.code,
        name: s.name,
        credits: Number(s.credit) || 0,
        grade: ""
    }));

    const [isManualMode, setIsManualMode] = useState(false);
    const [listedSubjects, setListedSubjects] = useState<Subject[]>([]);
    const [addedSubjects, setAddedSubjects] = useState<Subject[]>([]);
    const localSubjects = isManualMode ? listedSubjects : [...addedSubjects, ...listedSubjects];
    const [calculatedSGPA, setCalculatedSGPA] = useState("0.00");
    const [calculatedCGPA, setCalculatedCGPA] = useState(currentCGPA);

    useEffect(() => {
        if (!isManualMode && subjects.length > 0) {
            setListedSubjects(contextSubjects.map((s) => ({ ...s, grade: "" })));
        }
    }, [subjects, isManualMode]);

    useEffect(() => {
        if (isManualMode) {
            setListedSubjects([]);
        } else {
            setListedSubjects(contextSubjects.map((s) => ({ ...s, grade: "" })));
        }
        setCalculatedSGPA("0.00");
        setCalculatedCGPA(currentCGPA);
    }, [isManualMode]);

    const semesterNumber = parseSemesterNumber(profile?.semester || "") || 1;
    const hasPreviousSemesterHistory =
        semesterNumber === 1 ||
        (examResults?.rows.some((row) => {
            const credits = Number(row.credit);
            const points = Number(row.grade_points);
            return (
                parseSemesterNumber(row.semester) < semesterNumber &&
                Number.isFinite(credits) &&
                credits > 0 &&
                Number.isFinite(points)
            );
        }) ?? false);

    const addNewSubject = () => {
        const subject = { id: `own-${Date.now()}`, name: "", credits: 3, grade: "" };
        if (isManualMode) setListedSubjects((current) => [...current, subject]);
        else setAddedSubjects((current) => [subject, ...current]);
    };

    const isOwnSubject = (id: string) => id.startsWith("own-");

    const changeSubjects = (change: (list: Subject[]) => Subject[]) => {
        setListedSubjects(change);
        if (!isManualMode) setAddedSubjects(change);
    };

    const removeSubject = (id: string) => {
        changeSubjects((list) => list.filter((subject) => subject.id !== id));
    };

    const updateSubject = (id: string, field: string, value: string | number) => {
        changeSubjects((list) => list.map((subject) => subject.id === id ? { ...subject, [field]: value } : subject));
    };

    const calculateSubjectTotals = () => localSubjects.reduce(
        (totals, subject) => {
            const credits = Number(subject.credits);
            if (
                subject.grade in gradePoints &&
                Number.isFinite(credits) &&
                credits > 0
            ) {
                totals.credits += credits;
                totals.gradePoints += gradePoints[subject.grade as GradeKey] * credits;
            }
            return totals;
        },
        { credits: 0, gradePoints: 0 }
    );

    const calculateSGPA = () => {
        const totals = calculateSubjectTotals();
        return totals.credits > 0
            ? roundToTwoDecimals(totals.gradePoints / totals.credits)
            : "0.00";
    };

    const calculateCGPA = () => {
        const currentTotals = calculateSubjectTotals();
        const previousTotals = (examResults?.rows || []).reduce(
            (totals, row) => {
                const rowSemester = parseSemesterNumber(row.semester);
                const credits = Number(row.credit);
                const points = Number(row.grade_points);
                if (
                    rowSemester < semesterNumber &&
                    Number.isFinite(credits) &&
                    credits > 0 &&
                    Number.isFinite(points)
                ) {
                    totals.credits += credits;
                    totals.gradePoints += credits * points;
                }
                return totals;
            },
            { credits: 0, gradePoints: 0 }
        );

        if (semesterNumber > 1 && previousTotals.credits === 0) {
            return null;
        }

        const totalCredits = previousTotals.credits + currentTotals.credits;
        const totalGradePoints = previousTotals.gradePoints + currentTotals.gradePoints;
        return totalCredits > 0
            ? roundToTwoDecimals(totalGradePoints / totalCredits)
            : null;
    };

    const resetSubjects = () => {
        if (isManualMode) {
            setListedSubjects([]);
        } else {
            setListedSubjects(contextSubjects);
            setAddedSubjects((current) => current.map((s) => ({ ...s, grade: "" })));
        }
        setCalculatedSGPA("0.00");
        setCalculatedCGPA(currentCGPA);
    };

    const performCalculation = () => {
        const newSGPA = calculateSGPA();
        if (calculateSubjectTotals().credits === 0) {
            toast({
                title: "Error",
                description: "Add at least one graded subject with credits.",
                variant: "destructive",
            });
            return;
        }
        const newCGPA = calculateCGPA();
        if (newCGPA === null) {
            toast({
                title: "Exam history unavailable",
                description: "Refresh student data online to calculate CGPA using your previous semester results.",
                variant: "destructive",
            });
            return;
        }
        setCalculatedSGPA(newSGPA);
        setCalculatedCGPA(newCGPA);
    };

    if (!hasPreviousSemesterHistory) {
        return (
            <div className="space-y-6">
                <FetchNewDataCard
                    title="Previous semester results are missing"
                    description="Fetch the latest student data to include your previous results in the CGPA calculation."
                />
            </div>
        );
    }

    return (
        <div>
            <div className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2 md:items-start">
                    <Card className="h-full flex flex-col justify-between">
                        <CardHeader>
                            <div className="flex justify-between items-center gap-2">
                                <div className="min-w-0 flex-1">
                                    <CardTitle className="text-xl">
                                        {isManualMode ? "Manual Mode" : "Subjects from your profile"}
                                    </CardTitle>
                                    <CardDescription>
                                        {isManualMode
                                            ? "Add your subjects and grades."
                                            : "Choose your expected grades below, or add a subject that is missing."}
                                    </CardDescription>
                                </div>
                                <Button
                                    variant={isManualMode ? "default" : "outline"}
                                    onClick={() => setIsManualMode(!isManualMode)}
                                    className="shrink-0"
                                >
                                    {isManualMode ? "Auto Mode" : "Manual Mode"}
                                </Button>
                            </div>
                        </CardHeader>
                    </Card>

                    <Card className="h-full flex flex-col justify-between">
                        <CardHeader>
                            <CardTitle>Academic summary</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <h3 className="text-sm font-medium text-muted-foreground">Current Semester</h3>
                                    <p className="text-xl font-bold">{profile?.semester || "Not available"}</p>
                                </div>
                                <div>
                                    <h3 className="text-sm font-medium text-muted-foreground">Current CGPA</h3>
                                    <p className="text-xl font-bold">{currentCGPA}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <CardTitle>Subjects</CardTitle>
                                <CardDescription>Select a grade for each subject.</CardDescription>
                            </div>
                            <Button onClick={addNewSubject} size="sm" className="shrink-0 text-white bg-university-700 hover:bg-university-800">
                                <Plus className="h-4 w-4 mr-1" /> Add Subject
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="grid grid-cols-12 gap-4 font-medium text-sm text-muted-foreground border-b pb-2">
                                <div className="col-span-6">Subject</div>
                                <div className="col-span-2">Credits</div>
                                <div className="col-span-3">Grade</div>
                                <div className="col-span-1"></div>
                            </div>

                            {localSubjects.length > 0 ? (
                                localSubjects.map((subject) => (
                                    <div
                                        key={subject.id}
                                        className="grid grid-cols-12 gap-4 items-center"
                                    >
                                        <div className="col-span-6">
                                            {isOwnSubject(subject.id) ? (
                                                <Input
                                                    value={subject.name}
                                                    onChange={(e) =>
                                                        updateSubject(subject.id, "name", e.target.value)
                                                    }
                                                    placeholder="Enter subject name"
                                                />
                                            ) : (
                                                <span className="text-sm font-medium">{subject.name}</span>
                                            )}
                                        </div>

                                        <div className="col-span-2">
                                            {isOwnSubject(subject.id) ? (
                                                <Input
                                                    type="number"
                                                    value={subject.credits}
                                                    onChange={(e) =>
                                                        updateSubject(subject.id, "credits", Number(e.target.value) || 0)
                                                    }
                                                    min={1}
                                                    max={6}
                                                />
                                            ) : (
                                                <span className="text-sm">{subject.credits}</span>
                                            )}
                                        </div>

                                        <div className="col-span-3">
                                            <Select
                                                value={subject.grade}
                                                onValueChange={(value) =>
                                                    updateSubject(subject.id, "grade", value)
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select grade" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="O">O (10)</SelectItem>
                                                    <SelectItem value="A+">A+ (9)</SelectItem>
                                                    <SelectItem value="A">A (8)</SelectItem>
                                                    <SelectItem value="B+">B+ (7)</SelectItem>
                                                    <SelectItem value="B">B (6)</SelectItem>
                                                    <SelectItem value="C">C (5)</SelectItem>
                                                    <SelectItem value="P">P (4)</SelectItem>
                                                    <SelectItem value="F">F (0)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="col-span-1">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeSubject(subject.id)}
                                                className="h-8 w-8 p-0 text-destructive hover:text-red-200"
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-4 text-muted-foreground">
                                    {isManualMode ? (
                                        <p>Choose “Add Subject” to get started.</p>
                                    ) : (
                                        <p>No subjects found. Choose “Add Subject” to add your own.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-university-700 dark:text-university-300">{calculatedSGPA}</div>
                                <div className="text-sm text-muted-foreground">Current SGPA</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-emerald-300">{calculatedCGPA}</div>
                                <div className="text-sm text-muted-foreground">New CGPA</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold">
                                    {localSubjects.reduce((sum, s) => sum + Number(s.credits), 0)}
                                </div>
                                <div className="text-sm text-muted-foreground">Total Credits</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold">
                                    {localSubjects.filter((s) => s.grade).length}/{localSubjects.length}
                                </div>
                                <div className="text-sm text-muted-foreground">Subjects Graded</div>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col sm:flex-row sm:justify-center sm:space-x-4 space-y-3 sm:space-y-0 items-center">
                            <Button
                                onClick={performCalculation}
                                className="w-full sm:w-auto"
                            >
                                Calculate SGPA & CGPA
                            </Button>
                            <Button
                                variant="outline"
                                onClick={resetSubjects}
                                className="w-full sm:w-auto"
                            >
                                Reset All Grades
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default CGPACalculator;