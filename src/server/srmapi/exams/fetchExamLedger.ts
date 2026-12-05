import { createClient } from "@/server/utils/functions";
import { parseExamLedger } from "@/server/srmapi/exams/parseExamLedger";

async function fetchExamLedger(sessionId: string): Promise<ReturnType<typeof parseExamLedger> | null> {
  const session = createClient(sessionId);

  try {
    const res = await session.post(
      "https://student.srmap.edu.in/srmapstudentcorner/students/report/studentreportresources.jsp",
      new URLSearchParams({ ids: "6" }).toString(),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    return parseExamLedger(res.data as string);
  } catch (err) {
    console.error("Exam Ledger Fetch Error:", (err as Error).message);
    return null;
  }
}

export { fetchExamLedger };
