import { createHmac, randomBytes } from "crypto";
import { ObjectId, type Db, type Document, type WithId } from "mongodb";
import { connectToSecondaryMongoClient } from "@/lib/database/mongodb";

import type { CommentVote, CommentTarget } from "@/types/facultyComments";
import { isCommentId } from "@/validators/faculty/comments";

interface CommentData extends Document {
  facultyId: string;
  authorHash?: string;
  pseudonym: string;
  content: string;
  createdAt: Date;
}

type CommentRecord = WithId<CommentData>;

interface ReplyData extends CommentData {
  commentId: string;
}

interface VoteRecord extends Document {
  facultyId: string;
  targetType: CommentTarget;
  targetId: string;
  voterHash: string;
  vote: CommentVote;
}

let indexInitialization: Promise<void> | null = null;

async function getCollections() {
  const client = await connectToSecondaryMongoClient();
  const db = client.db("faculty");

  if (!indexInitialization) {
    indexInitialization = Promise.all([
      db.collection("faculty_comments").createIndex({ facultyId: 1, _id: -1 }),
      db
        .collection("faculty_comments")
        .createIndex(
          { facultyId: 1, authorHash: 1 },
          { unique: true, partialFilterExpression: { authorHash: { $type: "string" } } },
        ),
      db.collection("faculty_comment_replies").createIndex({ facultyId: 1, commentId: 1, _id: -1 }),
      db
        .collection("faculty_comment_votes")
        .createIndex({ facultyId: 1, targetType: 1, targetId: 1, voterHash: 1 }, { unique: true }),
      db.collection("faculty_comment_votes").createIndex({ facultyId: 1, targetType: 1, targetId: 1, vote: 1 }),
    ])
      .then(() => undefined)
      .catch((error: unknown) => {
        indexInitialization = null;
        throw error;
      });
  }

  await indexInitialization;
  return {
    db,
    comments: db.collection<CommentData>("faculty_comments"),
    replies: db.collection<ReplyData>("faculty_comment_replies"),
    votes: db.collection<VoteRecord>("faculty_comment_votes"),
  };
}

interface FacultyCount extends Document {
  /** Comments plus replies. */
  discussionCount?: number;
}

const isStoredCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

// Fills in totals for faculty that have none yet. The `$exists: false` guard keeps a newer
// total written by syncDiscussionCount from being overwritten.
async function backfillDiscussionCounts(db: Db, facultyIds: string[]) {
  const byId = new Map(facultyIds.map((id) => [id, 0]));
  if (!facultyIds.length) return byId;
  const groups = await Promise.all(
    ["faculty_comments", "faculty_comment_replies"].map((name) =>
      db
        .collection(name)
        .aggregate<{ _id: string; count: number }>([
          { $match: { facultyId: { $in: facultyIds } } },
          { $group: { _id: "$facultyId", count: { $sum: 1 } } },
        ])
        .toArray(),
    ),
  );
  for (const entry of groups.flat()) byId.set(entry._id, (byId.get(entry._id) ?? 0) + entry.count);
  const stored = facultyIds.filter(isCommentId);
  if (stored.length) {
    await db.collection<FacultyCount>("faculty").bulkWrite(
      stored.map((id) => ({
        updateOne: {
          filter: { _id: new ObjectId(id), discussionCount: { $exists: false } },
          update: { $set: { discussionCount: byId.get(id) ?? 0 } },
        },
      })),
      { ordered: false },
    );
  }
  return byId;
}

/** Fills in totals for faculty nobody has viewed yet, so sorting by comments covers everyone. */
export async function backfillMissingDiscussionCounts() {
  const { db } = await getCollections();
  const records = await db
    .collection<FacultyCount>("faculty")
    .find({ discussionCount: { $exists: false } }, { projection: { _id: 1 } })
    .toArray();
  await backfillDiscussionCounts(
    db,
    records.map((record) => record._id.toString()),
  );
}

// Recounts rather than incrementing, so a stored total that drifted corrects itself.
async function syncDiscussionCount(facultyId: string) {
  const { db, comments, replies } = await getCollections();
  const [commentTotal, replyTotal] = await Promise.all([
    comments.countDocuments({ facultyId }),
    replies.countDocuments({ facultyId }),
  ]);
  const discussionCount = commentTotal + replyTotal;
  if (isCommentId(facultyId)) {
    await db
      .collection<FacultyCount>("faculty")
      .updateOne(
        { _id: new ObjectId(facultyId), discussionCount: { $ne: discussionCount } },
        { $set: { discussionCount } },
      );
  }
  return discussionCount;
}

