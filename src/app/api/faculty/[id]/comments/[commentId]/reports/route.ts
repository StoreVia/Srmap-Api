import { NextRequest, NextResponse } from "next/server";
import { requireStudentResponse } from "@/server/app/requireStudent";
import { readCommentBody } from "@/server/faculty/commentRequests";
import { resolveFaculty } from "@/server/faculty/comments";
import { reportComment } from "@/server/faculty/reports";
import { errorResponse } from "@/server/utils/functions";
import { isCommentId, isReportReason, isValidToken } from "@/validators/faculty/comments";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string; commentId: string }> }) {
  const auth = await requireStudentResponse(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { id, commentId } = await params;
    const body = await readCommentBody(req, 2048);
    if (body instanceof NextResponse) return body;
    const token = req.headers.get("x-anonymous-voter");
    const target = body.replyId ?? commentId;
    if (!isValidToken(token) || !isCommentId(target) || !isReportReason(body.reason)) return errorResponse("Invalid report");

    const faculty = await resolveFaculty(id);
    const saved = faculty && (await reportComment(faculty, body.replyId ? "reply" : "comment", target, body.reason, token));
    if (!saved) return errorResponse("Comment or reply not found", {}, 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Could not save a comment report", error);
    return errorResponse("Could not send the report", {}, 500);
  }
}