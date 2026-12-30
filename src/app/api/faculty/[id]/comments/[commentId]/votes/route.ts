import { NextRequest, NextResponse } from "next/server";
import { requireStudentResponse } from "@/server/app/requireStudent";
import { errorResponse } from "@/server/utils/functions";
import { resolveFaculty, setCommentVote } from "@/server/faculty/comments";
import { readCommentBody } from "@/server/faculty/commentRequests";
import { isValidToken } from "@/validators/faculty/comments";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string; commentId: string }> }) {
  const auth = await requireStudentResponse(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { id, commentId } = await params;
    const faculty = await resolveFaculty(id);
    if (!faculty) return errorResponse("Faculty not found", {}, 404);

    const body = await readCommentBody(req, 2048);
    if (body instanceof NextResponse) return body;
    const targetType = body.targetType;
    const replyId = typeof body.replyId === "string" ? body.replyId : null;
    const vote = body.vote;
    const voterToken = req.headers.get("x-anonymous-voter");

    if (targetType !== "comment" && targetType !== "reply") {
      return errorResponse("Invalid vote target", {}, 400);
    }
    if (vote !== null && vote !== "like" && vote !== "dislike") {
      return errorResponse("Vote must be like, dislike, or null", {}, 400);
    }
    if (!isValidToken(voterToken)) return errorResponse("Invalid anonymous voter token", {}, 400);

    const result = await setCommentVote(faculty.facultyId, commentId, targetType, replyId, voterToken, vote);
    if (!result) return errorResponse("Comment or reply not found", {}, 404);
    return NextResponse.json({ success: true, data: { viewerVote: vote } });
  } catch {
    return errorResponse("Failed to record vote", {}, 500);
  }
}
