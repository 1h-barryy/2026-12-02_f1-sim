import { pointAt } from "./track";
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

export const pitLaneOffset = -1.55;
export const pitLaneHalfWidth = 0.42;
const laneSamples = Array.from(
  { length: 161 },
  (_, i) => pointAt(i / 160, pitLaneOffset).position,
);

export function onPitRoute(point: { x: number; z: number } | null | undefined) {
  if (!point) return false;
  if (insidePitLane(point)) return true;
  // Use the same straight segments that make up the paved ribbon.
  for (let i = 1; i < laneSamples.length; i++) {
    const a = laneSamples[i - 1],
      b = laneSamples[i];
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const t = Math.max(
      0,
      Math.min(
        1,
        ((point.x - a.x) * dx + (point.z - a.z) * dz) / (dx * dx + dz * dz),
      ),
    );
    if (
      Math.hypot(point.x - a.x - t * dx, point.z - a.z - t * dz) <=
      pitLaneHalfWidth
    )
      return true;
  }
  return false;
}
