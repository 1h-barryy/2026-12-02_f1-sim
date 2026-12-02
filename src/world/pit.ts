export const pitLane = { x: -2, z: 2.35, width: 6, depth: 1.15 };
export function insidePitLane(x: number, z: number) {
  return (
    Math.abs(x - pitLane.x) <= pitLane.width / 2 &&
    Math.abs(z - pitLane.z) <= pitLane.depth / 2
  );
}