/** Adds commentCount (comments plus replies) to each faculty item. */
export async function withCommentCounts<T extends { _id: string }>(items: T[]) {
  if (!items.length) return [];
  const { db } = await getCollections();
  const ids = items.map((item) => item._id);
  const objectIds = ids.filter(isCommentId).map((id) => new ObjectId(id));
  const records = objectIds.length
    ? await db
        .collection<FacultyCount>("faculty")
        .find({ _id: { $in: objectIds } }, { projection: { discussionCount: 1 } })
        .toArray()
    : [];
  const byId = new Map<string, number>();
  for (const record of records) {
    if (isStoredCount(record.discussionCount)) byId.set(record._id.toString(), record.discussionCount);
  }
  const missing = await backfillDiscussionCounts(
    db,
    ids.filter((id) => !byId.has(id)),
  );
  return items.map((item) => ({ ...item, commentCount: byId.get(item._id) ?? missing.get(item._id) ?? 0 }));
}

export async function resolveFaculty(id: string) {
  const client = await connectToSecondaryMongoClient();
  const faculty = client.db("faculty").collection("faculty");
  const isObjectId = isCommentId(id);
  const facultyRecord = await faculty.findOne(
    isObjectId ? { $or: [{ _id: new ObjectId(id) }, { slug: id }] } : { slug: id },
    { projection: { _id: 1, slug: 1 } },
  );
  if (!facultyRecord) return null;
  return { facultyId: facultyRecord._id.toString(), facultySlug: String(facultyRecord.slug || id) };
}

function getVoterHash(facultyId: string, targetType: CommentTarget, targetId: string, voterToken: string) {
  const secret = process.env.ACCESS_SECRET;
  if (!secret) throw new Error("ACCESS_SECRET is not configured");
  return createHmac("sha256", secret).update(`${facultyId}:${targetType}:${targetId}:${voterToken}`).digest("hex");
}

function getAuthorHash(facultyId: string, authorToken: string) {
  const secret = process.env.ACCESS_SECRET;
  if (!secret) throw new Error("ACCESS_SECRET is not configured");
  return createHmac("sha256", secret).update(`${facultyId}:comment-author:${authorToken}`).digest("hex");
}

function generatePseudonym() {
  return `Anonymous ${randomBytes(4).toString("hex")}`;
}

async function getVoteStats(
  db: Db,
  facultyId: string,
  targetType: CommentTarget,
  targetIds: string[],
  voterToken?: string,
) {
  const stats = new Map<string, { likes: number; dislikes: number; viewerVote: CommentVote | null }>();
  if (targetIds.length === 0) return stats;

  for (const id of targetIds) stats.set(id, { likes: 0, dislikes: 0, viewerVote: null });
  const votes = db.collection<VoteRecord>("faculty_comment_votes");
  const counts = await votes
    .aggregate<{ _id: { targetId: string; vote: CommentVote }; count: number }>([
      { $match: { facultyId, targetType, targetId: { $in: targetIds } } },
      { $group: { _id: { targetId: "$targetId", vote: "$vote" }, count: { $sum: 1 } } },
    ])
    .toArray();

  for (const count of counts) {
    const target = stats.get(count._id.targetId);
    if (target && count._id.vote === "like") target.likes = count.count;
    if (target && count._id.vote === "dislike") target.dislikes = count.count;
  }

  if (voterToken) {
    const voterHashes = targetIds.map((id) => getVoterHash(facultyId, targetType, id, voterToken));
    const ownVotes = await votes
      .find(
        { facultyId, targetType, targetId: { $in: targetIds }, voterHash: { $in: voterHashes } },
        { projection: { targetId: 1, vote: 1 } },
      )
      .toArray();
    for (const vote of ownVotes) {
      const target = stats.get(vote.targetId);
      if (target) target.viewerVote = vote.vote;
    }
  }

  return stats;
}

function serializeRecord<T extends CommentRecord>(
  record: T,
  stats: Map<string, { likes: number; dislikes: number; viewerVote: CommentVote | null }>,
) {
  return {
    id: record._id.toString(),
    pseudonym: record.pseudonym,
    content: record.content,
    createdAt: record.createdAt.toISOString(),
    likes: stats.get(record._id.toString())?.likes ?? 0,
    dislikes: stats.get(record._id.toString())?.dislikes ?? 0,
    viewerVote: stats.get(record._id.toString())?.viewerVote ?? null,
  };
}

export async function listComments(
  facultyId: string,
  limit: number,
  cursor: string | null,
  voterToken?: string,
  authorToken?: string,
) {
  const collections = await getCollections();
  const cursorId = cursor ? new ObjectId(cursor) : null;
  const query: Document = { facultyId };
  if (cursorId) query._id = { $lt: cursorId };

  const records = await collections.comments
    .find(query)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .toArray();
  const hasMore = records.length > limit;
  const pageRecords = hasMore ? records.slice(0, limit) : records;
  const ids = pageRecords.map((record) => record._id.toString());
  const authorHash = authorToken ? getAuthorHash(facultyId, authorToken) : null;
  const [stats, ownComment, commentCount, replyCounts] = await Promise.all([
    getVoteStats(collections.db, facultyId, "comment", ids, voterToken),
    authorHash ? collections.comments.findOne({ facultyId, authorHash }, { projection: { _id: 1 } }) : null,
    syncDiscussionCount(facultyId),
    ids.length
      ? collections.replies
          .aggregate<{ _id: string; count: number }>([
            { $match: { facultyId, commentId: { $in: ids } } },
            { $group: { _id: "$commentId", count: { $sum: 1 } } },
          ])
          .toArray()
      : [],
  ]);
  const repliesByCommentId = new Map(replyCounts.map((item) => [item._id, item.count]));

  return {
    items: pageRecords.map((record) => ({
      ...serializeRecord(record, stats),
      replyCount: repliesByCommentId.get(record._id.toString()) ?? 0,
      isMine: !!authorHash && record.authorHash === authorHash,
    })),
    hasMore,
    nextCursor: hasMore ? pageRecords[pageRecords.length - 1]._id.toString() : null,
    viewerHasCommented: !!ownComment,
    commentCount,
  };
}

