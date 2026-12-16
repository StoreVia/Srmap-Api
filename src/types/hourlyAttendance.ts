export interface AttendanceDay {
  date: string;
  periods: (string | null)[];
}

export interface HourlyAttendance {
  periods: string[];
  days: AttendanceDay[];
  summary: {
    calculation: string | null;
    workingDays: number | null;
    totalHours: number | null;
    present: number | null;
    absent: number | null;
    percentage: number | null;
    leave: number | null;
    CL: number | null;
    ML: number | null;
    OD: number | null;
    DA: number | null;
    LA: number | null;
  };
}
