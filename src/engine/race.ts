import type { CarId, Week, RaceResult } from "../data/types";
import { weekDates } from "../data/dates";
import { lapScore, type Score } from "./lapScore";
import { config as c } from "./config";
import { wearByDay } from "./wear";
export type GhostTimes = Partial<Record<Exclude<CarId, "you">, number[]>>;
export function lapTime(score: number, wear: number) {
  return (
    c.base *
    (c.factor -
      c.reward * score +
      (c.maxPenalty * Math.max(0, wear - c.threshold)) / (1 - c.threshold))
  );
}
export function totals(laps: number[]) {
  let sum = 0;
  return laps.map((lap) => (sum += lap));
}
export function weekLaps(week: Week, score: Score = lapScore) {
  const wear = wearByDay(week);
  return weekDates(week.id).map((date, i) =>
    lapTime(
      score(
        week,
        date,
        week.checkIns.find((d) => d.date === date),
      ),
      wear[i],
    ),
  );
}
export function race(
  week: Week,
  ghosts: GhostTimes = {},
  score: Score = lapScore,
): RaceResult {
  const lapTimes = weekLaps(week, score),
    entries = Object.entries({ you: totals(lapTimes), ...ghosts });
  const positionsByDay: Record<string, number[]> = {};
  for (let i = 0; i < 7; i++)
    entries
      .slice()
      .sort((a, b) => a[1][i] - b[1][i])
      .forEach(([id], rank) => (positionsByDay[id] ??= []).push(rank + 1));
  const finalPosition = positionsByDay.you[6];
  return {
    weekId: week.id,
    lapTimes,
    wearByDay: wearByDay(week),
    positionsByDay,
    finalPosition,
    outcome:
      week.checkIns.length < c.minDays
        ? "dnf"
        : finalPosition <= c.podium
          ? "podium"
          : "finish",
  };
}
