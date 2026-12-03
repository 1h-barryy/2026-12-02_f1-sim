// @vitest-environment jsdom
import {
  act,
  cleanup,
  render,
  screen,
  fireEvent,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { subWeeks, parseISO } from "date-fns";
import { CheckIn } from "./Forms";
import { Dashboard } from "./Dashboard";
import { race } from "../engine/race";
import { season } from "../engine/ghosts";
import { today, weekId } from "../data/dates";
import { useStore, newWeek } from "../data/store";
vi.mock("../world", () => ({
  World: ({ playback }: { playback: { playing: boolean; day: number } }) => (
    <>
      <output>{playback.playing ? "Race playing" : "Race paused"}</output>
      <output>Scene day {playback.day}</output>
    </>
  ),
}));
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
  useStore.getState().reset();
});
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
it("bounds focus items at three and saves independently selected pit sectors", () => {
  render(<Dashboard />);
  click("Set up my car");
  for (let i = 1; i <= 3; i++)
    fireEvent.change(screen.getByLabelText("Focus item " + i), {
      target: { value: "Focus " + i },
    });
  expect(screen.queryByLabelText("Focus item 4")).toBeNull();
  click("Mon morning");
  click("Mon evening");
  click("Wed afternoon");
  click("Save setup");
  expect(
    screen.getByText("Balanced week · 3 focus items · 3 pit stops planned"),
  ).toBeTruthy();
  click("Dismiss setup summary");
  expect(screen.queryByText(/pit stops planned/)).toBeNull();
  const week = useStore.getState().weeks[0];
  expect(week.focus.map((f) => f.text)).toEqual([
    "Focus 1",
    "Focus 2",
    "Focus 3",
  ]);
  expect(week.pitSectors.map((p) => p.sector)).toEqual([
    "morning",
    "evening",
    "afternoon",
  ]);
});
it("replaces one sector on edit and keeps its neighbors", () => {
  render(<Dashboard />);
  click("Set up my car");
  click("Skip");
  expect(
    screen.getByText("Balanced week · 0 focus items · 0 pit stops planned"),
  ).toBeTruthy();
  expect(
    screen.getByText("Your ghost cars appear after your first finished week."),
  ).toBeTruthy();
  click("Daily check-in");
  const feel = (sector: string, name: string) =>
    fireEvent.click(
      within(screen.getByRole("group", { name: sector })).getByRole("button", {
        name,
      }),
    );
  feel("morning", "good");
  feel("evening", "great");
  click("Save check-in");
  click("Daily check-in");
  feel("morning", "okay");
  click("Save check-in");
  expect(useStore.getState().weeks[0].checkIns).toHaveLength(1);
  expect(useStore.getState().weeks[0].checkIns[0].sectors).toEqual({
    morning: { feel: "okay", isBreak: false },
    evening: { feel: "great", isBreak: false },
  });
});
it("shows the engine position before and after Save, and dismisses the answer", () => {
  vi.setSystemTime(new Date(2026, 11, 7, 12));
  try {
    const previous = newWeek("2026-W49");
    previous.status = "finished";
    previous.checkIns = [
      {
        date: "2026-11-30",
        sectors: { morning: { feel: "good", isBreak: false } },
      },
    ];
    const week = newWeek("2026-W50");
    useStore.setState({ weeks: [previous, week] });
    const grid = season([previous]).grid;
    const before = race(week, grid).positionsByDay.you[0];
    render(<Dashboard />);
    click("Daily check-in");
    fireEvent.click(
      within(screen.getByRole("group", { name: "morning" })).getByRole(
        "button",
        { name: "great" },
      ),
    );
    click("Save check-in");
    const after = race(useStore.getState().weeks[1], grid).positionsByDay
      .you[0];
    expect(after).toBeLessThan(before);
    expect(
      screen.getByText("Position · P" + before + " → P" + after),
    ).toBeTruthy();
    click("Dismiss check-in summary");
    expect(screen.queryByText(/Position · P/)).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});
it("shows the prior carry line in the next setup", () => {
  const w = newWeek(weekId(subWeeks(parseISO(today()), 1)));
  useStore.setState({
    weeks: [{ ...w, status: "finished", carryLine: "Rest on Thursday" }],
  });
  render(<Dashboard />);
  click("Continue");
  expect(screen.getByText("Rest on Thursday")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Save setup" })).toBeTruthy();
});

it("starts playback and keeps a saved new setup open after reload", () => {
  const w = newWeek(weekId(subWeeks(parseISO(today()), 1)));
  useStore.setState({ weeks: [{ ...w, status: "finished" }] });
  render(<Dashboard />);
  expect(screen.queryByRole("region", { name: "Replay controls" })).toBeNull();
  click("Watch the race");
  click("Pause");
  click("4x");
  expect(
    screen.getByRole("button", { name: "4x" }).getAttribute("aria-pressed"),
  ).toBe("true");
  click("Play");
  click("Skip start");
  expect(screen.getByText("Race playing")).toBeTruthy();
  click("Continue");
  click("Save setup");
  cleanup();
  render(<Dashboard />);
  expect(screen.queryByText("Watch the race")).toBeNull();
  click("Daily check-in");
  expect(screen.getByText("Save check-in")).toBeTruthy();
});

it("keeps an unacknowledged rollover result through reload until Continue", () => {
  const w = newWeek(weekId(subWeeks(parseISO(today()), 1)));
  useStore.setState({ weeks: [w] });
  render(<Dashboard />);
  expect(screen.getByText("Watch the race")).toBeTruthy();
  cleanup();
  render(<Dashboard />);
  expect(screen.getByText("Watch the race")).toBeTruthy();
  expect(
    screen.getByText("One thing to take into the next race?"),
  ).toBeTruthy();
  click("Continue");
  cleanup();
  render(<Dashboard />);
  expect(screen.queryByText("Watch the race")).toBeNull();
  expect(screen.getByText("Save setup")).toBeTruthy();
});

it("keeps the intro available until dismissed and shows setup on dismissal", () => {
  render(<Dashboard />);
  expect(screen.getByText("Your week is a race.")).toBeTruthy();
  expect(useStore.getState().weeks).toHaveLength(0);
  cleanup();
  render(<Dashboard />);
  click("Set up my car");
  expect(screen.getByText("Save setup")).toBeTruthy();
  cleanup();
  render(<Dashboard />);
  expect(screen.queryByText("Your week is a race.")).toBeNull();
});

it("allows debug scrubbing and hides controls when a normal replay ends", () => {
  vi.setSystemTime(new Date(2026, 11, 9, 12));
  window.history.replaceState(null, "", "/?debug=1");
  useStore.getState().setSetup("easy", [], []);
  render(<Dashboard />);
  fireEvent.change(screen.getByRole("slider", { name: "Replay day" }), {
    target: { value: "2.5" },
  });
  expect(screen.getByText("2.5 / 3")).toBeTruthy();
  cleanup();
  window.history.replaceState(null, "", "/");
  useStore.getState().finishWeek();
  render(<Dashboard />);
  click("Watch the race");
  fireEvent.change(screen.getByRole("slider", { name: "Replay day" }), {
    target: { value: "7" },
  });
  expect(screen.queryByRole("region", { name: "Replay controls" })).toBeNull();
  expect(screen.getByRole("button", { name: "Watch the race" })).toBeTruthy();
});

it("keeps focus assignments when a focus item is renamed", async () => {
  render(<Dashboard />);
  click("Set up my car");
  const rename = (value: string) =>
    fireEvent.change(screen.getByLabelText("Focus item 1"), {
      target: { value },
    });
  rename("Walk");
  click("Save setup");
  click("Daily check-in");
  const morning = within(screen.getByRole("group", { name: "morning" }));
  fireEvent.click(morning.getByRole("button", { name: "good" }));
  fireEvent.click(morning.getByRole("button", { name: "Walk" }));
  click("Save check-in");
  click("Car setup");
  rename("Walk after lunch");
  click("Save setup");
  const week = useStore.getState().weeks[0];
  expect(week.focus[0].id).toBe(week.checkIns[0].sectors.morning?.focusId);
  click("Your week");
  const label = await screen.findByText("Walk after lunch");
  expect(label.textContent).toContain("1 sector");
});

it("prefills only the dragged pit sector and preserves an existing feel", () => {
  const save = vi.fn();
  render(
    <CheckIn
      date="2026-12-07"
      focus={[]}
      entry={{
        date: "2026-12-07",
        sectors: { morning: { feel: "drained", isBreak: false } },
      }}
      pitSector="morning"
      onSave={save}
      onClose={() => {}}
    />,
  );
  click("Save check-in");
  expect(save).toHaveBeenCalledWith({
    date: "2026-12-07",
    note: "",
    sectors: { morning: { feel: "drained", isBreak: true } },
  });
});

it("runs debug keyboard controls and leaves form typing alone", () => {
  window.history.replaceState(null, "", "/?debug=1");
  useStore.getState().setSetup("balanced", [], []);
  render(<Dashboard />);
  click("Daily check-in");
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "n" });
  expect(useStore.getState().offset).toBe(0);
  click("Cancel");
  fireEvent.keyDown(window, { key: "8" });
  expect(
    screen.getByRole("button", { name: "8x" }).getAttribute("aria-pressed"),
  ).toBe("true");
  fireEvent.keyDown(window, { key: "r" });
  expect(screen.getByText("Race playing")).toBeTruthy();
  fireEvent.keyDown(window, { key: "n" });
  expect(useStore.getState().offset).toBe(1);
  fireEvent.keyDown(window, { key: "f" });
  expect(useStore.getState().weeks.at(-1)?.status).toBe("finished");
});

