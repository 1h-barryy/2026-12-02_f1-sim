import type { CarId, Week, RaceResult } from "../data/types";
import { weekDates } from "../data/dates";
import { lapScore, type Score } from "./lapScore";
import { config } from "./config";
import { wearByDay } from "./wear";
export type GhostTimes = Partial<Record<Exclude<CarId, "you">, number[]>>;
export function lapTime(score: number, wear: number) {
  const excessWear = Math.max(0, wear - config.wearPenaltyStart);
  const penalty =
    (config.wearPenaltyMax * excessWear) / (1 - config.wearPenaltyStart);
  return (
    config.baseLapSeconds *
    (config.lapTimeStart - config.scoreWeight * score + penalty)
  );
}
export function totals(laps: number[]) {
  let elapsed = 0;
  return laps.map((lap) => {
    elapsed += lap;
    return elapsed;
  });
}
export function weekLaps(
  week: Week,
  score: Score = lapScore,
  wear = wearByDay(week),
) {
  return weekDates(week.id).map((date, index) => {
    const entry = week.checkIns.find((day) => day.date === date);
    return lapTime(score(week, date, entry), wear[index]);
  });
}
export function race(
  week: Week,
  ghosts: GhostTimes = {},
  score: Score = lapScore,
): RaceResult {
  const wear = wearByDay(week);
  const lapTimes = weekLaps(week, score, wear);
  const cars = Object.entries({ you: totals(lapTimes), ...ghosts });
  const positionsByDay: Record<string, number[]> = {};
  for (const [id] of cars) {
    positionsByDay[id] = [];
  }
  for (let day = 0; day < 7; day++) {
    const order = cars.slice().sort((a, b) => a[1][day] - b[1][day]);
    order.forEach(([id], index) => {
      positionsByDay[id].push(index + 1);
    });
  }
  const finalPosition = positionsByDay.you[6];
  let outcome: RaceResult["outcome"] = "finish";
  if (week.checkIns.length < config.dnfMinCheckIns) {
    outcome = "dnf";
  } else if (finalPosition <= config.podiumPlaces) {
    outcome = "podium";
  }
  return {
    weekId: week.id,
    lapTimes,
    wearByDay: wear,
    positionsByDay,
    finalPosition,
    outcome,
  };
}
