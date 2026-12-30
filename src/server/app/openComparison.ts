import { useMongo } from "@/lib/database/useMongo";
import { isBlocked } from "@/server/utils/functions";
import { USER_BLOCKED } from "@/shared/utils/messages";
import { fetchFromWebsite, type WebsiteData } from "@/server/srmapi/fetchData";
import { fetchInternalMarks } from "@/server/srmapi/exams/fetchInternals";
import { getCohort, recordInternals } from "@/server/srmapi/exams/internalsStatistics";
import { issueAppToken } from "./accessTokens";

export type ComparisonFailure = "session" | "portal" | "profile" | "blocked";

type ComparisonAccess = { accessToken: string } | { failure: ComparisonFailure; message: string };

const PORTAL_DOWN = { failure: "portal", message: "The college site is not answering the Srmapi server. Try again later." } as const;

export async function openComparison(sessionId: string, update: boolean): Promise<ComparisonAccess> {
  let data: WebsiteData | null;
  try {
    data = await fetchFromWebsite(sessionId);
  } catch {
    return PORTAL_DOWN;
  }
  if (!data) return PORTAL_DOWN;

  const username = data.profile.registerNo?.replace(/\s+/g, "").toUpperCase();
  if (!username) return { failure: "session", message: "The college site ended the session." };
  if (await isBlocked(username)) return { failure: "blocked", message: USER_BLOCKED };

  const cohort = getCohort(data.profile);
  if (!cohort.semester) return { failure: "profile", message: "Your college profile has no semester, so your marks cannot be compared." };

  const marks = await fetchInternalMarks(sessionId);
  if (!marks) return PORTAL_DOWN;

  const now = new Date();
  const users = (await useMongo()).db("college_db").collection("users");
  await users.updateOne({ username }, { $set: { ...cohort, appInternalsAt: now }, ...(update ? {} : { $inc: { appInternalsCount: 1 } }), $setOnInsert: { createdAt: now } }, { upsert: true });
  await recordInternals(username, data, marks);
  return { accessToken: await issueAppToken(username) };
}