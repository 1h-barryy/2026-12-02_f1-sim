import { expect, it } from "vitest";
import { markOpacity } from "./tireMarksFade";

it("wears away each week and completely disappears at the cutoff", () => {
  for (const quality of [0, 0.5, 1]) {
    for (let age = 1; age <= 8; age++)
      expect(markOpacity(age, quality)).toBeLessThan(
        markOpacity(age - 1, quality),
      );
    expect(markOpacity(8, quality)).toBe(0);
    expect(markOpacity(20, quality)).toBe(0);
  }
});
it("starts with equal fresh rubber and fades a low-quality week faster", () => {
  expect(markOpacity(0, 0)).toBe(markOpacity(0, 1));
  expect(markOpacity(3, 0)).toBeLessThan(markOpacity(3, 1));
});
