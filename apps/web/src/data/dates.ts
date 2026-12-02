import { addDays, format, parse, startOfISOWeek } from "date-fns";
export const weekId = (date: Date) => format(date, "RRRR-'W'II");
export const localDate = (date: Date) => format(date, "yyyy-MM-dd");
export const today = (offset = 0) => localDate(addDays(new Date(), offset));
export function weekDates(id: string) {
  const monday = startOfISOWeek(parse(id, "RRRR-'W'II", new Date()));
  return Array.from({ length: 7 }, (_, i) => localDate(addDays(monday, i)));
}
