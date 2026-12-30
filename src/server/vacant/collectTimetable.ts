import { createHash } from "crypto";
import { useMongo } from "@/lib/database/useMongo";
import type { WebsiteData } from "@/server/srmapi/fetchData";
import { fetchTimetable } from "@/server/srmapi/utils/extractTimetable";

export async function collectTimetable(data: WebsiteData): Promise<void> {
  const db = (await useMongo()).db("college_db");
  const settings = await db.collection("settings").findOne({ id: "app-settings" });
  if (settings?.timetableCollection === false) return;

  const timetable = fetchTimetable(data);
  const hash = createHash("sha256").update(JSON.stringify(timetable)).digest("hex");
  await db.collection("timetables").updateOne({ hash }, { $setOnInsert: { data: timetable } }, { upsert: true });
}