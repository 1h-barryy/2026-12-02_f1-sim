// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { useStore } from "./store";
import { season } from "../engine/ghosts";
import { weekDates } from "./dates";
it("runs three weeks including a missed week, carries the note and retires rookie", () => {
  vi.setSystemTime(new Date(2026, 11, 7, 12));
  try {
    const s = useStore.getState();
    s.reset();
    s.rollover("2026-W50");
    s.setSetup("easy", [], []);
    expect(Object.keys(season(useStore.getState().weeks).grid)).toEqual([
      "rookie",
    ]);
    for (const date of weekDates("2026-W50").slice(0, 3))
      s.logSector(date, "evening", { feel: "great", isBreak: true });
    s.rollover("2026-W52");
    const skipped = useStore.getState().weeks[1];
    expect(skipped).toMatchObject({
      id: "2026-W51",
      checkIns: [],
      status: "finished",
    });
    s.setCarryLine("Take a break", skipped.id);
    for (const date of weekDates("2026-W52"))
      s.logSector(date, "evening", { feel: "great", isBreak: true });
    s.rollover("2026-W53");
    const { history } = season(useStore.getState().weeks);
    expect(history.map((h) => h.result.outcome)).toEqual([
      "podium",
      "dnf",
      "podium",
    ]);
    expect(history[1].week.carryLine).toBe("Take a break");
    expect(history[1].grid.rookie).toBeDefined();
    expect(Object.keys(history[2].grid).sort()).toEqual([
      "average",
      "bestWeek",
      "lastWeek",
    ]);
    expect(history[2].grid.lastWeek).toEqual(
      history[1].result.lapTimes.map((_, i) =>
        history[1].result.lapTimes.slice(0, i + 1).reduce((a, b) => a + b, 0),
      ),
    );
    expect(useStore.getState().weeks.at(-1)).toMatchObject({
      id: "2026-W53",
      status: "open",
    });
  } finally {
    vi.useRealTimers();
  }
});
