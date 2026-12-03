import { Group, Object3D, Vector3 } from "three";
import { expect, it } from "vitest";
import { selectNumeral, wallPlacements } from "./Trackside";
import { WORLD_SCALE } from "./scale";
import { pitLaneHalfWidth, pitLaneOffset } from "./pit";
import { ribbon } from "./track";

it("keeps a separate sign on each gate and all three numerals in the source", () => {
  const source = new Group();
  for (const n of [1, 2, 3]) {
    const digit = new Object3D();
    digit.name = "BL_SectorGate_A_Num" + n;
    source.add(digit);
  }
  const gates = [1, 2, 3].map((sector) => {
    const gate = source.clone();
    selectNumeral(gate, sector);
    return gate;
  });
  gates.forEach((gate, i) => {
    expect(gate.children.filter((n) => n.visible).map((n) => n.name)).toEqual([
      "BL_SectorGate_A_Num" + (i + 1),
    ]);
  });
  expect(source.children.every((n) => n.visible)).toBe(true);
});

it("joins full-size wall modules at their end pivots around the corner", () => {
  const poses = wallPlacements(0.31, 10);
  for (let i = 1; i < poses.length; i++) {
    const end = new Vector3(2 * WORLD_SCALE, 0, 0).applyMatrix4(poses[i - 1]);
    expect(end.distanceTo(new Vector3().applyMatrix4(poses[i]))).toBeLessThan(
      0.001,
    );
  }
});

it("keeps every triangle of the inner pit ribbon facing up through the bends", () => {
  const road = ribbon(
    pitLaneOffset - pitLaneHalfWidth,
    pitLaneOffset + pitLaneHalfWidth,
  );
  const indices = road.getIndex()!;
  const vertex = (i: number) =>
    new Vector3().fromBufferAttribute(
      road.getAttribute("position"),
      indices.getX(i),
    );
  for (let i = 0; i < indices.count; i += 3) {
    const a = vertex(i);
    expect(
      vertex(i + 1)
        .sub(a)
        .cross(vertex(i + 2).sub(a)).y,
    ).toBeGreaterThan(0);
  }
  road.dispose();
});
