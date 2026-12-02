import { addWeeks, parseISO } from "date-fns";
import type { Week } from "./types";
import { weekDates, weekId } from "./dates";
export function newWeek(id: string): Week {
  return {
    id,
    status: "open",
    mode: "balanced",
    focus: [],
    pitSectors: [],
    checkIns: [],
  };
}
export function advanceWeeks(weeks: Week[], id: string): Week[] {
  const latest = weeks.at(-1);
  if (latest?.id === id) return weeks;
  if (!latest) return [newWeek(id)];
  if (latest.id > id) return weeks;
  const next = weeks.map((w) =>
    w.status === "open" ? { ...w, status: "finished" as const } : w,
  );
  let monday = addWeeks(parseISO(weekDates(latest.id)[0]), 1);
  while (weekId(monday) < id) {
    next.push({ ...newWeek(weekId(monday)), status: "finished" });
    monday = addWeeks(monday, 1);
  }
  return [...next, newWeek(id)];
}
