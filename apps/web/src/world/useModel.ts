import { useEffect, useMemo, useState } from "react";
import { Mesh, Object3D } from "three";
import { ghostModel, loadModel, modelUrl } from "./modelLoader";

export const carName = modelUrl("CA_Car_A") ? "CA_Car_A" : "CA_Car_Hero";
const ghosts = new WeakMap<Object3D, ReturnType<typeof ghostModel>>();
export function useModel(name: string, color?: string) {
  const [source, setSource] = useState<Object3D | null>(null);
  useEffect(() => {
    let active = true;
    void loadModel(name).then((model) => {
      if (active) setSource(model);
    });
    return () => {
      active = false;
    };
  }, [name]);
  const model = useMemo(() => {
    if (!source) return null;
    if (!color) return source.clone();
    let merged = ghosts.get(source);
    if (!merged) {
      merged = ghostModel(source);
      ghosts.set(source, merged);
    }
    const car = merged.clone();
    car.material = merged.material.clone();
    car.material.color.set(color);
    return car;
  }, [source, color]);
  useEffect(
    () => () => {
      if (color && model instanceof Mesh) model.material.dispose();
    },
    [model, color],
  );
  return model;
}
