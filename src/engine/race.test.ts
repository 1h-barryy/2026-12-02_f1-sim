import { expect, it } from "vitest";
import { weekDates } from "../data/dates";
import type { Week } from "../data/types";
import { race, totals, lapTime } from "./race";
import { wearByDay } from "./wear";
import { ghosts } from "./ghosts";
const days = weekDates("2026-W50");
const w: Week = {
  id: "2026-W50",
  status: "finished",
  mode: "push",
  pitDays: [],
  checkIns: days.map((date) => ({
    date,
    energy: 1,
    onPlan: "yes",
    rested: true,
  })),
};
it("matches seven hand-calculated laps and total", () => {
  // Rest every day: wear 0. Score 0.5 gives 90*(1.15-0.15)=90, seven laps total 630.
  const r = race(w, { rookie: totals(Array(7).fill(89)) }, () => 0.5);
  r.lapTimes.forEach((t) => expect(t).toBeCloseTo(90));
  expect(totals(r.lapTimes)[6]).toBeCloseTo(630);
  expect(r.finalPosition).toBe(2);
});
it("higher scores never slow a lap", () => {
  for (const wear of [0, 0.7, 1])
    expect(lapTime(0.9, wear)).toBeLessThan(lapTime(0.4, wear));
});
it("wear is bounded and rest recovers grip", () => {
  const wear = wearByDay({
    ...w,
    checkIns: w.checkIns.map((c, i) => ({ ...c, rested: i > 4 })),
  });
  expect(wear[4]).toBe(1);
  expect(wear[5]).toBeLessThan(wear[4]);
  expect(wear[6]).toBe(0);
  expect(wear.every((n) => n >= 0 && n <= 1)).toBe(true);
});
it("fewer than three laps is a dnf", () =>
  expect(race({ ...w, checkIns: w.checkIns.slice(0, 2) }).outcome).toBe("dnf"));
it("rookie leaves after two weeks and a DNF cannot become best", () => {
  const first = { ...w, checkIns: [] };
  expect(ghosts([first]).bestWeek).toBeUndefined();
  expect(ghosts([first]).lastWeek).toBeDefined();
  expect(ghosts([first]).rookie).toBeDefined();
  expect(ghosts([first, { ...w, id: "2026-W51" }]).rookie).toBeUndefined();
});
