import {
  CatmullRomCurve3,
  Vector3,
  BufferGeometry,
  Float32BufferAttribute,
} from "three";
const curve = new CatmullRomCurve3(
  [
    [-6.8, 2.8],
    [-2, 4],
    [4, 4],
    [8, 0.8],
    [5.5, -3],
    [0.5, -2.7],
    [-4, -3.7],
    [-8, -1.7],
  ].map(([x, z]) => new Vector3(x, 0, z)),
  true,
  // Keep the inside turn radius wider than the full pit-lane offset.
  "catmullrom",
  0.64,
);
export function pointAt(progress: number, lane: number) {
  const t = ((progress % 1) + 1) % 1,
    direction = curve.getTangentAt(t);
  const position = curve
    .getPointAt(t)
    .addScaledVector(new Vector3(-direction.z, 0, direction.x), lane);
  return { position, direction };
}
export function ribbon(left: number, right: number, start = 0, end = 1) {
  const vertices: number[] = [],
    indices: number[] = [],
    uvs: number[] = [];
  const segments = Math.max(1, Math.ceil((end - start) * 160));
  for (let i = 0; i <= segments; i++) {
    for (const lane of [left, right])
      vertices.push(
        ...pointAt(
          start + ((end - start) * i) / segments,
          lane,
        ).position.toArray(),
      );
    uvs.push(i / segments, 0, i / segments, 1);
    if (i) {
      const n = 2 * i;
      indices.push(n - 2, n - 1, n, n, n - 1, n + 1);
    }
  }
  const mesh = new BufferGeometry();
  mesh.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  mesh.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}
