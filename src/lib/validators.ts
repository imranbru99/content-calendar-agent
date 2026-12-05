import { CHANNEL_KINDS, POST_STATUSES } from "@/lib/constants";
import { atNoonUtc, dayKey, isWeekday } from "@/lib/planner";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MEDIA_PATH = /^\/(?:media|uploads)\/[A-Za-z0-9._-]+$/;

export function textValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function firstQuery(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function checkedYes(formData: FormData, name: string) {
  return formData.getAll(name).includes("yes");
}

export function isOneOf<T extends string>(value: string, options: readonly T[]): value is T {
  return (options as readonly string[]).includes(value);
}

export function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("\n") || value.includes("\r")) {
    return "/dashboard";
  }
  return value.slice(0, 200);
}

export function landingPath(role: string, nextPath: string) {
  if (nextPath && nextPath !== "/dashboard" && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
    return nextPath.slice(0, 200);
  }
  if (role === "ADMIN" || role === "STAFF") return "/admin";
  return "/dashboard";
}

export function appPath(desk: boolean, path: string) {
  return desk ? `/admin${path}` : path;
}

export function validateEmail(email: string) {
  if (!EMAIL.test(email) || email.length > 120) return "email" as const;
  return null;
}

export function validatePassword(password: string) {
  if (password.length < 8 || password.length > 72) return "password" as const;
  return null;
}

export function validatePersonName(name: string) {
  if (name.length < 2 || name.length > 80) return "name" as const;
  return null;
}

export function validatePhone(phone: string) {
  if (!phone) return null;
  if (phone.length < 7 || phone.length > 30 || !/^[0-9+().\-\s]+$/.test(phone)) return "phone" as const;
  return null;
}

export function validateAddress(address: string) {
  if (address.length > 160) return "address" as const;
  return null;
}

export function parseBounded(raw: string, min: number, max: number) {
  if (raw.length < min || raw.length > max) return null;
  return raw;
}

export function validateSlug(slug: string) {
  if (!SLUG.test(slug) || slug.length > 80) return "slug" as const;
  return null;
}

export function validateKind(value: string) {
  return isOneOf(value, CHANNEL_KINDS);
}

export function validateStatus(value: string) {
  return isOneOf(value, POST_STATUSES);
}

export function validateMediaPath(value: string) {
  return MEDIA_PATH.test(value);
}

export function parseWeekday(raw: string): Date | "weekend" | "range" | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const date = atNoonUtc(raw);
  if (Number.isNaN(date.getTime()) || dayKey(date) !== raw) return null;
  const today = atNoonUtc(dayKey(new Date()));
  const min = new Date(today);
  min.setUTCFullYear(min.getUTCFullYear() - 2);
  const max = new Date(today);
  max.setUTCFullYear(max.getUTCFullYear() + 2);
  if (date < min || date > max) return "range";
  if (!isWeekday(date)) return "weekend";
  return date;
}

export function parseSort(raw: string) {
  if (!/^\d{1,3}$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > 999) return null;
  return value;
}

export function weekdayError(value: Date | "weekend" | "range" | null) {
  if (value === "weekend") return "weekend" as const;
  if (value === "range") return "date-range" as const;
  if (value === null) return "date" as const;
  return null;
}
