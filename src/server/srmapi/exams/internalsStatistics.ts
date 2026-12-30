import { createHmac, randomUUID } from "crypto";
import type { Document, WithId } from "mongodb";
import { connectToMongoClient } from "@/lib/database/mongodb";
import { decryptData } from "@/server/utils/functions";
import { fetchInternalMarks } from "./fetchInternals";
import {
  calculateStatistics,
  myMarks,
  normalize,
  preferredCoursePrefix,
  storeSubject,
  type InternalsStudent,
} from "./calculateStatistics";
import type { WebsiteData } from "@/server/srmapi/fetchData";
import type {
  InternalData,
  InternalsComparisonScope,
  InternalsSectionOption,
  InternalsStatistics,
  InternalsStatisticsResult,
} from "@/types/internals";
import { MAX_COMPARISON_SECTIONS } from "@/types/internals";

interface Cohort {
  semester: string;
  section: string | null;
  program: string | null;
}

interface StatisticsCache {
  _id: string;
  revision: string;
  version?: number;
  stats?: InternalsStatistics;
}

let indexes: Promise<string[]> | undefined;

async function getCollections() {
  const db = (await connectToMongoClient()).db("college_db");
  const students = db.collection<InternalsStudent>("internalsStudents");
  const cache = db.collection<StatisticsCache>("internalsStatistics");
  indexes ??= Promise.all([
    students.createIndex({ semester: 1, program: 1, section: 1 }),
    students.createIndex({ usernameHash: 1 }),
  ]).catch((error) => {
    indexes = undefined;
    throw error;
  });
  await indexes;
  return { students, cache, users: db.collection("users") };
}

function hashUsername(username: string) {
  const secret = process.env.ACCESS_SECRET;
  if (!secret) throw new Error("Missing ACCESS_SECRET");
  return createHmac("sha256", secret).update(normalize(username)).digest("hex");
}

function cacheKey({ semester, program, section }: Cohort) {
  return JSON.stringify([semester, program, section]);
}

function affectedKeys(cohort: Cohort) {
  return [cacheKey(cohort), cacheKey({ ...cohort, program: null, section: null })];
}

export function getCohort(profile: WebsiteData["profile"] | Cohort): Cohort {
  return {
    semester: normalize(profile.semester || ""),
    program: normalize(profile.program || "") || null,
    section: normalize(profile.section || "") || null,
  };
}

async function resolveProfile(username: string, password: string, existing?: WithId<Document>) {
  const { users } = await getCollections();
  const user =
    existing ??
    (await users.findOne(
      { username },
      {
        projection: { semester: 1, program: 1, section: 1 },
      },
    ));
  if (!user) return null;
  if (user.semester && "program" in user && "section" in user) {
    const { semester, section, program } = user;
    return { cohort: getCohort({ semester, section, program }), subjectCodes: [] as string[] };
  }
  const cached = existing ?? (await users.findOne({ _id: user._id }, { projection: { data: 1 } }));
  if (!cached?.data) return null;
  const { profile, subjects } = decryptData(cached.data, password) as WebsiteData;
  const cohort = getCohort(profile);
  if (!cohort.semester) return null;
  await users.updateOne({ _id: user._id, data: cached.data }, { $set: cohort });
  return { cohort, subjectCodes: subjects.map((subject) => subject.code) };
}

async function saveMarks(username: string, cohort: Cohort, subjectCodes: string[], marks: InternalData | null) {
  const { students, cache, users } = await getCollections();
  const usernameHash = hashUsername(username);
  const _id = usernameHash + ":" + encodeURIComponent(cohort.semester);
  const previous = await students.findOne({ _id });
  const subjects = marks?.subjects.length ? marks.subjects.map(storeSubject) : previous?.subjects || [];
  const codes = subjectCodes.length
    ? subjectCodes
    : previous?.subjectCodes.length
      ? previous.subjectCodes
      : subjects.map((subject) => subject.code);
  const roster = Array.from(new Set(codes.map(normalize).filter(Boolean))).sort();
  const marksChanged = JSON.stringify(subjects) !== JSON.stringify(previous?.subjects || []);
  if (
    previous &&
    !marksChanged &&
    previous.section === cohort.section &&
    previous.program === cohort.program &&
    JSON.stringify(previous.subjectCodes) === JSON.stringify(roster)
  )
    return;

  const updatedAt = new Date();
  await students.updateOne(
    { _id },
    {
      $set: {
        ...cohort,
        usernameHash,
        subjectCodes: roster,
        updatedAt,
        ...(marksChanged ? { subjects, marksUpdatedAt: updatedAt } : {}),
      },
      ...(!marksChanged ? { $setOnInsert: { subjects: [] } } : {}),
    },
    { upsert: true },
  );

  const account = await users.findOne({ username }, { projection: { _id: 1 } });
  if (!account) await students.deleteOne({ _id });
  const keys = [...affectedKeys(cohort), ...(previous ? affectedKeys(previous) : [])];
  await cache.deleteMany({ _id: { $in: keys } });
}

export async function recordInternals(username: string, data: WebsiteData, marks: InternalData | null) {
  const cohort = getCohort(data.profile);
  if (!cohort.semester) return false;
  await saveMarks(
    username,
    cohort,
    data.subjects.map((subject) => subject.code),
    marks,
  );
  return true;
}

