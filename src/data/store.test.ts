// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
it("rehydrates saved weeks", async () => {
  const { useStore } = await import("./store");
  useStore.getState().setSetup("easy", []);
  vi.resetModules();
  const fresh = await import("./store");
  expect(fresh.useStore.getState().weeks[0].mode).toBe("easy");
  expect(
    Object.keys(JSON.parse(localStorage.getItem("f1-world-v1")!).state),
  ).toEqual(["weeks"]);
});
