import { NextRequest, NextResponse } from "next/server";
import { errorResponse, requireAuthResponse } from "@/server/utils/functions";
import { getInternalsStatistics } from "@/server/srmapi/exams/internalsStatistics";
import { parseComparisonScope } from "@/validators/srmapi/comparison";

export async function POST(req: NextRequest) {
  const auth = await requireAuthResponse(req);
  if (auth instanceof NextResponse) return auth;

  const body = await req.json().catch(() => null);
  const request = parseComparisonScope(body);
  if (typeof request === "string") return errorResponse(request);

  try {
    const { username, password } = auth.payload;
    const statistics = await getInternalsStatistics(username, password, request, body?.refresh === true);
    if (!statistics) return errorResponse("Refresh your profile or choose an available section.");
    return NextResponse.json({ success: true, statistics });
  } catch (error) {
    console.error("Could not load internals statistics", error);
    return errorResponse("Could not load comparison data.", {}, 500);
  }
}
