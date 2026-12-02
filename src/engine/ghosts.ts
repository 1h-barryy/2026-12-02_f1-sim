import type { Week } from "../data/types";
import { config as c } from "./config";
import { lapTime, race, totals, weekLaps, type GhostTimes } from "./race";
import { lapScore, type Score } from "./lapScore";
export function ghosts(history: Week[], score: Score = lapScore): GhostTimes {
  const past = history
    .filter((w) => w.status === "finished")
    .sort((a, b) => a.id.localeCompare(b.id));
  const good: number[][] = [];
  let grid: GhostTimes = {
    rookie: totals(Array(7).fill(lapTime(c.rookie, 0))),
  };
  past.forEach((week, i) => {
    const result = race(week, grid, score),
      times = totals(result.lapTimes);
    if (result.outcome === "podium") good.push(times);
    grid = { lastWeek: times };
    if (i === 0) grid.rookie = totals(Array(7).fill(lapTime(c.rookie, 0)));
    if (good.length)
      grid.bestWeek = good.reduce((best, t) => (t[6] < best[6] ? t : best));
    const recent = past
      .slice(Math.max(0, i - 3), i + 1)
      .map((w) => totals(weekLaps(w, score)));
    grid.average = times.map(
      (_, d) => recent.reduce((s, t) => s + t[d], 0) / recent.length,
    );
  });
  return grid;
}
