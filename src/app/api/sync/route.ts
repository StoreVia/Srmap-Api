import { useMongo } from "@/lib/database/useMongo";
import { NextRequest, NextResponse } from "next/server";
import { requireAuthResponse, errorResponse } from "@/server/utils/functions";
import { ALLOWED_SYNC_KEYS, type SyncedSettingsKey } from "@/shared/utils/syncedSettings";

function filterAllowedSettings(rawSettings: Record<string, any>): Partial<Record<SyncedSettingsKey, any>> {
  const filtered: Partial<Record<SyncedSettingsKey, any>> = {};
  if (!rawSettings || typeof rawSettings !== "object") return filtered;

  for (const key of ALLOWED_SYNC_KEYS) {
    if (key === "facultyGuidelinesSeen" && rawSettings[key] !== true) continue;
    if (key in rawSettings && rawSettings[key] !== undefined) {
      if (key === "startupPage" && rawSettings[key] === "dashboard") {
        filtered[key] = "default";
      } else {
        filtered[key] = rawSettings[key];
      }
    }
  }
  return filtered;
}

export async function GET(req: NextRequest) {
  const auth = await requireAuthResponse(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const username = auth.payload.username;
    const initDb = await useMongo();
    const db = initDb.db("college_db");
    const userCol = db.collection("users");
    const notifCol = db.collection("notifications");

    const existingUser = await userCol.findOne({
      username: { $regex: new RegExp(`^${username}$`, "i") },
    });

    if (existingUser?.settings?.startupPage === "dashboard") {
      await userCol.updateOne(
        { _id: existingUser._id },
        { $set: { "settings.startupPage": "default" } }
      );
    }

    const dbSettings = filterAllowedSettings(existingUser?.settings || {});

    const notifications = await notifCol
      .find({}, { projection: { _id: 0, notificationBy: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      notifications,
      settings: dbSettings,
    });
  } catch (err) {
    console.error("Error in GET /api/sync:", err);
    return errorResponse(undefined, {}, 500);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAuthResponse(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const username = auth.payload.username;
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const incomingSettings = filterAllowedSettings(body.settings || body);

    const initDb = await useMongo();
    const db = initDb.db("college_db");
    const userCol = db.collection("users");
    const notifCol = db.collection("notifications");

    const existingUser = await userCol.findOne({
      username: { $regex: new RegExp(`^${username}$`, "i") },
    });

    const currentDbSettings = existingUser?.settings || {};
    const finalSettings = { ...currentDbSettings, ...incomingSettings };
    if (finalSettings.startupPage === "dashboard") {
      finalSettings.startupPage = "default";
      incomingSettings.startupPage = "default";
    }

    if (Object.keys(incomingSettings).length > 0) {
      const fields = Object.entries(incomingSettings).map(([key, value]) => [`settings.${key}`, value]);
      await userCol.updateOne(
        { username: existingUser?.username || username },
        { $set: Object.fromEntries(fields) },
        { upsert: true }
      );
    }

    const filteredFinal = filterAllowedSettings(finalSettings);

    const notifications = await notifCol
      .find({}, { projection: { _id: 0, notificationBy: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      notifications,
      settings: filteredFinal,
    });
  } catch (err) {
    console.error("Error in POST /api/sync:", err);
    return errorResponse(undefined, {}, 500);
  }
}