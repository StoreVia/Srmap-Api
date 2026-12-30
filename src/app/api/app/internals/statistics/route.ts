import { NextRequest, NextResponse } from "next/server";
import { readAppToken } from "@/server/app/accessTokens";
import { getInternalsStatistics } from "@/server/srmapi/exams/internalsStatistics";
import { errorResponse, isBlocked } from "@/server/utils/functions";
import { USER_BLOCKED } from "@/shared/utils/messages";
import { parseComparisonScope } from "@/validators/srmapi/comparison";

export async function POST(req: NextRequest) {
  try {
    const username = await readAppToken(req, "internals");
    if (!username) return errorResponse("This access has ended. Continue again.", { code: "token" }, 401);
    if (await isBlocked(username)) return errorResponse(USER_BLOCKED, { code: "blocked" }, 403);

    const body = await req.json().catch(() => null);
    const request = parseComparisonScope(body);
    if (typeof request === "string") return errorResponse(request);

    const statistics = await getInternalsStatistics(username, "", request, body?.refresh === true);
    if (!statistics) return errorResponse("Choose an available section.");
    return NextResponse.json({ success: true, statistics });
  } catch (error) {
    console.error("Could not load app comparison data", error);
    return errorResponse("Could not load comparison data.", {}, 500);
  }
}