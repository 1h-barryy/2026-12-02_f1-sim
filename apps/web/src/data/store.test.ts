// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
it("rehydrates saved weeks", async () => {
  const { useStore } = await import("./store");
  useStore.getState().setSetup("easy", [], []);
  useStore.getState().dismissIntro();
  vi.resetModules();
  const fresh = await import("./store");
  expect(fresh.useStore.getState().weeks[0].mode).toBe("easy");
  expect(fresh.useStore.getState().introSeen).toBe(true);
  expect(
    Object.keys(JSON.parse(localStorage.getItem("f1-world-v2")!).state),
  ).toEqual(["weeks", "introSeen"]);
});
