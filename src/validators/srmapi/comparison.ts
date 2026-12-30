import { MAX_COMPARISON_SECTIONS, type InternalsComparisonScope } from "@/types/internals";

export function parseComparisonScope(body: unknown): InternalsComparisonScope | string {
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