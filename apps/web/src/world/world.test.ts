import { Ray, Plane, Vector3 } from "three";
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
      sectorScores: Array.from({ length: 7 }, () => [0.5, 0.5, 0.5]),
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

import { insidePitLane } from "./pit";
it("accepts drops inside the pit lane and rejects drops beyond its ends and sides", () => {
  expect(insidePitLane({ x: -2, z: 2.35 })).toBe(true);
  expect(insidePitLane({ x: 1, z: 2.35 })).toBe(true);
  for (const [x, z] of [
    [-5.01, 2.35],
    [1.01, 2.35],
    [-2, 1.77],
    [-2, 2.93],
  ])
    expect(insidePitLane({ x, z })).toBe(false);
});

it("rejects a release above the horizon after crossing the pit", () => {
  const ray = new Ray(new Vector3(-2, 2, 2.35), new Vector3(0, -1, 0));
  const plane = new Plane(new Vector3(0, 1, 0), -0.05);
  const point = new Vector3();
  expect(insidePitLane(ray.intersectPlane(plane, point))).toBe(true);
  ray.direction.y = 1;
  expect(insidePitLane(ray.intersectPlane(plane, point))).toBe(false);
});

import { checkInLane, sectorAt, sectorForHour } from "./sectors";
import { onPitRoute, pitLaneOffset, pitLaneHalfWidth } from "./pit";
import { sectorIds, type DayCheckIn } from "../data/types";

it("changes sector at each third and wraps around the finish line", () => {
  expect(
    [0, 1 / 3 - 0.00001, 1 / 3, 2 / 3 - 0.00001, 2 / 3, 1, -0.1].map(sectorAt),
  ).toEqual([
    "morning",
    "morning",
    "afternoon",
    "afternoon",
    "evening",
    "morning",
    "evening",
  ]);
});

it("starts afternoon at local noon and evening at 18:00", () => {
  expect([0, 11, 12, 17, 18, 23].map(sectorForHour)).toEqual([
    "morning",
    "morning",
    "afternoon",
    "afternoon",
    "evening",
    "evening",
  ]);
});

it("routes each break onto the paved pit lane and rejoins at the sector boundary", () => {
  for (const [index, sector] of sectorIds.entries()) {
    const day: DayCheckIn = {
      date: "2026-12-07",
      sectors: { [sector]: { feel: "good", isBreak: true } },
    };
    const middle = (index + 0.5) / 3;
    expect(checkInLane(middle, day, -0.24)).toBeCloseTo(pitLaneOffset);
    expect(onPitRoute(pointAt(middle, pitLaneOffset).position)).toBe(true);
    expect(checkInLane(index / 3, day, -0.24)).toBeCloseTo(-0.24);
    expect(checkInLane((index + 1) / 3, day, -0.24)).toBeCloseTo(-0.24);
  }
});

it("accepts drops across the paved width and rejects drops beyond both edges", () => {
  const t = 0.65; // Away from the pit box at the back of the circuit.
  for (const side of [-1, 1]) {
    const nearEdge = pitLaneOffset + side * (pitLaneHalfWidth - 0.02);
    const beyondEdge = pitLaneOffset + side * (pitLaneHalfWidth + 0.02);
    expect(onPitRoute(pointAt(t, nearEdge).position)).toBe(true);
    expect(onPitRoute(pointAt(t, beyondEdge).position)).toBe(false);
  }
});

import { startingOrder, raceField } from "./grid";
import { race } from "../engine/race";
import { newWeek } from "../data/rollover";
it("puts You on pole and seeds staggered slots by elapsed time through the replay cutoff", () => {
  const times = {
    lastWeek: [80, 200, 270, 380, 470, 560, 670],
    average: [93, 185, 278, 370, 460, 550, 660],
  };
  const order = startingOrder(times, 3);
  expect(order).toEqual(["you", "lastWeek", "average"]);
  expect(startingOrder(times, 7)).toEqual(["you", "average", "lastWeek"]);
  const result = race(newWeek("2026-W49"), times);
  const grid = raceField(result, times, order, 0);
  expect(grid.map((car) => car.id)).toEqual(order);
  expect(grid.every((car) => car.progress < 0)).toBe(true);
  expect(grid[0].progress).toBeGreaterThan(grid[1].progress);
  expect(grid[1].progress).toBeGreaterThan(grid[2].progress);
  expect(grid[0].lane).toBeCloseTo(grid[2].lane);
  expect(grid[0].lane).not.toBe(grid[1].lane);
  for (const day of [1, 2, 3]) {
    const field = raceField(result, times, order, day);
    expect(field.map((car) => result.positionsByDay[car.id][day - 1])).toEqual([
      1, 2, 3,
    ]);
  }
});
