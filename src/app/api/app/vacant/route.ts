import { NextRequest, NextResponse } from "next/server";
import { openVacantRooms, type VacantFailure } from "@/server/app/openVacantRooms";
import { errorResponse } from "@/server/utils/functions";
import { PARAMETERS } from "@/shared/utils/messages";
import ROOM_TYPES from "@/types/server/room";
import { SESSION_ID } from "@/validators/srmapi/session";

const STATUS: Record<VacantFailure, number> = { session: 401, portal: 503, blocked: 403, timetables: 503 };

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const sessionId = body?.sessionId;
  if (typeof sessionId !== "string" || !SESSION_ID.test(sessionId)) return errorResponse(PARAMETERS);

  try {
    const result = await openVacantRooms(sessionId);
    if ("failure" in result) return errorResponse(result.message, { code: result.failure }, STATUS[result.failure]);
    return NextResponse.json({ success: true, rooms: result.rooms, types: ROOM_TYPES });
  } catch (error) {
    console.error("Could not load vacant rooms for the app", error);
    return errorResponse("Could not load vacant rooms.", {}, 500);
  }
}