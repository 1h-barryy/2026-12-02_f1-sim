import type { Week, RaceResult } from "../data/types";
import { config } from "./config";
import { lapTime, race, totals, type GhostTimes } from "./race";
import { sectorScore, type Score } from "./sectorScore";
export function season(weeks: Week[], score: Score = sectorScore) {
  const history: { week: Week; result: RaceResult; grid: GhostTimes }[] = [];
  const rookie = totals(Array(7).fill(lapTime(config.rookieScore, 0)));
  let grid: GhostTimes = { rookie };
  let best: number[] | undefined;
  const recent: number[][] = [];
  for (const week of weeks
    .filter((w) => w.status === "finished")
    .sort((a, b) => a.id.localeCompare(b.id))) {
    const result = race(week, grid, score);
    const times = totals(result.lapTimes);
    history.push({ week, result, grid });
    if (result.outcome !== "dnf" && (!best || times[6] < best[6])) best = times;
    recent.push(times);
    if (recent.length > 4) recent.shift();
    grid = {
      lastWeek: times,
      average: times.map((_, day) => {
        let dailyTotal = 0;
        for (const weekTimes of recent) dailyTotal += weekTimes[day];
        return dailyTotal / recent.length;
      }),
    };
    if (best) grid.bestWeek = best;
    if (history.length < 2) grid.rookie = rookie;
  }
  return { history, grid };
}
export function ghosts(weeks: Week[], score: Score = sectorScore) {
  return season(weeks, score).grid;
}
