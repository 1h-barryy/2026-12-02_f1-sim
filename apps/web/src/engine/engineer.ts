import { config } from "./config";
import { sectorIds, type Week } from "../data/types";
import { weekDates } from "../data/dates";
export function engineerLine(
  week: Week,
  date: string,
  elapsed?: number,
  bestElapsed?: number,
): string | undefined {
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
  if (
    elapsed !== undefined &&
    bestElapsed !== undefined &&
    elapsed <= bestElapsed
  )
    return "You are on pace with your best week.";
  const index = dates.indexOf(date);
  if (index < 2) return;
  const recent = dates.slice(index - 2, index + 1);
  const touched = new Set(
    week.checkIns
      .filter((day) => recent.includes(day.date))
      .flatMap((day) =>
        Object.values(day.sectors).map((entry) => entry.focusId),
      ),
  );
  const focus = week.focus.find((item) => !touched.has(item.id));
  if (focus) return `If you like, make a little room for "${focus.text}".`;
}
