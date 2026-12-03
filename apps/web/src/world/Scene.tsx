import { useEffect, useMemo, useRef, type RefObject } from "react";
import { CameraControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import {
  CanvasTexture,
  SRGBColorSpace,
  CubicBezierCurve3,
  DoubleSide,
  Group,
  Mesh,
  InstancedMesh,
  Object3D,
  Vector3,
} from "three";
import {
  sectorIds,
  type CarId,
  type DayCheckIn,
  type SectorId,
  type RaceResult,
} from "../data/types";
import type { GhostTimes } from "../engine/race";
import { palette as p } from "./palette";
import { pointAt, ribbon } from "./track";
import { carDay } from "./playback";
import { pitLane, pitLaneOffset, pitLaneHalfWidth } from "./pit";
import { usePitDrag } from "./usePitDrag";
import { checkInLane, sectorAt } from "./sectors";
import { acceptsShortcut } from "./keyboard";
import { carName, useModel } from "./useModel";
import { cars, gridOffset } from "./grid";
import { Trackside, type StartLights } from "./Trackside";
export type View = "grid" | "garage" | "track" | "podium" | "free";
type XYZ = [number, number, number];
const podium: XYZ[] = [
  [2, 1, 0.95],
  [0.5, 0.7, 0.95],
  [3.5, 0.45, 0.95],
];
function Block({ pos, size, color }: { pos: XYZ; size: XYZ; color: string }) {
  return (
    <mesh position={pos} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
function Road({
  a,
  b,
  y,
  color,
}: {
  a: number;
  b: number;
  y: number;
  color: string;
}) {
  const geom = useMemo(() => ribbon(a, b), [a, b]);
  useEffect(() => () => geom.dispose(), [geom]);
  return (
    <mesh geometry={geom} position-y={y} receiveShadow>
      <meshStandardMaterial color={color} side={DoubleSide} />
    </mesh>
  );
}
type LapProps = { checkInLap?: DayCheckIn; lapProgress: RefObject<number> };
const feelColors = {
  great: "#9563d5",
  good: "#49ad77",
  okay: "#edbf47",
  drained: "#da5951",
};
function TrackSector({
  index,
  sector,
  checkInLap,
  lapProgress,
}: LapProps & { index: number; sector: SectorId }) {
  const start = index / 3;
  const geometry = useMemo(
    () => ribbon(-0.8, 0.8, start, start + 1 / 3),
    [start],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  const marker = useMemo(() => pointAt(start, 0), [start]);
  const flash = useRef<Mesh>(null);
  const entry = checkInLap?.sectors[sector];
  const color = entry?.isBreak ? p.pit : entry && feelColors[entry.feel];
  useFrame(() => {
    flash.current!.visible =
      !!color &&
      lapProgress.current >= 0 &&
      sectorAt(lapProgress.current) === sector;
  });
  return (
    <>
      <mesh ref={flash} visible={false} geometry={geometry} position-y={0.009}>
        <meshBasicMaterial color={color ?? p.asphalt} side={DoubleSide} />
      </mesh>
      <mesh
        position={[marker.position.x, 0.02, marker.position.z]}
        rotation-y={Math.atan2(marker.direction.x, marker.direction.z)}
      >
        <boxGeometry args={[1.6, 0.014, index === 0 ? 0.2 : 0.12]} />
        <meshStandardMaterial color={p.kerbWhite} />
      </mesh>
    </>
  );
}
export function Terrain({
  stand,
  lights,
  onLightsReady,
  ...props
}: LapProps & StartLights & { stand: Object3D | null }) {
  const garage = useModel("BL_Garage_A");

  return (
    <>
      <Block pos={[0, -0.26, 0]} size={[20, 0.48, 12]} color={p.grass} />
      <Road
        a={pitLaneOffset - pitLaneHalfWidth}
        b={pitLaneOffset + pitLaneHalfWidth}
        y={0}
        color={p.pit}
      />
      <Road a={-0.84} b={-0.8} y={0.006} color={p.kerbWhite} />
      {sectorIds.map((sector, index) => (
        <TrackSector key={sector} sector={sector} index={index} {...props} />
      ))}
      <Road a={-0.8} b={0.8} y={0} color={p.asphalt} />
      <Road a={-0.025} b={0.025} y={0.012} color={p.kerbWhite} />
      <Road a={0.8} b={0.9} y={0.006} color={p.kerbRed} />
      <Block
        pos={[pitLane.x, 0.015, pitLane.z]}
        size={[pitLane.width, 0.04, pitLane.depth]}
        color={p.asphalt}
      />
      <Block
        pos={[-3, 0.037, pitLane.z]}
        size={[1.15, 0.012, 0.85]}
        color={p.concrete}
      />
      <Trackside lights={lights} onLightsReady={onLightsReady} />
      {garage ? (
        <primitive object={garage} position={[-3, 0, 0.75]} />
      ) : (
        <>
          <Block
            pos={[-3, 0.7, -0.17]}
            size={[3, 1.4, 0.14]}
            color={p.concrete}
          />
          <Block
            pos={[-4.44, 0.7, 0.65]}
            size={[0.12, 1.4, 1.7]}
            color={p.concrete}
          />
          <Block
            pos={[-1.56, 0.7, 0.65]}
            size={[0.12, 1.4, 1.7]}
            color={p.concrete}
          />
          <Block
            pos={[-3, 1.45, 0.78]}
            size={[3.25, 0.12, 2]}
            color={p.concrete}
          />
        </>
      )}
      {stand ? (
        <primitive object={stand} position={[2, 0, 0.95]} />
      ) : (
        podium.map(([x, y, z]) => (
          <Block
            key={x}
            pos={[x, y / 2, z]}
            size={[1.4, y, 1.05]}
            color={p.concrete}
          />
        ))
      )}
    </>
  );
}
const gridPose = pointAt(gridOffset, -0.24);
const garageExit = new CubicBezierCurve3(
  new Vector3(-3, 0, 0.75),
  new Vector3(-3, 0, pitLane.z + 1),
  gridPose.position.clone().addScaledVector(gridPose.direction, -1.6),
  gridPose.position,
);

export function Car({
  id,
  result,
  times,
  racePose,
  day,
  outcome,
  compactPodium,
  onClick,
  onPitDrag,
  inGarage,
  inPit,
  checkInLap,
  lapProgress,
}: LapProps & {
  id: CarId;
  racePose?: { progress: number; lane: number };
  result: RaceResult;
  times: GhostTimes;
  day: number;
  outcome?: RaceResult["outcome"];
  compactPodium: boolean;
  onClick?: () => void;
  onPitDrag?: () => void;
  inGarage: boolean;
  inPit: boolean;
}) {
  const group = useRef<Group>(null),
    player = id === "you",
    rank = result.positionsByDay[id][6];
  const model = useModel(carName, player ? undefined : cars[id].color);
  const previous = useRef<{ position: Vector3; yaw: number } | null>(null);
  const rig = useMemo(() => {
    if (!model || !player) return null;
    const node = (suffix: string) =>
      model.getObjectByName(carName + "_" + suffix);
    return {
      wheels: ["WheelFL", "WheelFR", "WheelRL", "WheelRR"].map(node),
      steering: ["SteerFL", "SteerFR"].map(node),
      flap: node("DRSFlap"),
    };
  }, [model, player]);
  const pose = racePose ?? carDay(result, times, id, day);
  const { lane } = pose;
  const { position, direction } = pointAt(
    pose.progress + (racePose ? 0 : gridOffset),
    lane,
  );
  const dragging = usePitDrag(
    group,
    player ? onClick : undefined,
    player ? onPitDrag : undefined,
  );
  const departure = useRef(1);
  const pitBox = new Vector3(-3, 0.06, pitLane.z);
  const target = new Vector3(-3, 0.08, 0.75);
  useFrame((_, dt) => {
    const car = group.current!;
    if (dragging.current) return;
    if (player && inGarage) {
      departure.current = 0;
      car.position.copy(garageExit.v0);
      car.position.y = 0.05;
      car.rotation.y = 0;
    } else if (
      player &&
      !racePose &&
      day === 0 &&
      !inPit &&
      !checkInLap &&
      departure.current < 1
    ) {
      departure.current = Math.min(1, departure.current + dt / 1.6);
      const t = departure.current;
      const eased = t * t * (3 - 2 * t);
      garageExit.getPoint(eased, car.position);
      car.position.y = 0.05;
      const heading = garageExit.getTangent(eased);
      car.rotation.y = Math.atan2(heading.x, heading.z);
    } else if (inPit && player) {
      car.position.lerp(pitBox, 1 - Math.exp(-dt * 8));
      car.rotation.y = Math.PI / 2;
    } else if (player && checkInLap && lapProgress.current >= 0) {
      const t = lapProgress.current;
      const laneAt = (t: number) =>
        pointAt(t, checkInLane(t, checkInLap, lane)).position;
      const here = laneAt(t);
      const ahead = laneAt(Math.min(1, t + 0.0005));
      car.position.copy(here);
      car.position.y = 0.06;
      car.rotation.y = Math.atan2(ahead.x - here.x, ahead.z - here.z);
    } else if (outcome === "podium" && rank <= 3) {
      const [x, y, z] = podium[rank - 1];
      // A meter-scale awards stand holds people. Park the cars in front.
      if (compactPodium) car.position.set(2 + (x - 2) * 0.32, 0.01, z + 0.68);
      else car.position.set(x, y + 0.03, z);
      car.rotation.y = -0.25;
    } else if (outcome === "finish" && player) {
      car.position.lerp(target, 1 - Math.exp(-dt * 2));
    } else if (outcome === "dnf" && player) {
      car.position.set(-3.4, 0.09, 0.85);
      car.rotation.y = 0.25;
    } else {
      departure.current = 1;
      car.position.copy(position);
      car.position.y = 0.05;
      car.rotation.y = Math.atan2(direction.x, direction.z);
    }
    if (rig) {
      const last = previous.current;
      if (last) {
        const distance = car.position.distanceTo(last.position);
        const turn = car.rotation.y - last.yaw;
        const steer =
          distance > 0.00001
            ? Math.atan2(Math.sin(turn), Math.cos(turn)) / distance
            : 0;
        for (const wheel of rig.wheels)
          if (wheel) wheel.rotateX(distance / 0.065);
        for (const pin of rig.steering)
          if (pin) pin.rotation.y = Math.max(-0.5, Math.min(0.5, steer * 0.45));
        if (rig.flap)
          rig.flap.rotation.x =
            distance > 0.00001 && Math.abs(steer) < 0.12
              ? ((rig.flap.userData.open_deg ?? -35) * Math.PI) / 180
              : 0;
        last.position.copy(car.position);
        last.yaw = car.rotation.y;
      } else
        previous.current = {
          position: car.position.clone(),
          yaw: car.rotation.y,
        };
    }
  });
  function part(pos: XYZ, size: XYZ, color: string) {
    return (
      <mesh key={pos.join()} position={pos} castShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={color}
          transparent={!player}
          opacity={player ? 1 : 0.4}
          depthWrite={player}
        />
      </mesh>
    );
  }
  return (
    <group ref={group}>
      {model ? (
        <primitive object={model} />
      ) : (
        <>
          {part([0, 0.21, 0], [0.43, 0.25, 0.85], cars[id].color)}
          {[-0.25, 0.25].flatMap((x) =>
            [-0.25, 0.25].map((z) =>
              part(
                [x, 0.14, z],
                [0.13, 0.24, 0.21],
                player ? "#343a40" : p.ghost,
              ),
            ),
          )}
        </>
      )}
      {!player && <GhostLabel name={cars[id].name} />}
    </group>
  );
}
function GhostLabel({ name }: { name: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const font = "28px system-ui";
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(name).width) + 20;
    canvas.height = 40;
    ctx.font = font;
    ctx.fillStyle = "#f4f4ed";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#34434a";
    ctx.textBaseline = "middle";
    ctx.fillText(name, 10, canvas.height / 2);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, [name]);
  useEffect(() => () => texture.dispose(), [texture]);
  const height = 0.012;
  return (
    <sprite
      position={[0, 0.43, 0]}
      scale={[(height * texture.image.width) / texture.image.height, height, 1]}
      renderOrder={2}
    >
      <spriteMaterial
        map={texture}
        sizeAttenuation={false}
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
      />
    </sprite>
  );
}
const eyes: Record<Exclude<View, "free">, XYZ> = {
  grid: [-14.1, 4.35, -3.8],
  track: [11, 17, 19],
  garage: [-2, 2.7, 9],
  podium: [6, 4, 8],
};
const targets: Record<Exclude<View, "free">, XYZ> = {
  grid: [-7.6, 0.35, 1.6],
  track: [0, 0, 0],
  garage: [-3, 0.3, 1],
  podium: [2, 0.6, 0.95],
};
export function Camera({
  view,
  cameraKeys,
  compactPodium = false,
}: {
  compactPodium?: boolean;
  view: View;
  cameraKeys: boolean;
}) {
  const ref = useRef<CameraControls>(null);
  useEffect(() => {
    function move(shot: Exclude<View, "free">) {
      if (shot === "podium" && compactPodium) {
        void ref.current?.setLookAt(3.6, 2.1, 5.0, 2, 0.15, 1.35, true);
      } else {
        void ref.current?.setLookAt(...eyes[shot], ...targets[shot], true);
      }
    }
    if (view !== "free") move(view);
    if (!cameraKeys) return;
    function shortcut(event: KeyboardEvent) {
      if (!acceptsShortcut(event)) return;
      switch (event.key.toLowerCase()) {
        case "g":
          move("garage");
          break;
        case "t":
          move("track");
          break;
        case "p":
          move("podium");
          break;
        default:
          return;
      }
      event.preventDefault();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [view, cameraKeys, compactPodium]);
  return (
    <CameraControls
      ref={ref}
      minDistance={4}
      maxDistance={34}
      maxPolarAngle={Math.PI * 0.47}
      makeDefault
    />
  );
}
export function Confetti() {
  const mesh = useRef<InstancedMesh>(null),
    elapsed = useRef(0),
    piece = useMemo(() => new Object3D(), []);
  useFrame((_, dt) => {
    const t = (elapsed.current += dt);
    mesh.current!.visible = t < 3;
    if (t >= 3) return;
    for (let i = 0; i < 32; i++) {
      piece.position.set(
        2 + Math.sin(i * 5 + t) * 2,
        4 - ((t + (i % 7) * 0.1) % 3.6),
        podium[0][2] + Math.cos(i * 3) * 1.6,
      );
      piece.rotation.set(t + i, t * 2, 0);
      piece.updateMatrix();
      mesh.current!.setMatrixAt(i, piece.matrix);
    }
    mesh.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, 32]}
      frustumCulled={false}
    >
      <planeGeometry args={[0.09, 0.16]} />
      <meshBasicMaterial color={p.team} side={DoubleSide} />
    </instancedMesh>
  );
}
