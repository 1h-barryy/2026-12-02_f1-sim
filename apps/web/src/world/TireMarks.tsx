import { useMemo, useEffect } from "react";
import { ribbon } from "./track";
import { tireMarksMaterial } from "./shaders/tireMarksMaterial";
import { markOpacity } from "./shaders/tireMarksFade";
export type Mark = { ageInWeeks: number; quality: number };

function MarkLine({
  ageInWeeks,
  opacity,
}: {
  ageInWeeks: number;
  opacity: number;
}) {
  const geometry = useMemo(() => {
    const offset = ageInWeeks * 0.042;
    return ribbon(-0.66 + offset, -0.35 + offset);
  }, [ageInWeeks]);
  const material = useMemo(
    () => tireMarksMaterial(opacity, ageInWeeks),
    [opacity, ageInWeeks],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh
      position-y={0.015 + ageInWeeks * 0.0003}
      geometry={geometry}
      material={material}
    />
  );
}
export function TireMarks({ weeks }: { weeks: Mark[] }) {
  return weeks.map(({ ageInWeeks, quality }) => {
    const opacity = markOpacity(ageInWeeks, quality);
    return (
      opacity > 0 && (
        <MarkLine key={ageInWeeks} ageInWeeks={ageInWeeks} opacity={opacity} />
      )
    );
  });
}
