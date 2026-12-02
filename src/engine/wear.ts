import type { Week } from "../data/types";
import { weekDates } from "../data/dates";
import { config as c } from "./config";
export function wearByDay(week: Week) {
  let wear = 0;
  return weekDates(week.id).map((date) => {
    const day = week.checkIns.find((d) => d.date === date);
    wear = day?.rested
      ? Math.max(0, wear - c.recovery)
      : Math.min(
          1,
          wear +
            c.dailyWear +
            (c.rate[week.mode] * (5 - (day?.energy ?? 3))) / 4,
        );
    return wear;
  });
}
