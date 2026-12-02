import {
  sectorIds,
  type CarId,
  type Week,
  type RaceResult,
} from "../data/types";
import { weekDates } from "../data/dates";
import { sectorScore, type Score } from "./sectorScore";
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
export function race(
  week: Week,
  ghosts: GhostTimes = {},
  score: Score = sectorScore,
): RaceResult {
  const wear = wearByDay(week);
  const dates = weekDates(week.id);
  const days = dates.map((date) => week.checkIns.find((c) => c.date === date));
  const sectorScores = days.map((day, i) =>
    sectorIds.map((sector) =>
      score(
        day?.sectors[sector],
        week.pitSectors.some((p) => p.date === dates[i] && p.sector === sector),
        week.mode,
      ),
    ),
  );
  const logged = days.map(
    (day) => !!day && Object.keys(day.sectors).length > 0,
  );
  const lapTimes = sectorScores.map((scores, i) =>
    lapTime(
      logged[i]
        ? scores.reduce((sum, s) => sum + s, 0) / scores.length
        : config.noLap,
      wear[i],
    ),
  );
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
  if (logged.filter(Boolean).length < config.dnfMinCheckIns) {
    outcome = "dnf";
  } else if (finalPosition <= config.podiumPlaces) {
    outcome = "podium";
  }
  return {
    weekId: week.id,
    sectorScores,
    lapTimes,
    wearByDay: wear,
    positionsByDay,
    finalPosition,
    outcome,
  };
}
