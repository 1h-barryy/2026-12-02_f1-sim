import { config } from "./config";
import { sectorIds, type Week } from "../data/types";
import { weekDates } from "../data/dates";
export function engineerLine(week: Week, date: string): string | undefined {
  let tough = 0;
  const dates = weekDates(week.id);
  for (const d of dates) {
    const day = week.checkIns.find((c) => c.date === d);
    for (const sector of sectorIds) {
      const entry = day?.sectors[sector];
      tough =
        entry &&
        !entry.isBreak &&
        (entry.feel === "okay" || entry.feel === "drained")
          ? tough + 1
          : 0;
      if (d === date && tough >= config.toughStreak)
        return "Three tough sectors in a row without a stop. Tires are going off.";
    }
    if (d === date) break;
  }
  if (week.pitSectors.some((p) => p.date === dates[dates.indexOf(date) + 1]))
    return "You have a pit stop planned tomorrow.";
}
