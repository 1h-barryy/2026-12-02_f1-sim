import { addWeeks, parseISO } from "date-fns";
import { weekId, weekDates } from "./dates";
import { feels, sectorIds, type Week } from "./types";
export function fakeHistory(count: number, seed: number, end: string): Week[] {
  function sample() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  }
  return Array.from({ length: count }, (_, i) => {
    const id = weekId(addWeeks(parseISO(end), i - count)),
      dates = weekDates(id);
    return {
      id,
      status: "finished",
      mode: "balanced",
      focus: [{ id: "rest", text: "Time outside", colorSlot: 0 }],
      pitSectors: [{ date: dates[3], sector: "evening" }],
      checkIns: dates
        .filter(() => sample() > 0.18)
        .map((date) => ({
          date,
          sectors: Object.fromEntries(
            sectorIds.map((sector) => [
              sector,
              {
                feel: feels[Math.floor(sample() * 4)],
                isBreak: sample() < 0.3,
                focusId: "rest",
              },
            ]),
          ),
        })),
    };
  });
}
