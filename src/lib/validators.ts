import { KICK_MAX, WEEK_MAX, WEEK_MIN } from "@/lib/constants";
import { isFutureDay, parseDay } from "@/lib/format";

export type SittingInput = {
  weekNumber: number;
  kickCount: number;
  satOn: Date;
  note: string;
};

function parseWhole(raw: string, min: number, max: number) {
  if (!/^\d+$/.test(raw)) return null;
  const number = Number(raw);
  if (!Number.isInteger(number) || number < min || number > max) return null;
  return number;
}

export function parseSitting(formData: FormData): { ok: true; data: SittingInput } | { ok: false; error: string } {
  const weekNumber = parseWhole(String(formData.get("weekNumber") || "").trim(), WEEK_MIN, WEEK_MAX);
  const kickCount = parseWhole(String(formData.get("kickCount") || "").trim(), 0, KICK_MAX);
  const satOn = parseDay(String(formData.get("satOn") || ""));
  const note = cleanText(formData.get("note"), 400);

  if (weekNumber == null) {
    return { ok: false, error: "Enter the week number you were given, from 1 to 42." };
  }
  if (kickCount == null) {
    return { ok: false, error: "Enter a whole kick count from 0 to 500. That bound is a form limit, not a health range." };
  }
  if (!satOn) return { ok: false, error: "Enter the calendar day of the sitting." };
  if (isFutureDay(satOn)) return { ok: false, error: "The sitting date cannot be later than today." };
  if (satOn.getUTCFullYear() < 2000) return { ok: false, error: "Weekline keeps sitting dates from 2000 onward." };
  return { ok: true, data: { weekNumber, kickCount, satOn, note } };
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function cleanBody(value: FormDataEntryValue | null, max: number) {
  return String(value || "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

const NEXT_ROOTS = [
  "/dashboard",
  "/sittings",
  "/days",
  "/weeks",
  "/calendar",
  "/export",
  "/guide",
  "/notifications",
  "/profile",
  "/settings",
  "/admin",
];

export function safeNext(value: FormDataEntryValue | string | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/dashboard";
  }
  const path = value.split("?")[0];
  if (NEXT_ROOTS.some((root) => path === root || path.startsWith(`${root}/`))) return path;
  return "/dashboard";
}
