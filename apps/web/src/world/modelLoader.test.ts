import { Box3, BoxGeometry, Group, Mesh, Vector3 } from "three";
import { expect, it } from "vitest";
import { ghostModel, loadModel, scaledModel } from "./modelLoader";
import { WORLD_SCALE } from "./scale";

it("returns the placeholder signal for an absent GLB", async () => {
  expect(await loadModel("NoSuchModel")).toBeNull();
});
it("preserves node pivots and bakes the same scaled bounds into one ghost mesh", () => {
  const scene = new Group();
  for (const x of [-1, 1]) {
    const wheel = new Mesh(new BoxGeometry());
    wheel.name = "wheel" + x;
    wheel.position.x = x;
    scene.add(wheel);
  }
  const car = scaledModel(scene);
  expect(car.getObjectByName("wheel1")?.position.x).toBe(1);
  const ghost = ghostModel(car);
  expect(ghost.children).toHaveLength(0);
  for (const model of [car, ghost]) {
    expect(
      new Box3().setFromObject(model).getSize(new Vector3()).x,
    ).toBeCloseTo(3 * WORLD_SCALE);
  }
});
