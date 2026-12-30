import { NextRequest, NextResponse } from "next/server";
import { deleteAppToken } from "@/server/app/accessTokens";
import { openComparison, type ComparisonFailure } from "@/server/app/openComparison";
import { errorResponse } from "@/server/utils/functions";
import { PARAMETERS } from "@/shared/utils/messages";
import { SESSION_ID } from "@/validators/srmapi/session";

const STATUS: Record<ComparisonFailure, number> = { session: 401, portal: 503, profile: 422, blocked: 403 };

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const sessionId = body?.sessionId;
  if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) return errorResponse(PARAMETERS);

  try {
    const result = await openComparison(sessionId, body.update === true);
    if ("failure" in result) return errorResponse(result.message, { code: result.failure }, STATUS[result.failure]);
    return NextResponse.json({ success: true, accessToken: result.accessToken });
  } catch (error) {
    console.error("Could not open an app comparison", error);
    return errorResponse("Could not load comparison data.", {}, 500);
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