import { fetchFromWebsite, type WebsiteData } from "@/server/srmapi/fetchData";
import { isBlocked } from "@/server/utils/functions";
import { USER_BLOCKED } from "@/shared/utils/messages";

export type StudentFailure = "session" | "portal" | "blocked";

export interface AppFailure<T extends string> {
  failure: T;
  message: string;
}

export const PORTAL_DOWN: AppFailure<"portal"> = { failure: "portal", message: "The college site is not answering the Srmapi server. Try again later." };

export async function identifyStudent(sessionId: string): Promise<{ username: string; data: WebsiteData } | AppFailure<StudentFailure>> {
  let data: WebsiteData | null;
  try {
    data = await fetchFromWebsite(sessionId);
  } catch {
    return PORTAL_DOWN;
  }
  if (!data) return PORTAL_DOWN;

  const username = data.profile.registerNo?.replace(/\s+/g, "").toUpperCase();
  if (!username) return { failure: "session", message: "The college site ended the session." };
  if (await isBlocked(username)) return { failure: "blocked", message: USER_BLOCKED };
  return { username, data };
}