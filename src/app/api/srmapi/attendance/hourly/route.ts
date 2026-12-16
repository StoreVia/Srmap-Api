import { NextRequest, NextResponse } from "next/server";
import { fetchHourlyAttendance } from "@/server/srmapi/attendance/fetchHourlyAttendance";
import { errorResponse, requireAuthResponse } from "@/server/utils/functions";

function sessionRequired() {
  return errorResponse(
    "Start a new student portal session to view hourly attendance.",
    { sessionExpired: true },
    409,
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthResponse(req);
  if (auth instanceof NextResponse) return auth;

  const body = await req.json().catch(() => null);
  const sessionId = body?.sessionId;
  if (typeof sessionId !== "string" || !/^[A-Za-z0-9._-]{1,256}$/.test(sessionId)) {
    return sessionRequired();
  }

  try {
    const result = await fetchHourlyAttendance(sessionId, auth.payload.username);
    if (result.error === "expired") return sessionRequired();
    if (result.error === "format")
      return errorResponse("The portal returned an unrecognized attendance report.", {}, 502);
    if (result.error) return errorResponse("The student portal is unavailable. Please try again.", {}, 503);

    return NextResponse.json(
      { success: true, report: result.report },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return errorResponse("Could not load hourly attendance. Please try again.", {}, 500);
  }
}