export async function syncDashboardInternals(username: string, sessionId: string, data: WebsiteData) {
  if (!getCohort(data.profile).semester) return;
  await recordInternals(username, data, await fetchInternalMarks(sessionId));
}

export async function syncInternals(
  username: string,
  password: string,
  marks: InternalData,
  user: WithId<Document>,
) {
  const profile = await resolveProfile(username, password, user);
  if (!profile) return false;
  await saveMarks(username, profile.cohort, profile.subjectCodes, marks);
  return marks.subjects.length > 0;
}

export async function deleteInternalsStudent(username: string) {
  const { students, cache } = await getCollections();
  const usernameHash = hashUsername(username);
  const records = await students
    .find(
      { usernameHash },
      {
        projection: { semester: 1, section: 1, program: 1 },
      },
    )
    .toArray();
  await students.deleteMany({ usernameHash });
  await cache.deleteMany({ _id: { $in: records.flatMap(affectedKeys) } });
}

// Bump when the aggregation rules change so older cached statistics are recalculated.
const AGGREGATION_VERSION = 2;

async function buildStatistics(
  cohort: Cohort,
  scope: InternalsStatistics["scope"],
  filter: Record<string, unknown>,
): Promise<InternalsStatistics> {
  const { students } = await getCollections();
  const records = await students
    .find(filter, { projection: { _id: 0, subjects: 1, subjectCodes: 1, marksUpdatedAt: 1 } })
    .toArray();
  return {
    ...cohort,
    scope,
    studentCount: records.length,
    reportingStudents: records.filter((student) => student.marksUpdatedAt).length,
    subjects: calculateStatistics(records),
    updatedAt: new Date().toISOString(),
  };
}

async function readStatistics(cohort: Cohort, refresh: boolean): Promise<InternalsStatistics> {
  const { cache } = await getCollections();
  const _id = cacheKey(cohort);
  const { semester, section } = cohort;
  if (!refresh) {
    const cached = await cache.findOne({ _id });
    if (cached?.stats && cached.version === AGGREGATION_VERSION) return cached.stats;
  }

  const revision = randomUUID();
  await cache.updateOne({ _id }, { $set: { revision } }, { upsert: true });
  const stats = await buildStatistics(cohort, section ? "section" : "campus", section ? { ...cohort } : { semester });
  await cache.updateOne({ _id, revision }, { $set: { stats, version: AGGREGATION_VERSION } });
  return stats;
}

async function isStale(stats: InternalsStatistics, filter: Record<string, unknown>) {
  const { students } = await getCollections();
  const newer = await students.findOne(
    { ...filter, marksUpdatedAt: { $gt: new Date(stats.updatedAt) } },
    { projection: { _id: 1 } },
  );
  return newer !== null;
}

export async function getInternalsStatistics(
  username: string,
  password: string,
  request: InternalsComparisonScope,
  refresh: boolean,
): Promise<InternalsStatisticsResult | null> {
  const profile = await resolveProfile(username, password);
  if (!profile) return null;
  const { semester, program } = profile.cohort;
  const { students } = await getCollections();
  const [sections, current] = await Promise.all([
    program
      ? students
          .aggregate<InternalsSectionOption>([
            { $match: { semester, program, section: { $type: "string", $ne: "" } } },
            { $group: { _id: "$section", studentCount: { $sum: 1 } } },
            { $project: { _id: 0, section: "$_id", program: { $literal: program }, studentCount: 1 } },
            { $sort: { section: 1 } },
          ])
          .toArray()
      : [],
    students.findOne(
      { usernameHash: hashUsername(username), semester },
      { projection: { subjectCodes: 1, subjects: 1 } },
    ),
  ]);
  const available = new Set(sections.map((option) => option.section));
  const requested =
    request.scope === "campus" ? [] : request.scope === "section" ? [request.section] : request.sections;
  const chosen = Array.from(new Set(requested.map(normalize).filter(Boolean)));
  if (chosen.some((section) => !available.has(section))) return null;
  if (request.scope !== "campus" && (chosen.length === 0 || chosen.length > MAX_COMPARISON_SECTIONS)) return null;

  let stats: InternalsStatistics;
  let filter: Record<string, unknown>;
  if (request.scope === "sections" && chosen.length > 1) {
    // Multi-section results combine several cohorts, so they are calculated on demand and never cached.
    filter = { semester, program, section: { $in: chosen } };
    stats = await buildStatistics({ semester, program, section: null }, "sections", filter);
  } else {
    const section = chosen[0] ?? null;
    const cohort = { semester, section, program: section ? program : null };
    filter = section ? { ...cohort } : { semester };
    stats = await readStatistics(cohort, refresh);
  }

  const mySubjectCodes = current?.subjectCodes.length ? current.subjectCodes : profile.subjectCodes;
  return {
    ...profile.cohort,
    coursePrefix: preferredCoursePrefix(mySubjectCodes),
    mySubjectCodes: Array.from(new Set(mySubjectCodes.map(normalize))),
    myMarks: myMarks(current?.subjects || []),
    comparisonSections: chosen,
    sections,
    stats,
    isStale: stats.scope !== "sections" && (await isStale(stats, filter)),
  };
}
