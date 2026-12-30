import { useMongo } from "@/lib/database/useMongo";
import { collectTimetable } from "@/server/vacant/collectTimetable";
import { countTimetables, MINIMUM_TIMETABLES, readVacantRooms, type VacantRooms } from "@/server/vacant/rooms";
import { identifyStudent, type AppFailure, type StudentFailure } from "./identifyStudent";

export type VacantFailure = StudentFailure | "timetables";

export async function openVacantRooms(sessionId: string): Promise<{ rooms: VacantRooms } | AppFailure<VacantFailure>> {
  const student = await identifyStudent(sessionId);
  if ("failure" in student) return student;
  const { username, data } = student;

  const now = new Date();
  const users = (await useMongo()).db("college_db").collection("users");
  await users.updateOne({ username }, { $set: { appVacantAt: now }, $inc: { appVacantCount: 1 }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await collectTimetable(data);

  if ((await countTimetables()) < MINIMUM_TIMETABLES) return { failure: "timetables", message: "Vacant rooms need more collected timetables first." };
  return { rooms: await readVacantRooms() };
}