it("opens an empty dragged sector as a break with no selected feel", () => {
  const save = vi.fn();
  render(
    <CheckIn
      date="2026-12-07"
      focus={[]}
      pitSector="afternoon"
      onSave={save}
      onClose={() => {}}
    />,
  );
  click("Save check-in");
  expect(save.mock.calls[0][0].sectors).toEqual({
    afternoon: { isBreak: true },
  });
});

it("saves and removes a break without a feel through daily check-in", async () => {
  render(<Dashboard />);
  click("Set up my car");
  click("Skip");
  click("Daily check-in");
  const toggleBreak = () =>
    fireEvent.click(
      within(screen.getByRole("group", { name: "morning" })).getByRole(
        "button",
        { name: "Break" },
      ),
    );
  toggleBreak();
  click("Save check-in");
  expect(useStore.getState().weeks[0].checkIns[0].sectors).toEqual({
    morning: { isBreak: true },
  });
  expect(screen.getByText("morning · pit stop")).toBeTruthy();
  click("Your week");
  expect(await screen.findByText("pit stop")).toBeTruthy();
  click("Close");
  click("Daily check-in");
  toggleBreak();
  click("Save check-in");
  expect(useStore.getState().weeks[0].checkIns[0].sectors).toEqual({});
});

it("keeps the normal UI and hides developer overlays while recording a demo", () => {
  useStore.getState().setSetup("balanced", [], []);
  window.history.replaceState(null, "", "/?demo=season&debug=1");
  const app = render(<Dashboard />);
  expect(screen.getByLabelText("Debug controls")).toBeTruthy();
  expect(screen.getByText("Demo")).toBeTruthy();
  window.history.replaceState(null, "", "/?demo=season&debug=1&record=1");
  app.rerender(<Dashboard />);
  expect(screen.queryByLabelText("Debug controls")).toBeNull();
  expect(screen.queryByText("Demo")).toBeNull();
  expect(screen.queryByLabelText("Replay controls")).toBeNull();
  expect(screen.getByRole("button", { name: "Daily check-in" })).toBeTruthy();
  fireEvent.keyDown(window, { key: "r" });
  expect(screen.getByLabelText("Replay controls")).toBeTruthy();
});

