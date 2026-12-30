import { NextRequest, NextResponse } from "next/server";
import { requireStudentResponse } from "@/server/app/requireStudent";
import { hasBadWord } from "@/server/moderation/badWords";
import { errorResponse, requireAuthResponseAdmin } from "@/server/utils/functions";
import {
  COMMENT_LIMIT,
  REPLY_LIMIT,
  isCommentId,
  isValidToken,
  normalizeCommentContent,
} from "@/validators/faculty/comments";
import { countPosts, createComment, createReply, listComments, listReplies, resolveFaculty } from "./comments";
import { removePost } from "./reports";

interface CommentParams {
  id: string;
  commentId?: string;
}

interface RemoveParams {
  id: string;
  commentId: string;
  replyId?: string;
}

export async function readCommentBody(req: NextRequest, maxBytes = 8192) {
  const tooLarge = () => errorResponse("Request is too large", {}, 413);
  if (Number(req.headers.get("content-length")) > maxBytes) return tooLarge();
  const raw = await req.text();
  if (Buffer.byteLength(raw) > maxBytes) return tooLarge();
  try {
    const body: unknown = JSON.parse(raw);
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {}
  return errorResponse("Invalid request body");
}

export async function getComments(req: NextRequest, { id, commentId }: CommentParams) {
  const { searchParams } = req.nextUrl;
  const size = Number(searchParams.get("limit"));
  const limit = Number.isInteger(size) && size > 0 ? Math.min(size, 20) : 20;
  const cursor = searchParams.get("cursor");
  const voter = req.headers.get("x-anonymous-voter");
  const author = req.headers.get("x-anonymous-author");
  if (cursor && !isCommentId(cursor)) return errorResponse("Invalid page cursor");
  if ((voter && !isValidToken(voter)) || (author && !isValidToken(author))) {
    return errorResponse("Invalid anonymous token");
  }

  try {
    const faculty = await resolveFaculty(id);
    if (!faculty) return errorResponse("Faculty not found", {}, 404);
    const data = commentId
      ? await listReplies(faculty.facultyId, commentId, limit, cursor, voter || undefined)
      : await listComments(faculty.facultyId, limit, cursor, voter || undefined, author || undefined);
    if (!data) return errorResponse("Comment not found", {}, 404);
    return NextResponse.json({ success: true, data }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return errorResponse("Could not load comments", {}, 500);
  }
}

export async function postComment(req: NextRequest, { id, commentId }: CommentParams) {
  const auth = await requireStudentResponse(req);
  if (auth instanceof NextResponse) return auth;
  const author = req.headers.get("x-anonymous-author");
  if (!isValidToken(author)) return errorResponse("Invalid anonymous author token");

  try {
    const body = await readCommentBody(req);
    if (body instanceof NextResponse) return body;
    const limit = commentId ? REPLY_LIMIT : COMMENT_LIMIT;
    const content = normalizeCommentContent(body.content, limit);
    if (!content) return errorResponse("Enter between 1 and " + limit + " characters.");
    if (hasBadWord(content)) return errorResponse("This contains a word that is not allowed. Please reword it and post again.", { code: "language" });
    const faculty = await resolveFaculty(id);
    if (!faculty) return errorResponse("Faculty not found", {}, 404);

    if (commentId) {
      const result = await createReply(faculty.facultyId, commentId, content, author);
      if (!result) return errorResponse("Comment not found", {}, 404);
      if (result.ownComment) return errorResponse("You cannot reply to your own comment", {}, 403);
      return NextResponse.json({ success: true, data: result.reply }, { status: 201 });
    }

    const data = await createComment(faculty.facultyId, content, author);
    if (!data) return errorResponse("You already commented.", {}, 409);
    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch {
    return errorResponse("Could not post your message", {}, 500);
  }
}

export async function deletePost(req: NextRequest, { id, commentId, replyId }: RemoveParams) {
  const auth = await requireAuthResponseAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const target = replyId ?? commentId;
  if (!isCommentId(commentId) || !isCommentId(target)) return errorResponse("Invalid comment");

  try {
    const faculty = await resolveFaculty(id);
    const removed = faculty && (await removePost(faculty.facultyId, replyId ? "reply" : "comment", target, replyId && commentId));
    if (!removed) return errorResponse("Comment or reply not found", {}, 404);
    return NextResponse.json({ success: true, data: { commentCount: await countPosts(faculty.facultyId, replyId && commentId) } });
  } catch (error) {
    console.error("Could not delete a comment", error);
    return errorResponse("Could not delete this", {}, 500);
  }
}