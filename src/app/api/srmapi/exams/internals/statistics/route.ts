import { NextRequest, NextResponse } from "next/server";
import { errorResponse, requireAuthResponse } from "@/server/utils/functions";
import { getInternalsStatistics } from "@/server/srmapi/exams/internalsStatistics";
import { MAX_COMPARISON_SECTIONS, type InternalsComparisonScope } from "@/types/internals";

function parseScope(body: unknown): InternalsComparisonScope | string {
  const { scope, section, sections } = (body ?? {}) as Record<string, unknown>;
  if (scope === "campus") return { scope };
  if (scope === "section") {
    if (typeof section !== "string" || !section.trim()) return "Choose a section.";
    return { scope, section };
  }
  if (scope === "sections") {
    if (
      !Array.isArray(sections) ||
      sections.length === 0 ||
      sections.length > MAX_COMPARISON_SECTIONS ||
      !sections.every((item) => typeof item === "string" && item.trim())
    ) {
      return `Choose between one and ${MAX_COMPARISON_SECTIONS} sections.`;
    }
    return { scope, sections };
  }
  return "Choose a valid comparison scope.";
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthResponse(req);
  if (auth instanceof NextResponse) return auth;

  const body = await req.json().catch(() => null);
  const request = parseScope(body);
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
