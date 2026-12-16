import { load } from "cheerio";
import { DateTime } from "luxon";
import type { AttendanceDay, HourlyAttendance } from "@/types/hourlyAttendance";

const statusCodes: Record<string, string> = {
  PRESENT: "P",
  ABSENT: "A",
  "ON DUTY": "OD",
  "MEDICAL LEAVE": "ML",
  "CASUAL LEAVE": "CL",
  "DISCIPLINARY ACTION": "DA",
  "LATE COMER": "LA",
};

function readStatus(text: string, classes: string) {
  const value = text.trim().toUpperCase();
  if (value && !/^[-–—]+$/.test(value)) return statusCodes[value] ?? value;
  for (const name of classes.toUpperCase().split(/\s+/)) {
    if (statusCodes[name]) return statusCodes[name];
    if (["P", "A", "CL", "ML", "OD", "DA", "LA"].includes(name)) return name;
  }
  return null;
}

function readDate(text: string) {
  const date = text.trim().replace(/[-,\s]+[a-z]+$/i, "");
  for (const format of ["d-MMM-yyyy", "d-MM-yyyy", "d/MM/yyyy", "yyyy-MM-dd"]) {
    const parsed = DateTime.fromFormat(date, format, { locale: "en", zone: "utc" });
    if (parsed.isValid) return parsed.toISODate();
  }
  return null;
}

export function parseHourlyAttendance(html: string): (HourlyAttendance & { registerNo?: string }) | null {
  const $ = load(html);
  const table = $("table")
    .filter(
      (_, element) =>
        $(element).hasClass("att-table") || /^attendance date$/i.test($(element).find("th").first().text().trim()),
    )
    .last();
  const headers = table.find("tr").first().children("th, td");
  const periods = headers
    .slice(1)
    .map((index, cell) => $(cell).text().trim() || String(index + 1))
    .get();
  const days: AttendanceDay[] = [];
  const empty = /no (?:attendance |data |records? )*(?:available|found|to display)|no records?\b/i;
  const hasSummary = $("#hdnHrsPresent, #hdnTotalHours, #hdnPresentPercentage").length > 0;
  if (!table.length && !hasSummary && !(/hour[ -]*wise attendance/i.test(html) && empty.test($("body").text()))) {
    return null;
  }

  if (table.length && headers.length < 2 && !empty.test(table.text())) return null;
  for (const row of table.find("tr").slice(1).toArray()) {
    const cells = $(row).children("td, th");
    const label = cells.first().text().trim();
    if (!label || empty.test(label) || /^total/i.test(label)) continue;
    const date = readDate(label);
    if (!date || cells.length < 2) return null;
    const values: AttendanceDay["periods"] = [];
    for (const cell of cells.slice(1).toArray()) {
      const entry = $(cell);
      const status = readStatus(entry.text(), entry.attr("class") || "");
      const span = Number(entry.attr("colspan") || 1);
      if (!Number.isInteger(span) || span < 1 || span > 48) return null;
      for (let i = 0; i < span; i++) values.push(status);
    }
    while (periods.length < values.length) periods.push(String(periods.length + 1));
    days.push({ date, periods: values });
  }
  for (const day of days) {
    while (day.periods.length < periods.length) day.periods.push(null);
  }
  days.sort((a, b) => b.date.localeCompare(a.date));

  function number(id: string, cell?: number) {
    const values = [cell && $("#td_" + cell).text(), $("#" + id).attr("value")];
    for (const raw of values) {
      const clean = String(raw ?? "")
        .trim()
        .replace(/%$/, "");
      if (/^\d+(?:\.\d+)?$/.test(clean) && Number.isFinite(Number(clean))) return Number(clean);
    }
    return null;
  }

  const percentage = number("hdnPresentPercentage", 9);
  const calculation = $(".well")
    .filter((_, element) => /calculation.*overall attendance/i.test($(element).text()))
    .first();
  calculation.find("br").replaceWith("\n");
  const headings = $(".panel-heading").map((_, element) => $(element).text()).get().join(" ");
  const registerNo = headings.match(/Register\s*No\.?\s*:?\s*(AP[A-Z0-9_-]+)/i)?.[1];
  return {
    registerNo,
    periods,
    days,
    summary: {
      calculation: calculation.text().trim().replace(/\s*\n\s*/g, "\n") || null,
      workingDays: number("hdnWorkingDays", 1),
      totalHours: number("hdnTotalHours", 10),
      present: number("hdnHrsPresent", 2),
      absent: number("hdnHrsOverAllAbsent", 7),
      percentage: percentage !== null && percentage <= 100 ? percentage : null,
      leave: number("hdnHrsAbsent", 3),
      CL: number("hdnCL", 4),
      ML: number("hdnML", 5),
      OD: number("hdnOD", 6),
      DA: number("hdnDA", 8),
      LA: number("hdnLA"),
    },
  };
}
