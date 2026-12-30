import { NextRequest, NextResponse } from "next/server";
import { dismissReports, listReports, removeReported } from "@/server/faculty/reports";
import { errorResponse, requireAuthResponseAdmin } from "@/server/utils/functions";
import { isCommentId } from "@/validators/faculty/comments";

export async function GET(req: NextRequest) {
  const auth = await requireAuthResponseAdmin(req);
  if (auth instanceof NextResponse) return auth;
  try {
    return NextResponse.json({ success: true, data: await listReports() });
  } catch (error) {
    console.error("Could not load comment reports", error);
    return errorResponse("Could not load reports", {}, 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthResponseAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const body = await req.json().catch(() => null);
  if (!isCommentId(body?.id) || !["remove", "keep"].includes(body.action)) return errorResponse("Invalid action");
  try {
    if (body.action === "keep") await dismissReports(body.id);
    else if (!(await removeReported(body.id))) return errorResponse("Report not found", {}, 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Could not handle a comment report", error);
    return errorResponse("Could not update the report", {}, 500);
  }
}