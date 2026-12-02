import { useMemo, useEffect } from "react";
import { ribbon } from "./track";
import { tireMarksMaterial } from "./shaders/tireMarksMaterial";
export type Mark = { ageInWeeks: number; quality: number };
function MarkLine({ ageInWeeks, quality }: Mark) {
  const geometry = useMemo(
      () => ribbon(-0.53 + quality * 0.25, -0.49 + quality * 0.25),
      [quality],
    ),
    material = useMemo(() => tireMarksMaterial(ageInWeeks), [ageInWeeks]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  return <mesh position-y={0.025} geometry={geometry} material={material} />;
}
export function TireMarks({ weeks }: { weeks: Mark[] }) {
  return weeks.map((w) => <MarkLine key={w.ageInWeeks} {...w} />);
}
