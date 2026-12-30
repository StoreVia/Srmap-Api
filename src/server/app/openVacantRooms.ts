import { useMongo } from "@/lib/database/useMongo";
import { fetchFromWebsite, type WebsiteData } from "@/server/srmapi/fetchData";
import { isBlocked } from "@/server/utils/functions";
import { collectTimetable } from "@/server/vacant/collectTimetable";
import { countTimetables, MINIMUM_TIMETABLES, readVacantRooms, type VacantRooms } from "@/server/vacant/rooms";
import { USER_BLOCKED } from "@/shared/utils/messages";

export type VacantFailure = "session" | "portal" | "blocked" | "timetables";

type VacantAnswer = { rooms: VacantRooms } | { failure: VacantFailure; message: string };

const PORTAL_DOWN = { failure: "portal", message: "The college site is not answering the Srmapi server. Try again later." } as const;

export async function openVacantRooms(sessionId: string): Promise<VacantAnswer> {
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

  const now = new Date();
  const users = (await useMongo()).db("college_db").collection("users");
  await users.updateOne({ username }, { $set: { appVacantAt: now }, $inc: { appVacantCount: 1 }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await collectTimetable(data);

  if ((await countTimetables()) < MINIMUM_TIMETABLES) return { failure: "timetables", message: "Vacant rooms need more collected timetables first." };
  return { rooms: await readVacantRooms() };
}