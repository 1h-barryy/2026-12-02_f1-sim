// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { demoPreset, exitDemoUrl, seedDemo } from "./demo";
import { season } from "../engine/ghosts";
import { today, weekDates } from "./dates";

afterEach(() => {
  window.history.replaceState(null, "", "/");
  localStorage.clear();
  vi.resetModules();
});

it.each(["firstrun", "midweek", "podium", "finish", "dnf", "season"] as const)(
  "opens the %s preset from its URL",
  async (preset) => {
    window.history.replaceState(null, "", "/?demo=" + preset);
    const { useStore } = await import("./store");
    const { weeks, introSeen, offset } = useStore.getState();
    expect(localStorage.getItem("f1-world-v2-demo-" + preset)).toBeTruthy();
    expect(localStorage.getItem("f1-world-v2")).toBeNull();
    if (preset === "firstrun") {
      expect(weeks).toEqual([]);
      expect(introSeen).toBe(false);
      return;
    }
    const week = weeks.at(-1)!;
    const { history } = season(weeks);
    if (preset === "midweek" || preset === "season") {
      expect(week.status).toBe("open");
      expect(weekDates(week.id)[2]).toBe(today(offset));
      expect(week.checkIns).toHaveLength(3);
      expect(history.length).toBe(preset === "season" ? 10 : 4);
    } else {
      expect(history.at(-1)?.result.outcome).toBe(preset);
    }
  },
);
it("reloads edits in demo and restores the original real save on exit", async () => {
  const real = (await import("./store")).useStore;
  real.getState().setSetup("easy", [], []);
  const original = localStorage.getItem("f1-world-v2");
  window.history.replaceState(null, "", "/?demo=midweek&debug=1#setup");
  vi.resetModules();
  const demo = (await import("./store")).useStore;
  demo.getState().nextDay();
  demo.getState().setCarryLine("Demo only");
  vi.resetModules();
  const reloaded = (await import("./store")).useStore;
  expect(reloaded.getState().weeks.at(-1)?.carryLine).toBe("Demo only");
  expect(reloaded.getState().offset).toBe(demo.getState().offset);
  reloaded.persist.clearStorage();
  window.history.replaceState(null, "", exitDemoUrl(location.href));
  expect(location.search).toBe("?debug=1");
  vi.resetModules();
  const restored = (await import("./store")).useStore;
  expect(restored.getState().weeks).toEqual(real.getState().weeks);
  expect(localStorage.getItem("f1-world-v2")).toBe(original);
});
it("ignores unknown presets and seeds Sunday results in the correct ISO week", () => {
  expect(demoPreset("?demo=unknown")).toBeUndefined();
  expect(seedDemo("podium", new Date(2027, 0, 1)).weeks.at(-1)?.id).toBe(
    "2026-W53",
  );
});

it("keeps the demo calendar day on reload across a real Monday rollover", async () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date(2026, 11, 2, 15));
    window.history.replaceState(null, "", "/?demo=midweek");
    const original = (await import("./store")).useStore;
    original.getState().nextDay();
    const date = today(original.getState().offset);
    vi.setSystemTime(new Date(2026, 11, 14, 9));
    vi.resetModules();
    const restored = (await import("./store")).useStore;
    expect(today(restored.getState().offset)).toBe(date);
    expect(restored.getState().weeks.at(-1)?.status).toBe("open");
  } finally {
    vi.useRealTimers();
  }
});
