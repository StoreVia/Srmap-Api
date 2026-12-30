import { NextRequest, NextResponse } from "next/server";
import { deleteAppToken, issueAppToken } from "@/server/app/accessTokens";
import { identifyStudent, type StudentFailure } from "@/server/app/identifyStudent";
import { errorResponse } from "@/server/utils/functions";
import { PARAMETERS } from "@/shared/utils/messages";
import { SESSION_ID } from "@/validators/srmapi/session";

const STATUS: Record<StudentFailure, number> = { session: 401, portal: 503, blocked: 403 };

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const sessionId = body?.sessionId;
  if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) return errorResponse(PARAMETERS);

  try {
    const student = await identifyStudent(sessionId);
    if ("failure" in student) return errorResponse(student.message, { code: student.failure }, STATUS[student.failure]);
    return NextResponse.json({ success: true, accessToken: await issueAppToken(student.username, "faculty") });
  } catch (error) {
    console.error("Could not open the faculty page for the app", error);
    return errorResponse("Could not load the faculty page.", {}, 500);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await deleteAppToken(req);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Could not delete an app access token", error);
    return errorResponse(undefined, {}, 500);
  }
}