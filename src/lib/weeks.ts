/**
 * Práce s týdny a kapacitou. Týden = datum pondělí "2026-12-07" (UTC, bez
 * časových pásem). Nic tu nečte aktuální čas; "dnes" přichází zvenku.
 */

const DAY = 86_400_000;

export const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export const toIso = (time: number) => new Date(time).toISOString().slice(0, 10);

/** Pondělí týdne, do kterého datum patří. */
export function weekOf(iso: string) {
  const time = toTime(iso);
  const weekday = (new Date(time).getUTCDay() + 6) % 7; // po = 0
  return toIso(time - weekday * DAY);
}

export const addWeeks = (week: string, count: number) => toIso(toTime(week) + count * 7 * DAY);
export const addDays = (iso: string, count: number) => toIso(toTime(iso) + count * DAY);

/** Počet týdnů od `a` do `b` (b − a). */
export const weeksBetween = (a: string, b: string) =>
  Math.round((toTime(b) - toTime(a)) / (7 * DAY));

export function weekRange(from: string, count: number) {
  return Array.from({ length: count }, (_, i) => addWeeks(from, i));
}

/** ISO číslo týdne (T49). */
export function isoWeekNumber(week: string) {
  const date = new Date(toTime(week) + 3 * DAY); // čtvrtek téhož týdne
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.ceil(((date.getTime() - yearStart) / DAY + 1) / 7);
}

/** "7.–11. 12." nebo "28. 12.–1. 1." */
export function weekLabel(week: string) {
  const start = new Date(toTime(week));
  const end = new Date(toTime(week) + 4 * DAY);
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  return sameMonth
    ? `${start.getUTCDate()}.–${end.getUTCDate()}. ${end.getUTCMonth() + 1}.`
    : `${start.getUTCDate()}. ${start.getUTCMonth() + 1}.–${end.getUTCDate()}. ${end.getUTCMonth() + 1}.`;
}

// ---------------------------------------------------------------------------
// České státní svátky (pevné + Velký pátek a Velikonoční pondělí)
// ---------------------------------------------------------------------------

/** Velikonoční neděle (anonymní gregoriánský algoritmus). */
function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(year, month - 1, day);
}

const FIXED = [
  ["01-01", "Nový rok, Den obnovy českého státu"],
  ["05-01", "Svátek práce"],
  ["05-08", "Den vítězství"],
  ["07-05", "Cyril a Metoděj"],
  ["07-06", "Jan Hus"],
  ["09-28", "Den české státnosti"],
  ["10-28", "Vznik Československa"],
  ["11-17", "Den boje za svobodu a demokracii"],
  ["12-24", "Štědrý den"],
  ["12-25", "1. svátek vánoční"],
  ["12-26", "2. svátek vánoční"],
] as const;

const holidayCache = new Map<number, Map<string, string>>();

export function czechHolidays(year: number) {
  let holidays = holidayCache.get(year);
  if (!holidays) {
    holidays = new Map(FIXED.map(([md, name]) => [`${year}-${md}`, name]));
    const easter = easterSunday(year);
    holidays.set(toIso(easter - 2 * DAY), "Velký pátek");
    holidays.set(toIso(easter + DAY), "Velikonoční pondělí");
    holidayCache.set(year, holidays);
  }
  return holidays;
}

/** Svátky připadající na pracovní dny (po–pá) daného týdne. */
export function holidaysInWeek(week: string) {
  const found: { date: string; name: string }[] = [];
  for (let i = 0; i < 5; i += 1) {
    const date = addDays(week, i);
    const name = czechHolidays(Number(date.slice(0, 4))).get(date);
    if (name) found.push({ date, name });
  }
  return found;
}

/**
 * Kapacita člověka v týdnu v hodinách: hodin na MD × (MD v týdnu − svátky).
 * Plný úvazek 6,5 h × 5 = 32,5 h.
 */
export function weekCapacity(
  person: { hoursPerMd: number; mdPerWeek: number },
  week: string,
) {
  const days = Math.max(0, person.mdPerWeek - holidaysInWeek(week).length);
  return person.hoursPerMd * days;
}

/** Rozložení odhadu úkolu do týdnů (rovnoměrně). */
export function taskHoursPerWeek(task: {
  estimateHours: number | null;
  startWeek: string | null;
  endWeek: string | null;
}) {
  if (task.estimateHours == null || !task.startWeek || !task.endWeek) return 0;
  return task.estimateHours / (weeksBetween(task.startWeek, task.endWeek) + 1);
}
