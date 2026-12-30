import { NextResponse } from "next/server";
import { iosReleasesUrl } from "@/config/apps";
import { getLatestIpaUrl } from "@/server/apps/ios";

export async function GET() {
  const url = await getLatestIpaUrl();
  return NextResponse.redirect(url ?? iosReleasesUrl, { status: 302, headers: { "Cache-Control": "no-store" } });
}