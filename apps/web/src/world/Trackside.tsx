import { useEffect, useLayoutEffect, useMemo } from "react";
import { InstancedMesh, Mesh, MeshStandardMaterial, Object3D } from "three";
import { pointAt } from "./track";
import { WORLD_SCALE } from "./scale";
import { useModel } from "./useModel";

// Fit the two-metre modules end to end along the outside verge. Their
// local +X axis runs from the start pivot to the far end of the module.
export function wallPlacements(start: number, count: number) {
  const length = 2 * WORLD_SCALE;
  let t = start;
  return Array.from({ length: count }, () => {
    const here = pointAt(t, 1.08).position;
    let step = 0.007;
    for (let i = 0; i < 3; i++) {
      step *= length / pointAt(t + step, 1.08).position.distanceTo(here);
    }
    t += step;
    const chord = pointAt(t, 1.08).position.sub(here);
    const pose = new Object3D();
    pose.position.copy(here);
    pose.rotation.y = Math.atan2(-chord.z, chord.x);
    pose.updateMatrix();
    return pose.matrix;
  });
}

function Wall({
  name,
  starts,
  count,
}: {
  name: string;
  starts: number[];
  count: number;
}) {
  const model = useModel(name);
  const instances = useMemo(() => {
    const module = model?.getObjectByName(name);
    if (!(module instanceof Mesh)) return null;
    module.updateWorldMatrix(true, false);
    const placements = starts.flatMap((start) => wallPlacements(start, count));
    const batch = new InstancedMesh(
      module.geometry,
      module.material,
      placements.length,
    );
    batch.name = name;
    batch.castShadow = batch.receiveShadow = true;
    placements.forEach((pose, i) =>
      batch.setMatrixAt(i, pose.multiply(module.matrixWorld)),
    );
    return batch;
  }, [model, name, starts, count]);
  useEffect(
    () => () => {
      instances?.dispose();
    },
    [instances],
  );
  return instances && <primitive object={instances} />;
}

const tireWallStarts = [0.31, 0.88];
const barrierStarts = [0.43, 0.75];

export function selectNumeral(gate: Object3D, sector: number) {
  for (const n of [1, 2, 3]) {
    const numeral = gate.getObjectByName("BL_SectorGate_A_Num" + n);
    if (numeral) numeral.visible = sector === n;
  }
}

export type StartLights = {
  lights: number;
  onLightsReady: (ready: boolean) => void;
};

function Gantry({
  progress,
  sector,
  lights = 0,
  onLightsReady,
}: { progress: number; sector?: number } & Partial<StartLights>) {
  const model = useModel(sector ? "BL_SectorGate_A" : "BL_StartFinish_A");
  const { position, direction } = pointAt(progress, 0);
  // Mount the finish lights and sector-one sign back to back on the shared stripe.
  if (progress === 0)
    position.addScaledVector(direction, sector ? 0.085 : -0.085);
  const yaw =
    Math.atan2(direction.x, direction.z) + (sector === 1 ? 0 : Math.PI);
  useLayoutEffect(() => {
    if (model && sector) selectNumeral(model, sector);
  }, [model, sector]);
  const bulbs = useMemo(() => {
    const found: {
      node: Mesh;
      number: number;
      original: MeshStandardMaterial;
      bulb: MeshStandardMaterial;
    }[] = [];
    if (!sector)
      model?.traverse((node) => {
        const number = /_Light(\d+)$/.exec(node.name);
        if (
          number &&
          node instanceof Mesh &&
          node.material instanceof MeshStandardMaterial
        ) {
          const bulb = node.material.clone();
          bulb.map = null;
          bulb.vertexColors = false;
          found.push({
            node,
            number: Number(number[1]),
            original: node.material,
            bulb,
          });
        }
      });
    return found;
  }, [model, sector]);
  useLayoutEffect(() => {
    for (const { node, bulb } of bulbs) node.material = bulb;
    onLightsReady?.(bulbs.length === 5);
    return () => {
      for (const { node, original, bulb } of bulbs) {
        node.material = original;
        bulb.dispose();
      }
    };
  }, [bulbs, onLightsReady]);
  useLayoutEffect(() => {
    for (const { number, bulb } of bulbs) {
      bulb.color.set(number <= lights ? "#ff2020" : "#22191a");
      bulb.emissive.set(number <= lights ? "#ff0808" : "#000000");
    }
  }, [bulbs, lights]);
  if (!model) return null;
  return <primitive object={model} position={position} rotation-y={yaw} />;
}

export function Trackside(props: StartLights) {
  const pitTires = useModel("PR_TireStack_A");
  const garageTires = useModel("PR_TireStack_A");
  return (
    <>
      {pitTires && (
        <primitive object={pitTires} position={[-2.2, 0.035, 1.88]} />
      )}
      {garageTires && (
        <primitive object={garageTires} position={[-3.45, 0.025, 1.27]} />
      )}
      <Wall name="BR_TireWall_A" starts={tireWallStarts} count={10} />
      <Wall name="BR_Barrier_A" starts={barrierStarts} count={5} />
      <Gantry progress={0} {...props} />
      <Gantry progress={0} sector={1} />
      <Gantry progress={1 / 3} sector={2} />
      <Gantry progress={2 / 3} sector={3} />
    </>
  );
}
