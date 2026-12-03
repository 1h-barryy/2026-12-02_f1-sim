import type { RaceResult } from "../data/types";
import type { GhostTimes } from "../engine/race";
export function carDay(
  result: RaceResult,
  ghostTimes: GhostTimes,
  id: string,
  day: number,
) {
  const ranks = result.positionsByDay[id],
    end = Math.min(7, Math.max(0, day)),
    whole = Math.floor(end),
    fraction = end - whole;
  const totals: Record<string, number[]> = {
    ...ghostTimes,
    you: result.lapTimes.map((_, i) =>
      result.lapTimes.slice(0, i + 1).reduce((a, b) => a + b, 0),
    ),
  };
  function distance(n: number) {
    if (!n) return 0;
    const lead = Math.min(
      ...Object.values(totals).map((times) => times[n - 1]),
    );
    return (
      n -
      0.32 * Math.tanh((totals[id][n - 1] - lead) / 80) -
      0.008 * (ranks[n - 1] - 1)
    );
  }
  const next = Math.min(7, whole + 1),
    passing = whole > 0 && ranks[next - 1] < ranks[whole - 1];
  // Leave room for the outside wheels and nose as ghosts pass through a curved gate.
  return {
    progress: distance(whole) + (distance(next) - distance(whole)) * fraction,
    lane:
      (id === "you" ? -0.24 : 0.18) +
      (passing ? 0.41 * Math.sin(Math.PI * fraction) : 0),
  };
}
