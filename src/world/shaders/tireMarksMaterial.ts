import { MeshBasicMaterial, DoubleSide } from "three";
// TODO(Barry): replace with the fading tire-mark shader
export function tireMarksMaterial(ageInWeeks: number) {
  return new MeshBasicMaterial({
    color: "#22282c",
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    opacity: 0.18 / (1 + ageInWeeks),
  });
}
