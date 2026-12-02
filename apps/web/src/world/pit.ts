import { Mesh, MeshBasicMaterial, DoubleSide, Raycaster, Vector3 } from "three";
import { ribbon } from "./track";
export const pitLane = { x: -2, z: 2.35, width: 6, depth: 1.15 };
export function insidePitLane(
  point: { x: number; z: number } | null | undefined,
) {
  return (
    !!point &&
    Math.abs(point.x - pitLane.x) <= pitLane.width / 2 &&
    Math.abs(point.z - pitLane.z) <= pitLane.depth / 2
  );
}

export const pitLaneOffset = -1.45;
export const pitLaneHalfWidth = 0.65;
// Raycast the same ribbon triangles as the visible road, including tight bends.
const surface = new Mesh(
  ribbon(pitLaneOffset - pitLaneHalfWidth, pitLaneOffset + pitLaneHalfWidth),
  new MeshBasicMaterial({ side: DoubleSide }),
);
const down = new Vector3(0, -1, 0);

export function onPitRoute(point: { x: number; z: number } | null | undefined) {
  if (!point) return false;
  if (insidePitLane(point)) return true;
  const ray = new Raycaster(new Vector3(point.x, 1, point.z), down);
  return ray.intersectObject(surface).length > 0;
}
