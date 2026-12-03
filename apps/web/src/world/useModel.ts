import { useEffect, useMemo, useState } from "react";
import { Object3D } from "three";
import { ghostModel, loadModel, modelUrl } from "./modelLoader";

export const carName = modelUrl("CA_Car_A") ? "CA_Car_A" : "CA_Car_Hero";
const ghosts = new WeakMap<Object3D, Object3D>();
export function useModel(name: string, ghost = false) {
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
  return useMemo(() => {
    if (!source) return null;
    if (!ghost) return source.clone();
    let merged = ghosts.get(source);
    if (!merged) {
      merged = ghostModel(source);
      ghosts.set(source, merged);
    }
    return merged.clone();
  }, [source, ghost]);
}