export async function createComment(facultyId: string, content: string, authorToken: string) {
  const { comments } = await getCollections();
  const record = {
    _id: new ObjectId(),
    facultyId,
    authorHash: getAuthorHash(facultyId, authorToken),
    pseudonym: generatePseudonym(),
    content,
    createdAt: new Date(),
  };
  try {
    await comments.insertOne(record);
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return null;
    throw error;
  }
  return {
    id: record._id.toString(),
    pseudonym: record.pseudonym,
    content,
    createdAt: record.createdAt.toISOString(),
    commentCount: await syncDiscussionCount(facultyId),
  };
}

export async function listReplies(
  facultyId: string,
  commentId: string,
  limit: number,
  cursor: string | null,
  voterToken?: string,
) {
  const collections = await getCollections();
  if (!isCommentId(commentId)) return null;
  const parent = await collections.comments.findOne(
    { _id: new ObjectId(commentId), facultyId },
    { projection: { _id: 1 } },
  );
  if (!parent) return null;

  const query: Document = { facultyId, commentId };
  const cursorId = cursor ? new ObjectId(cursor) : null;
  if (cursorId) query._id = { $lt: cursorId };

  const records = await collections.replies
    .find(query)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .toArray();
  const hasMore = records.length > limit;
  const pageRecords = hasMore ? records.slice(0, limit) : records;
  const stats = await getVoteStats(
    collections.db,
    facultyId,
    "reply",
    pageRecords.map((record) => record._id.toString()),
    voterToken,
  );
  return {
    items: pageRecords.map((record) => serializeRecord(record, stats)),
    hasMore,
    nextCursor: hasMore ? pageRecords[pageRecords.length - 1]._id.toString() : null,
    commentCount: await collections.replies.countDocuments({ facultyId, commentId }),
  };
}

export async function createReply(facultyId: string, commentId: string, content: string, authorToken: string) {
  const { comments, replies } = await getCollections();
  if (!isCommentId(commentId)) return null;
  const authorHash = getAuthorHash(facultyId, authorToken);
  const parent = await comments.findOne(
    { _id: new ObjectId(commentId), facultyId },
    { projection: { _id: 1, authorHash: 1 } },
  );
  if (!parent) return null;
  if (parent.authorHash && parent.authorHash === authorHash) return { ownComment: true as const };

  const record = {
    facultyId,
    commentId,
    pseudonym: generatePseudonym(),
    content,
    createdAt: new Date(),
  };
  const result = await replies.insertOne(record);
  await syncDiscussionCount(facultyId);
  return {
    ownComment: false as const,
    reply: {
      id: result.insertedId.toString(),
      pseudonym: record.pseudonym,
      content,
      createdAt: record.createdAt.toISOString(),
      replyCount: await replies.countDocuments({ facultyId, commentId }),
    },
  };
}

export async function setCommentVote(
  facultyId: string,
  commentId: string,
  targetType: CommentTarget,
  replyId: string | null,
  voterToken: string,
  vote: CommentVote | null,
) {
  const collections = await getCollections();
  if (!isCommentId(commentId)) return null;
  const parent = await collections.comments.findOne(
    { _id: new ObjectId(commentId), facultyId },
    { projection: { _id: 1 } },
  );
  if (!parent) return null;

  let targetId = commentId;
  if (targetType === "reply") {
    if (!replyId || !isCommentId(replyId)) return null;
    const reply = await collections.replies.findOne(
      { _id: new ObjectId(replyId), facultyId, commentId },
      { projection: { _id: 1 } },
    );
    if (!reply) return null;
    targetId = replyId;
  }

  const voterHash = getVoterHash(facultyId, targetType, targetId, voterToken);
  const filter = { facultyId, targetType, targetId, voterHash };
  if (vote === null) {
    await collections.votes.deleteOne(filter);
  } else {
    const now = new Date();
    try {
      await collections.votes.updateOne(
        filter,
        { $set: { vote, updatedAt: now }, $setOnInsert: { createdAt: now } },
        { upsert: true },
      );
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      await collections.votes.updateOne(filter, { $set: { vote, updatedAt: now } });
    }
  }

  return { targetId, targetType };
}
