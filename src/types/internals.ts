export interface InternalExamDetail {
  name: string;
  conducted_obtained?: string;
  conducted_max?: string;
  converted_obtained?: string;
  converted_max?: string;
}

export interface InternalSubject {
  subject_code: string;
  subject_name: string;
  marks_obtained: string;
  max_marks: string;
  exams: InternalExamDetail[];
}

export interface InternalData {
  last_fetched: string;
  subjects: InternalSubject[];
}

export interface SubjectStatistics {
  code: string;
  name: string;
  participantCount: number;
  completeStudentCount: number;
  complete: boolean;
  average: number | null;
  averageMax: number | null;
  highest: number | null;
  lowest: number | null;
  components: {
    name: string;
    studentCount: number;
    conductedAverage: number | null;
    conductedAverageMax: number | null;
    convertedAverage: number | null;
    convertedAverageMax: number | null;
    highest: number | null;
    lowest: number | null;
  }[];
}

export interface MySubjectMarks {
  code: string;
  /** Sum of the converted marks the student has so far. */
  obtained: number | null;
  max: number | null;
  components: { name: string; obtained: number | null; max: number | null; conducted: { obtained: number | null; max: number | null } }[];
}

export interface InternalsStatistics {
  semester: string;
  scope: "campus" | "section" | "sections";
  section: string | null;
  program: string | null;
  studentCount: number;
  reportingStudents: number;
  subjects: SubjectStatistics[];
  updatedAt: string;
}

export interface InternalsSectionOption {
  section: string;
  program: string;
  studentCount: number;
}

export interface InternalsStatisticsResult {
  semester: string;
  section: string | null;
  program: string | null;
  coursePrefix: string | null;
  /** The student's own course codes, shown first in the comparison. */
  mySubjectCodes: string[];
  /** The student's own marks, shown next to the comparison averages. */
  myMarks: MySubjectMarks[];
  comparisonSections: string[];
  stats: InternalsStatistics;
  sections: InternalsSectionOption[];
  isStale: boolean;
}

export type InternalsComparisonScope =
  | { scope: "campus" }
  | { scope: "section"; section: string }
  | { scope: "sections"; sections: string[] };

export const MAX_COMPARISON_SECTIONS = 5;