it("replays Monday through today from home and holds Wednesday's positions", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 9, 12));
  useStore.getState().setSetup("balanced", [], []);
  render(<Dashboard />);
  click("Race");
  click("Skip start");
  expect(screen.getByText("Race replay · Lap 1 of 3")).toBeTruthy();
  expect(
    screen.getByRole("slider", { name: "Replay day" }).getAttribute("max"),
  ).toBe("3");
  act(() => vi.advanceTimersByTime(4000));
  expect(screen.getByText("Race paused")).toBeTruthy();
  expect(screen.getByText("Scene day 3")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Race" })).toBeTruthy();
});

it("lists only You and Rookie on the first grid and reorders them as Rookie passes", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 9, 12));
  useStore.getState().setSetup("balanced", [], []);
  render(<Dashboard />);
  click("Race");
  const rows = () =>
    within(screen.getByRole("list", { name: "Who you race" }))
      .getAllByRole("listitem")
      .map((row) => row.textContent);
  expect(rows()).toEqual([
    "P1YouThis week up to today, from your check-ins",
    "P2RookieA steady pace car. Leaves after your 2nd finished week.",
  ]);
  click("Pause");
  click("Skip start");
  expect(screen.queryByText("Starting grid")).toBeNull();
  expect(screen.getByText("Race playing")).toBeTruthy();
  act(() => vi.advanceTimersByTime(1100));
  expect(rows()[0]).toMatch(/^P1Rookie/);
  expect(rows()[1]).toMatch(/^P2You/);
});
