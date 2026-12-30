import { useMongo } from "@/lib/database/useMongo";
import { fetchInternalMarks } from "@/server/srmapi/exams/fetchInternals";
import { getCohort, recordInternals } from "@/server/srmapi/exams/internalsStatistics";
import { issueAppToken } from "./accessTokens";
import { identifyStudent, PORTAL_DOWN, type AppFailure, type StudentFailure } from "./identifyStudent";

export type ComparisonFailure = StudentFailure | "profile";

export async function openComparison(sessionId: string, update: boolean): Promise<{ accessToken: string } | AppFailure<ComparisonFailure>> {
  const student = await identifyStudent(sessionId);
  if ("failure" in student) return student;
  const { username, data } = student;

  const cohort = getCohort(data.profile);
  if (!cohort.semester) return { failure: "profile", message: "Your college profile has no semester, so your marks cannot be compared." };

  const marks = await fetchInternalMarks(sessionId);
  if (!marks) return PORTAL_DOWN;

  const now = new Date();
  const users = (await useMongo()).db("college_db").collection("users");
  await users.updateOne({ username }, { $set: { ...cohort, appInternalsAt: now }, ...(update ? {} : { $inc: { appInternalsCount: 1 } }), $setOnInsert: { createdAt: now } }, { upsert: true });
  await recordInternals(username, data, marks);
  return { accessToken: await issueAppToken(username, "internals") };
}