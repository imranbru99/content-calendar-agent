export function dayKey(value: Date) {
  return value.toISOString().slice(0, 10);
}

export function atNoonUtc(key: string) {
  return new Date(`${key}T12:00:00.000Z`);
}

export function isWeekday(value: Date) {
  const day = value.getUTCDay();
  return day !== 0 && day !== 6;
}

export function nextEmptyWeekday(occupied: Iterable<string>, from = new Date()) {
  const taken = new Set(occupied);
  const start = atNoonUtc(dayKey(from));
  for (let i = 0; i < 370; i += 1) {
    const cursor = new Date(start);
    cursor.setUTCDate(start.getUTCDate() + i);
    if (!isWeekday(cursor)) continue;
    const key = dayKey(cursor);
    if (!taken.has(key)) return cursor;
  }
  throw new Error("No empty weekday remains in the next year.");
}

export function mondayOnOrBefore(value: Date) {
  const noon = atNoonUtc(dayKey(value));
  const day = noon.getUTCDay();
  const delta = day === 0 ? -6 : 1 - day;
  noon.setUTCDate(noon.getUTCDate() + delta);
  return noon;
}

export function twoWeekWeekdays(monday: Date) {
  const keys: string[] = [];
  const cursor = new Date(monday);
  while (keys.length < 10) {
    if (isWeekday(cursor)) keys.push(dayKey(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return keys;
}

export function addDays(value: Date, days: number) {
  const next = new Date(value);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}
