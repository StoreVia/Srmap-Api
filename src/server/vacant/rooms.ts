import { readFile } from "fs/promises";
import { resolve } from "path";
import { useMongo } from "@/lib/database/useMongo";
import { ensureVacantFresh } from "./vacant";

export const MINIMUM_TIMETABLES = 100;

export type VacantRooms = Record<string, Record<string, Record<string, Record<string, string[]>>>>;

export async function countTimetables(): Promise<number> {
  return (await useMongo()).db("college_db").collection("timetables").countDocuments();
}

export async function readVacantRooms(): Promise<VacantRooms> {
  await ensureVacantFresh();
  return JSON.parse(await readFile(resolve("src/static/empty_classrooms.json"), "utf-8"));
}