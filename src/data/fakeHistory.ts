import { addWeeks, parseISO } from "date-fns";
import { weekId, weekDates } from "./dates";
import type { Week } from "./types";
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
      pitDays: [dates[3]],
      checkIns: dates
        .filter(() => sample() > 0.18)
        .map((date) => ({
          date,
          energy: ([1, 2, 3, 4, 5] as const)[Math.floor(sample() * 5)],
          onPlan: (["no", "partly", "yes"] as const)[Math.floor(sample() * 3)],
          rested: sample() < 0.3,
        })),
    };
  });
}
