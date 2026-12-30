import type { InternalSubject, MySubjectMarks, SubjectStatistics } from "@/types/internals";

interface MarkPair {
  obtained: number | null;
  max: number | null;
}

interface StoredExam {
  name: string;
  conducted: MarkPair;
  converted: MarkPair;
}

interface StoredSubject {
  code: string;
  name: string;
  exams: StoredExam[];
}

export interface InternalsStudent {
  _id: string;
  usernameHash: string;
  semester: string;
  section: string | null;
  program: string | null;
  subjectCodes: string[];
  subjects: StoredSubject[];
  updatedAt: Date;
  marksUpdatedAt?: Date;
}

export function normalize(value: string): string {
  return value.trim().replace(/\s+/g, " ").toUpperCase();
}

export function preferredCoursePrefix(subjectCodes: string[]): string | null {
  const counts = new Map<string, number>();
  for (const subjectCode of subjectCodes) {
    const prefix = normalize(subjectCode).match(/^[A-Z]{2,6}/)?.[0];
    if (prefix) counts.set(prefix, (counts.get(prefix) || 0) + 1);
  }

  return (
    Array.from(counts.entries()).sort(
      ([prefixA, countA], [prefixB, countB]) => countB - countA || prefixA.localeCompare(prefixB),
    )[0]?.[0] || null
  );
}

function parseMark(value?: string): number | null {
  if (!value?.trim()) return null;
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : null;
}

function makePair(obtained?: string, max?: string): MarkPair {
  return { obtained: parseMark(obtained), max: parseMark(max) };
}

export function storeSubject(subject: InternalSubject): StoredSubject {
  return {
    code: normalize(subject.subject_code),
    name: subject.subject_name.trim(),
    exams: subject.exams.map((exam) => ({
      name: exam.name.trim(),
      conducted: makePair(exam.conducted_obtained, exam.conducted_max),
      converted: makePair(exam.converted_obtained, exam.converted_max),
    })),
  };
}

export function sameMarks(a: StoredSubject[], b: StoredSubject[]): boolean {
  const [first, second] = [a, b].map((subjects) =>
    subjects.map(({ code, name, exams }) => JSON.stringify([code, name, exams.map((exam) => JSON.stringify(exam)).sort()])).sort(),
  );
  return first.length === second.length && first.every((subject, index) => subject === second[index]);
}

// One score is enough: a group with a single contributor shows that score.
const MIN_STUDENTS = 1;

function average(values: number[]): number | null {
  if (values.length < MIN_STUDENTS) return null;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function isValidPair(pair: MarkPair): pair is { obtained: number; max: number } {
  return pair.obtained !== null && pair.max !== null;
}

function calculateSubjectStatistics(
  code: string,
  records: StoredSubject[],
  participantCount: number,
): SubjectStatistics {
  const groups = new Map<string, { name: string; conducted: MarkPair[]; converted: MarkPair[] }>();
  const scores = records.map((subject) => {
    let obtained = 0;
    let max = 0;
    let count = 0;
    const exams = new Map(subject.exams.map((exam) => [normalize(exam.name), exam]));
    for (const [key, exam] of exams) {
      if (!key) continue;
      if (!groups.has(key)) groups.set(key, { name: exam.name, conducted: [], converted: [] });
      const group = groups.get(key)!;
      group.conducted.push(exam.conducted);
      group.converted.push(exam.converted);
      if (isValidPair(exam.converted)) {
        obtained += exam.converted.obtained;
        max += exam.converted.max;
        count++;
      }
    }
    return { obtained, max, count };
  });

  const components = Array.from(groups.values(), (group) => {
    const conducted = group.conducted.filter(isValidPair);
    const converted = group.converted.filter(isValidPair);
    const marks = converted.map((pair) => pair.obtained);
    return {
      name: group.name,
      studentCount: marks.length,
      conductedAverage: average(conducted.map((pair) => pair.obtained)),
      conductedAverageMax: average(conducted.map((pair) => pair.max)),
      convertedAverage: average(marks),
      convertedAverageMax: average(converted.map((pair) => pair.max)),
      highest: marks.length >= MIN_STUDENTS ? Math.max(...marks) : null,
      lowest: marks.length >= MIN_STUDENTS ? Math.min(...marks) : null,
    };
  });

  const completeRecords = scores.filter((score) => score.count > 0 && score.count === groups.size);
  const complete = participantCount >= MIN_STUDENTS && completeRecords.length === participantCount;
  const totals = completeRecords.map((score) => score.obtained);
  const maxTotals = completeRecords.map((score) => score.max);

  return {
    code,
    name: records[0]?.name || code,
    participantCount,
    completeStudentCount: completeRecords.length,
    complete,
    average: complete ? average(totals) : null,
    averageMax: complete ? average(maxTotals) : null,
    highest: complete ? Math.max(...totals) : null,
    lowest: complete ? Math.min(...totals) : null,
    components,
  };
}

export function calculateStatistics(students: Pick<InternalsStudent, "subjects" | "subjectCodes">[]) {
  const subjects = new Map<string, StoredSubject[]>();
  const participants = new Map<string, number>();

  for (const student of students) {
    const enrolled = new Set(student.subjectCodes);
    const marks = new Map(student.subjects.map((subject) => [subject.code, subject]));
    for (const [code, subject] of marks) {
      enrolled.add(code);
      const records = subjects.get(code) || [];
      records.push(subject);
      subjects.set(code, records);
    }
    for (const code of enrolled) {
      participants.set(code, (participants.get(code) || 0) + 1);
    }
  }

  return Array.from(subjects, ([code, records]) =>
    calculateSubjectStatistics(code, records, participants.get(code) || 0),
  ).sort((a, b) => a.code.localeCompare(b.code));
}

export function myMarks(subjects: StoredSubject[]): MySubjectMarks[] {
  return subjects.map((subject) => {
    const components = subject.exams
      .filter((exam) => exam.name)
      .map((exam) => ({ name: exam.name, obtained: exam.converted.obtained, max: exam.converted.max, conducted: exam.conducted }));
    const scored = components.filter((component) => component.obtained !== null && component.max !== null);
    return {
      code: subject.code,
      obtained: scored.length ? scored.reduce((total, component) => total + component.obtained!, 0) : null,
      max: scored.length ? scored.reduce((total, component) => total + component.max!, 0) : null,
      components,
    };
  });
}
