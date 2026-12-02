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
it("keeps only the latest bad week as an individual ghost", () => {
  const history = [45, 46, 47, 48, 49].map((n, i) => {
    const id = "2026-W" + n;
    return {
      ...w,
      id,
      checkIns: weekDates(id)
        .slice(0, i === 0 ? 1 : 7)
        .map((date) => ({ ...w.checkIns[0], date })),
    };
  });
  const score = (week: Week) => Number(week.id.slice(-2)) / 100;
  const bad = ghosts(history.slice(0, 1), score);
  expect(bad.bestWeek).toBeUndefined();
  expect(bad.lastWeek).toBeDefined();
  expect(bad.rookie).toBeDefined();
  expect(ghosts(history.slice(0, 2), score).rookie).toBeUndefined();
  const grid = ghosts(history, score);
  const times = history.map((week) => totals(race(week, {}, score).lapTimes));
  expect(grid.lastWeek).toEqual(times[4]);
  expect(grid.bestWeek).toEqual(times[4]);
  times[4].forEach((_, d) =>
    expect(grid.average![d]).toBeCloseTo(
      times.slice(1).reduce((sum, t) => sum + t[d], 0) / 4,
    ),
  );
});

it("selects a fourth-place finisher over a faster DNF for Best Week", () => {
  const prior = { ...w, checkIns: w.checkIns.slice(0, 2) };
  const next = {
    ...w,
    id: "2026-W51",
    checkIns: weekDates("2026-W51").map((date) => ({ ...w.checkIns[0], date })),
  };
  const score = (week: Week) => (week.id === prior.id ? 1 : 0);
  const result = race(next, ghosts([prior], score), score);
  expect(result.outcome).toBe("finish");
  expect(result.finalPosition).toBe(4);
  expect(ghosts([prior, next], score).bestWeek).toEqual(
    totals(result.lapTimes),
  );
});
