import { createHash, randomBytes } from "crypto";
import { NextRequest } from "next/server";
import { useMongo } from "@/lib/database/useMongo";

interface AppAccessToken {
  _id: string;
  username: string;
  expiresAt: Date;
}

const LIFETIME_MINUTES = 15;

let index: Promise<string> | undefined;

async function getTokens() {
  const tokens = (await useMongo()).db("college_db").collection<AppAccessToken>("appAccessTokens");
  index ??= tokens.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch((error) => {
    index = undefined;
    throw error;
  });
  await index;
  return tokens;
}

function readBearer(req: NextRequest): string | null {
  return req.headers.get("authorization")?.match(/^Bearer ([\w-]{43})$/)?.[1] ?? null;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueAppToken(username: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const tokens = await getTokens();
  await tokens.insertOne({ _id: hashToken(token), username, expiresAt: new Date(Date.now() + LIFETIME_MINUTES * 60 * 1000) });
  return token;
}

export async function readAppToken(req: NextRequest): Promise<string | null> {
  const token = readBearer(req);
  if (!token) return null;
  const tokens = await getTokens();
  const saved = await tokens.findOne({ _id: hashToken(token), expiresAt: { $gt: new Date() } });
  return saved?.username ?? null;
}

export async function deleteAppToken(req: NextRequest): Promise<void> {
  const token = readBearer(req);
  if (!token) return;
  const tokens = await getTokens();
  await tokens.deleteOne({ _id: hashToken(token) });
}