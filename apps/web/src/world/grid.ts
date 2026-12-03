import type { CarId, RaceResult } from "../data/types";
import type { GhostTimes } from "../engine/race";
import { carDay } from "./playback";
import { palette } from "./palette";

export const cars = {
  you: { name: "You", color: palette.team },
  lastWeek: { name: "Last week", color: "#7cb7ce" },
  bestWeek: { name: "Best week", color: "#d5aa45" },
  average: { name: "4-week average", color: "#a18ac4" },
  rookie: { name: "Rookie", color: "#74b997" },
} satisfies Record<CarId, { name: string; color: string }>;

export const gridOffset = 0.045;

export function startingOrder(times: GhostTimes, endDay: number): CarId[] {
  const ghosts = (Object.keys(times) as (keyof GhostTimes)[]).sort(
    (a, b) => times[a]![endDay - 1] - times[b]![endDay - 1],
  );
  return ["you", ...ghosts];
}

export function raceField(
  result: RaceResult,
  times: GhostTimes,
  order: CarId[],
  day: number,
) {
  // Blend the stagger into the first lap. The timing tower follows the very
  // same unwrapped distances as the models, including passes across the stripe.
  const stagger = Math.max(0, 1 - day);
  return order
    .map((id, slot) => {
      const pose = carDay(result, times, id, day);
      return {
        id,
        progress:
          pose.progress +
          gridOffset -
          stagger * (gridOffset + 0.017 + slot * 0.018),
        lane: pose.lane + stagger * ((slot % 2 ? 0.36 : -0.36) - pose.lane),
      };
    })
    .sort((a, b) => b.progress - a.progress);
}
