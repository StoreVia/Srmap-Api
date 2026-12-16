import { isAxiosError } from "axios";
import { createClient } from "@/server/utils/functions";
import { parseHourlyAttendance } from "./parseHourlyAttendance";

const reportUrl = "https://student.srmap.edu.in/srmapstudentcorner/students/report/studentreportresources.jsp";

export async function fetchHourlyAttendance(sessionId: string, username: string) {
  try {
    const response = await createClient(sessionId).post<string>(
      reportUrl,
      new URLSearchParams({ ids: "4" }).toString(),
      {
        maxRedirects: 0,
        responseType: "text",
      },
    );
    const html = response.data;
    if (/StudentLoginPage|session (?:has )?expired|please (?:log ?in|sign in)|type=["']password["']/i.test(html)) {
      return { error: "expired" } as const;
    }
    const parsed = parseHourlyAttendance(html);
    if (!parsed) return { error: "format" } as const;
    const { registerNo, ...report } = parsed;
    if (registerNo && registerNo.toUpperCase() !== username.toUpperCase()) return { error: "expired" } as const;
    if (!registerNo && (report.days.length || Object.values(report.summary).some((value) => value !== null))) {
      return { error: "format" } as const;
    }
    return { report } as const;
  } catch (error) {
    if (isAxiosError(error)) {
      const status = error.response?.status;
      if (status === 401 || status === 403 || (status && status >= 300 && status < 400)) {
        return { error: "expired" } as const;
      }
    }
    return { error: "unavailable" } as const;
  }
}
