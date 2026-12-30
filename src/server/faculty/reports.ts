import axios from "axios";
import { createHmac } from "crypto";
import { ObjectId } from "mongodb";
import { connectToSecondaryMongoClient } from "@/lib/database/mongodb";
import type { CommentReport, CommentTarget, ReportReason } from "@/types/facultyComments";

interface ReportRecord {
  facultyId: string;
  facultySlug: string;
  targetType: CommentTarget;
  targetId: string;
  reporterHash: string;
  reason: ReportReason;
  createdAt: Date;
}

let index: Promise<string> | undefined;

async function getCollections() {
  const db = (await connectToSecondaryMongoClient()).db("faculty");
  const reports = db.collection<ReportRecord>("faculty_comment_reports");
  index ??= reports.createIndex({ targetId: 1, reporterHash: 1 }, { unique: true }).catch((error) => {
    index = undefined;
    throw error;
  });
  await index;
  return { db, reports, comments: db.collection("faculty_comments"), replies: db.collection("faculty_comment_replies"), votes: db.collection("faculty_comment_votes") };
}

function hashReporter(targetId: string, token: string): string {
  const secret = process.env.ACCESS_SECRET;
  if (!secret) throw new Error("ACCESS_SECRET is not configured");
  return createHmac("sha256", secret).update(`${targetId}:reporter:${token}`).digest("hex");
}

async function notifyTeam(facultySlug: string, content: string, reason: ReportReason) {
  if (!process.env.D_REPORT) return;
  const embed = { title: `Reported faculty comment (${reason})`, description: content.slice(0, 2000), color: 5814783, fields: [{ name: "Faculty", value: facultySlug, inline: false }] };
  await axios.post(process.env.D_REPORT, { embeds: [embed], allowed_mentions: { parse: [] } }, { timeout: 5000 });
}

export async function reportComment(faculty: { facultyId: string; facultySlug: string }, targetType: CommentTarget, targetId: string, reason: ReportReason, token: string): Promise<boolean> {
  const { reports, comments, replies } = await getCollections();
  const target = await (targetType === "comment" ? comments : replies).findOne({ _id: new ObjectId(targetId), facultyId: faculty.facultyId });
  if (!target) return false;

  const first = !(await reports.findOne({ targetId }, { projection: { _id: 1 } }));
  await reports.updateOne({ targetId, reporterHash: hashReporter(targetId, token) }, { $set: { reason }, $setOnInsert: { ...faculty, targetType, createdAt: new Date() } }, { upsert: true });
  if (first) await notifyTeam(faculty.facultySlug, String(target.content), reason).catch(() => console.error("Could not send a comment report to the team"));
  return true;
}

export async function listReports(): Promise<CommentReport[]> {
  const { reports, comments, replies } = await getCollections();
  const groups = await reports
    .aggregate<{ _id: string; facultySlug: string; targetType: CommentTarget; reasons: ReportReason[]; count: number; latest: Date }>([
      { $group: { _id: "$targetId", facultySlug: { $first: "$facultySlug" }, targetType: { $first: "$targetType" }, reasons: { $addToSet: "$reason" }, count: { $sum: 1 }, latest: { $max: "$createdAt" } } },
      { $sort: { latest: -1 } },
      { $limit: 100 },
    ])
    .toArray();
  const ids = groups.map((group) => new ObjectId(group._id));
  const found = (await Promise.all([comments, replies].map((collection) => collection.find({ _id: { $in: ids } }, { projection: { content: 1 } }).toArray()))).flat();
  const contents = new Map(found.map((item) => [item._id.toString(), String(item.content)]));
  return groups.filter((group) => contents.has(group._id)).map(({ _id, facultySlug, targetType, reasons, count, latest }) => ({ id: _id, facultySlug, targetType, reasons, count, reportedAt: latest.toISOString(), content: contents.get(_id)! }));
}

export async function dismissReports(targetId: string): Promise<void> {
  const { reports } = await getCollections();
  await reports.deleteMany({ targetId });
}

export async function removePost(facultyId: string, targetType: CommentTarget, targetId: string, parentId?: string): Promise<boolean> {
  const { db, reports, comments, replies, votes } = await getCollections();
  const _id = new ObjectId(targetId);
  const targets = [targetId];
  if (targetType === "comment") {
    if (!(await comments.deleteOne({ _id, facultyId })).deletedCount) return false;
    const children = await replies.find({ commentId: targetId }, { projection: { _id: 1 } }).toArray();
    targets.push(...children.map((child) => child._id.toString()));
    await replies.deleteMany({ commentId: targetId });
  } else {
    const { deletedCount } = await replies.deleteOne({ _id, facultyId, ...(parentId && { commentId: parentId }) });
    if (!deletedCount) return false;
  }
  await votes.deleteMany({ targetId: { $in: targets } });
  await reports.deleteMany({ targetId: { $in: targets } });
  await db.collection("faculty").updateOne({ _id: new ObjectId(facultyId) }, { $unset: { discussionCount: "", topLevelCommentCount: "" } });
  return true;
}

export async function removeReported(targetId: string): Promise<boolean> {
  const { reports } = await getCollections();
  const report = await reports.findOne({ targetId });
  if (!report) return false;
  if (!(await removePost(report.facultyId, report.targetType, targetId))) await reports.deleteMany({ targetId });
  return true;
}