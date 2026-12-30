import { NextRequest, NextResponse } from "next/server";
import { errorResponse, isBlocked, requireAuthResponse } from "@/server/utils/functions";
import { USER_BLOCKED } from "@/shared/utils/messages";
import { hasAppToken, readAppToken } from "./accessTokens";

export async function requireStudentResponse(req: NextRequest): Promise<{ payload: { username: string } } | NextResponse> {
  if (!hasAppToken(req)) return requireAuthResponse(req);
  const username = await readAppToken(req, "faculty");
  if (!username) return errorResponse("This access has ended. Continue again.", { code: "token" }, 401);
  if (await isBlocked(username)) return errorResponse(USER_BLOCKED, { code: "blocked" }, 403);
  return { payload: { username } };
}