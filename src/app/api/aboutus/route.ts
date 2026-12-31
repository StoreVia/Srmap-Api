import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { useMongo } from "@/lib/database/useMongo";
import { errorResponse, requireAuthResponse, requireAuthResponseAdmin } from "@/server/utils/functions";

const members = ["azam", "surya", "brahmendra", "lucky"];
const dayInIndia = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" });

async function visits() {
  return (await useMongo()).db("college_db").collection<{
    _id: string;
    lastVisit: string;
    members?: string[];
  }>("aboutus_visits");
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthResponse(req);
  if (auth instanceof NextResponse) return auth;

  const event = await req.json().catch(() => null);
  const click = event?.type === "click" && members.includes(event.member);
  if (!click && event?.type !== "visit") return errorResponse("Invalid About Us event");

  try {
    const id = createHmac("sha256", process.env.ACCESS_SECRET!)
      .update("aboutus:" + auth.payload.username.trim().toUpperCase())
      .digest("hex");
    // One document per account. A click also establishes a visit if the page request failed.
    await (await visits()).updateOne(
      { _id: id },
      {
        $max: { lastVisit: dayInIndia.format() },
        ...(click ? { $addToSet: { members: event.member } } : {}),
      },
      { upsert: true },
    );
    return new NextResponse(null, { status: 204 });
  } catch {
    return errorResponse("Could not record About Us activity", {}, 500);
  }
}

export async function GET(req: NextRequest) {
  const auth = await requireAuthResponseAdmin(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const collection = await visits();
    const [today, total, ...counts] = await Promise.all([
      collection.countDocuments({ lastVisit: dayInIndia.format() }),
      collection.countDocuments({ lastVisit: { $exists: true } }),
      ...members.map(member => collection.countDocuments({ members: member })),
    ]);
    return NextResponse.json({
      today, total,
      clicks: Object.fromEntries(members.map((member, index) => [member, counts[index]])),
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return errorResponse("Could not load About Us counts", {}, 500);
  }
}
