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
