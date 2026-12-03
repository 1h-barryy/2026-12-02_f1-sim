// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Camera } from "./Scene";

const { setLookAt } = vi.hoisted(() => ({ setLookAt: vi.fn() }));
vi.mock("@react-three/drei", async () => {
  const { useImperativeHandle } = await import("react");
  return {
    CameraControls: ({
      ref,
    }: {
      ref: React.Ref<{ setLookAt: typeof setLookAt }>;
    }) => {
      useImperativeHandle(ref, () => ({ setLookAt }));
      return null;
    },
  };
});
afterEach(() => {
  cleanup();
  setLookAt.mockClear();
});
it("moves smoothly to each camera shot and can retake the same shot", () => {
  render(<Camera view="track" cameraKeys />);
  fireEvent.keyDown(window, { key: "G" });
  expect(setLookAt).toHaveBeenLastCalledWith(-2, 2.7, 9, -3, 0.3, 1, true);
  fireEvent.keyDown(window, { key: "p" });
  expect(setLookAt).toHaveBeenLastCalledWith(6, 4, 8, 2, 0.6, 0.95, true);
  fireEvent.keyDown(window, { key: "T" });
  fireEvent.keyDown(window, { key: "T" });
  expect(setLookAt).toHaveBeenLastCalledWith(11, 17, 19, 0, 0, 0, true);
  expect(setLookAt).toHaveBeenCalledTimes(5);
});
it("leaves ordinary sessions, form typing and replay shortcuts alone", () => {
  const app = render(<Camera view="free" cameraKeys={false} />);
  fireEvent.keyDown(window, { key: "g" });
  app.rerender(
    <>
      <input aria-label="note" />
      <Camera view="free" cameraKeys />
    </>,
  );
  fireEvent.keyDown(app.getByLabelText("note"), { key: "p" });
  for (const key of ["n", "f", "r", "1", "2", "4", "8"])
    fireEvent.keyDown(window, { key });
  expect(setLookAt).not.toHaveBeenCalled();
});

it("frames the meter-scale podium for both playback and the P shortcut", () => {
  render(<Camera view="podium" cameraKeys compactPodium />);
  const shot = [3.6, 2.1, 5, 2, 0.15, 1.35, true];
  expect(setLookAt).toHaveBeenLastCalledWith(...shot);
  fireEvent.keyDown(window, { key: "T" });
  fireEvent.keyDown(window, { key: "P" });
  expect(setLookAt).toHaveBeenLastCalledWith(...shot);
});
