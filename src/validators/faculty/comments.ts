import type { ReportReason } from "@/types/facultyComments";

export const COMMENT_LIMIT = 2000;
export const REPLY_LIMIT = 1000;

export function isCommentId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-fA-F]{24}$/.test(value);
}

export function normalizeCommentContent(value: unknown, maximumLength: number): string | null {
  if (typeof value !== "string") return null;
  const content = value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  if (!content || content.length > maximumLength) return null;
  return content;
}

export function isValidToken(token: string | null): token is string {
  return token !== null && /^[a-f0-9]{64}$/i.test(token);
}

export function isReportReason(value: unknown): value is ReportReason {
  return value === "abuse" || value === "private" || value === "false" || value === "spam";
}