// @vitest-environment jsdom
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { subWeeks, parseISO } from "date-fns";
import { Dashboard } from "./Dashboard";
import { today, weekId } from "../data/dates";
import { useStore, newWeek } from "../data/store";
vi.mock("../world", () => ({ World: () => null }));
afterEach(() => {
  cleanup();
  useStore.getState().reset();
});
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
it("blocks a third pit day and saves the selected two", () => {
  render(<Dashboard />);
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
  expect(useStore.getState().weeks[0].pitDays).toHaveLength(2);
});
it("editing the same day replaces its check-in", () => {
  render(<Dashboard />);
  click("Skip");
  click("Daily check-in");
  click("Save check-in");
  click("Daily check-in");
  click("5");
  click("Save check-in");
  expect(useStore.getState().weeks[0].checkIns.map((c) => c.energy)).toEqual([
    5,
  ]);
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
