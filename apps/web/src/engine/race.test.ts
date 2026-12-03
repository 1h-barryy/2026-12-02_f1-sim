import { sectorScore } from "./sectorScore";
import { engineerLine } from "./engineer";
import { sectorIds, feels } from "../data/types";
import { expect, it } from "vitest";
import { weekDates } from "../data/dates";
import type { Week } from "../data/types";
import { race, totals, lapTime } from "./race";
import { sectorWear } from "./wear";
import { ghosts } from "./ghosts";
const days = weekDates("2026-W50");
const w: Week = {
  id: "2026-W50",
  status: "finished",
  mode: "push",
  focus: [],
  pitSectors: [],
  checkIns: days.map((date) => ({
    date,
    sectors: { evening: { feel: "great", isBreak: true } },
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
  for (const wear of [0, 0.1, 0.9, 1])
    expect(sectorWear(wear, { feel: "drained", isBreak: true }, "push")).toBe(
      Math.max(0, wear - 0.25),
    );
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
  const score = () => 0.5;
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
    checkIns: weekDates("2026-W51").map((date) => ({
      date,
      sectors: Object.fromEntries(
        sectorIds.map((id) => [id, { feel: "drained", isBreak: false }]),
      ),
    })),
  };
  const score = (entry: Parameters<typeof sectorScore>[0]) =>
    entry?.feel === "drained" ? 0 : 1;
  const result = race(next, ghosts([prior], score), score);
  expect(result.outcome).toBe("finish");
  expect(result.finalPosition).toBe(4);
  expect(ghosts([prior, next], score).bestWeek).toEqual(
    totals(result.lapTimes),
  );
});

it("keeps missing sectors neutral and colors monotone", () => {
  const scores = feels.map((feel) =>
    sectorScore({ feel, isBreak: false }, false, "balanced"),
  );
  expect(scores).toEqual([...scores].sort((a, b) => b - a));
  expect(sectorScore(undefined, false, "balanced")).toBe(0.5);
});
it("ignores focus assignments in the race", () => {
  const assigned = {
    ...w,
    focus: [{ id: "walk", text: "Walk", colorSlot: 0 as const }],
    checkIns: w.checkIns.map((d) => ({
      ...d,
      sectors: { evening: { ...d.sectors.evening!, focusId: "walk" } },
    })),
  };
  expect(race(assigned)).toEqual(race(w));
});
it("a note alone is a no-lap day", () => {
  const result = race({
    ...w,
    checkIns: days.map((date) => ({ date, sectors: {}, note: "hello" })),
  });
  expect(result.outcome).toBe("dnf");
  expect(result.lapTimes[0]).toBeCloseTo(95.4);
});
it("gives one tires line ahead of a planned stop, and breaks reset the streak", () => {
  const day = {
    date: days[0],
    sectors: Object.fromEntries(
      sectorIds.map((id) => [id, { feel: "okay", isBreak: false }]),
    ),
  };
  const week: Week = {
    ...w,
    checkIns: [day],
    pitSectors: [{ date: days[1], sector: "morning" }],
  };
  expect(engineerLine(week, days[0])).toBe(
    "Three tough sectors in a row without a stop. Tires are going off.",
  );
  day.sectors.afternoon.isBreak = true;
  expect(engineerLine(week, days[0])).toBe(
    "You have a pit stop planned tomorrow.",
  );
});

it("applies wear in sector order and penalizes a worn-out lap", () => {
  const week: Week = {
    ...w,
    checkIns: days.map((date) => ({
      date,
      sectors: Object.fromEntries(
        sectorIds.map((id) => [id, { feel: "drained", isBreak: false }]),
      ),
    })),
  };
  const r = race(week, {}, () => 0.5);
  expect(r.wearByDay[0]).toBeCloseTo(0.735);
  expect(r.lapTimes[0]).toBeCloseTo(91.575);
  expect(r.lapTimes[1]).toBeCloseTo(103.5);
});

it("counts a break without a feel as a logged sector and recovers wear", () => {
  const week: Week = {
    ...w,
    checkIns: days.slice(0, 3).map((date) => ({
      date,
      sectors: { evening: { isBreak: true } },
    })),
  };
  const result = race(week);
  expect(result.outcome).toBe("podium");
  expect(result.wearByDay.slice(0, 3)).toEqual([0, 0, 0]);
});

it("checks best pace before a gentle focus reminder and after a planned stop", () => {
  const week: Week = {
    ...w,
    focus: [{ id: "walk", text: "Walk outside", colorSlot: 0 }],
  };
  expect(engineerLine(week, days[1], 201, 200)).toBeUndefined();
  expect(engineerLine(week, days[2], 300, 300)).toMatch(/on pace/);
  expect(engineerLine(week, days[2], 301, 300)).toMatch(/Walk outside/);
  week.pitSectors.push({ date: days[3], sector: "morning" });
  expect(engineerLine(week, days[2], 299, 300)).toMatch(/tomorrow/);
  week.checkIns[2] = {
    date: days[2],
    sectors: {
      morning: { feel: "okay", isBreak: false },
      afternoon: { feel: "drained", isBreak: false },
      evening: { feel: "okay", isBreak: false },
    },
  };
  expect(engineerLine(week, days[2], 299, 300)).toMatch(/Tires/);
  week.checkIns[2].sectors.evening = { isBreak: true, focusId: "walk" };
  week.pitSectors = [];
  expect(engineerLine(week, days[2])).toBeUndefined();
});
