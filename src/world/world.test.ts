import { expect, it } from "vitest";
import { pointAt } from "./track";
import { carDay } from "./playback";
import type { RaceResult } from "../data/types";
it("wraps smoothly and offsets lanes sideways", () => {
  expect(pointAt(0, 0)).toEqual(pointAt(1, 0));
  for (let i = 0; i < 200; i++) {
    const a = pointAt(i / 200, 0),
      b = pointAt((i + 1) / 200, 0),
      offset = pointAt(i / 200, 0.4).position.sub(a.position);
    expect(a.position.distanceTo(b.position)).toBeLessThan(0.4);
    expect(offset.length()).toBeCloseTo(0.4);
    expect(offset.dot(a.direction)).toBeCloseTo(0);
  }
});
it("matches changing race order on all seven days", () => {
  const rookie = [89, 182, 268, 361, 450, 539, 634],
    you = [2, 1, 2, 1, 1, 2, 1],
    result: RaceResult = {
      weekId: "sample",
      lapTimes: Array(7).fill(90),
      wearByDay: Array(7).fill(0),
      positionsByDay: { you, rookie: you.map((p) => 3 - p) },
      finalPosition: 1,
      outcome: "podium",
    };
  for (let day = 1; day <= 7; day++) {
    const gap =
      carDay(result, { rookie }, "you", day).progress -
      carDay(result, { rookie }, "rookie", day).progress;
    expect(gap > 0 ? 1 : 2).toBe(you[day - 1]);
  }
  expect(carDay(result, { rookie }, "you", 1.5).lane).toBeGreaterThan(
    carDay(result, { rookie }, "you", 1).lane,
  );
});
