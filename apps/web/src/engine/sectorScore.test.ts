import { expect, it } from "vitest";
import { sectorScore } from "./sectorScore";

it("planned break taken: 1.0", () => {
  expect(sectorScore({ isBreak: true }, true, "balanced")).toBe(1.0);
});
it("planned break skipped: 0.4", () => {
  expect(sectorScore({ feel: "great", isBreak: false }, true, "balanced")).toBe(0.4);
});
it("planned but unlogged: 0.5 (the past does not punish)", () => {
  expect(sectorScore(undefined, true, "balanced")).toBe(0.5);
});
it("unplanned Easy break: 0.9", () => {
  expect(sectorScore({ isBreak: true }, false, "easy")).toBe(0.9);
});
it("unplanned Push or Balanced break: 0.6", () => {
  expect(sectorScore({ isBreak: true }, false, "push")).toBe(0.6);
  expect(sectorScore({ isBreak: true }, false, "balanced")).toBe(0.6);
});
it("purple: 1.0", () => {
  expect(sectorScore({ feel: "great", isBreak: false }, false, "balanced")).toBe(1.0);
});
it("green: 0.8", () => {
  expect(sectorScore({ feel: "good", isBreak: false }, false, "balanced")).toBe(0.8);
});
it("yellow: 0.55", () => {
  expect(sectorScore({ feel: "okay", isBreak: false }, false, "balanced")).toBe(0.55);
});
it("red: 0.3", () => {
  expect(sectorScore({ feel: "drained", isBreak: false }, false, "balanced")).toBe(0.3);
});
it("unlogged sector: 0.5", () => {
  expect(sectorScore(undefined, false, "balanced")).toBe(0.5);
});
