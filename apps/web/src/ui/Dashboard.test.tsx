// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { subWeeks, parseISO } from "date-fns";
import { Dashboard } from "./Dashboard";
import { today, weekId } from "../data/dates";
import { useStore, newWeek } from "../data/store";
vi.mock("../world", () => ({
  World: ({ playback }: { playback: { playing: boolean } }) => (
    <output>{playback.playing ? "Race playing" : "Race paused"}</output>
  ),
}));
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  useStore.getState().reset();
});
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
it("blocks a third pit day and saves the selected two", () => {
  render(<Dashboard />);
  click("Set up my car");
  click("Mon");
  click("Tue");
  expect(
    (
      screen.getByRole("button", {
        name: "Wed",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  click("Save setup");
  expect(useStore.getState().weeks[0].pitSectors).toHaveLength(2);
});
it("editing the same day replaces its check-in", () => {
  render(<Dashboard />);
  click("Set up my car");
  click("Skip");
  click("Daily check-in");
  click("Save check-in");
  click("Daily check-in");
  click("5");
  click("Save check-in");
  expect(
    useStore.getState().weeks[0].checkIns.map((c) => c.sectors.evening?.feel),
  ).toEqual(["great"]);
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
  window.history.replaceState(null, "", "/?debug=1");
  useStore.getState().setSetup("easy", [], []);
  render(<Dashboard />);
  fireEvent.change(screen.getByRole("slider", { name: "Replay day" }), {
    target: { value: "4.5" },
  });
  expect(screen.getByText("4.5 / 7")).toBeTruthy();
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
