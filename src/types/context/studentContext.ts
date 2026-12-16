export interface Profile {
  studentName?: string;
  registerNo?: string;
  institution?: string;
  semester?: string;
  program?: string;
  section?: string;
  dob?: string;
  gender?: string;
  picture?: string;
}

export interface CGPA {
  cgpa: string;
}

export interface ExamResultRow {
  semester: string;
  month_year: string;
  subject_code: string;
  subject_description: string;
  credit: string;
  grade: string;
  grade_points: string;
  result: string;
  attempt: string;
}

export interface ExamResults {
  last_fetched: string;
  rows: ExamResultRow[];
}

export interface Subject {
  name: string;
  code: string;
  classrooms?: string;
  credit?: string;
  faculty?: string;
  ltp?: string;
  semester?: string;
  facultyCabins?: {
    name: string;
    location: string;
  }[];
}

export interface Attendance {
  classes_conducted: number | string;
  present: number | string;
  subject_code: string;
  subject_name: string;
  attendance_percentage: string;
  absent?: string;
  od_ml_percentage?: string;
  od_ml_taken?: string;
  present_percentage?: string;
}

export interface TimetableEntry {
  day: string;
  subjects: string[];
}

export interface StudentDataContextType {
  profile: Profile | null;
  cgpa: CGPA | null;
  examResults: ExamResults | null;
  subjects: Subject[];
  attendance: Attendance[];
  timetable: TimetableEntry[];
  loading: boolean;
  initialized: boolean;
  error: any;
  fetchFreshData: (override?: { sessionId?: string; sessionTime?: string }) => Promise<void>;
  initializeStudentData: () => Promise<any>;
  initiateSession: (options?: { sessionOnly?: boolean }) => Promise<{ sessionId?: string; sessionTime?: string; } | null>;
  loadCachedDataPrompt: boolean;
  useCachedData: () => void;
}