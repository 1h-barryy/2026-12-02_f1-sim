import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { raceField } from "./grid";
import type { CarId, DayCheckIn, RaceResult } from "../data/types";
import type { GhostTimes } from "../engine/race";
import { Camera, Car, Confetti, Terrain, type View } from "./Scene";
import { TireMarks, type Mark } from "./TireMarks";
import { useModel } from "./useModel";
import { usePlayback } from "./usePlayback";
import { checkInLapSeconds } from "./sectors";

// Advance once before the road and player read the same frame's position.
function LapClock({
  entry,
  progress,
  cancel,
}: {
  entry?: DayCheckIn;
  progress: RefObject<number>;
  cancel: boolean;
}) {
  useLayoutEffect(() => {
    progress.current = entry ? 0 : -1;
  }, [entry, progress]);
  useFrame((_, dt) => {
    if (cancel) progress.current = -1;
    if (progress.current < 0) return;
    progress.current += dt / checkInLapSeconds;
    if (progress.current >= 1) progress.current = -1;
  }, -1);
  return null;
}
function Meter() {
  const [value, set] = useState(""),
    time = useRef(0),
    frames = useRef(0);
  useFrame(({ gl }, dt) => {
    time.current += dt;
    frames.current++;
    if (time.current >= 1) {
      set(
        Math.round(frames.current / time.current) +
          " fps / " +
          gl.info.render.calls +
          " draws / " +
          gl.info.render.triangles +
          " tris",
      );
      time.current = 0;
      frames.current = 0;
    }
  });
  return (
    <Html fullscreen style={{ pointerEvents: "none" }}>
      <output
        style={{
          position: "absolute",
          bottom: 48,
          right: 12,
          background: "#fff",
          font: "11px monospace",
        }}
      >
        {value}
      </output>
    </Html>
  );
}
interface Props {
  cameraKeys: boolean;
  showMeter: boolean;
  field?: ReturnType<typeof raceField>;
  onLightsReady: (ready: boolean) => void;
  checkInLap?: DayCheckIn;
  view?: View;
  result: RaceResult;
  ghostTimes: GhostTimes;
  playback: ReturnType<typeof usePlayback>;
  outcome?: RaceResult["outcome"];
  tireMarks?: Mark[];
  onCarClick?: () => void;
  onPitDrag?: () => void;
  inPit?: boolean;
  inGarage?: boolean;
}
export function World({
  view = "track",
  cameraKeys,
  showMeter,
  field,
  onLightsReady,
  checkInLap,
  result,
  ghostTimes,
  playback: controls,
  outcome,
  tireMarks = [],
  onCarClick,
  onPitDrag,
  inPit = false,
  inGarage = false,
}: Props) {
  const stand = useModel("PR_Podium_A");
  const lapProgress = useRef(-1);
  return (
    <>
      <div style={{ position: "fixed", inset: 0, zIndex: 0 }}>
        <Canvas shadows camera={{ position: [11, 17, 19], fov: 38 }}>
          <color attach="background" args={["#e0e5de"]} />
          <hemisphereLight intensity={2} args={["#fff8ec", "#a1aaa0"]} />
          <directionalLight
            castShadow
            position={[3, 10, 5]}
            intensity={2}
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-12}
            shadow-camera-right={12}
          />
          <LapClock
            entry={checkInLap}
            progress={lapProgress}
            cancel={!!outcome || controls.playing || inPit || inGarage}
          />
          <Terrain
            lights={controls.lights}
            onLightsReady={onLightsReady}
            stand={stand}
            checkInLap={checkInLap}
            lapProgress={lapProgress}
          />
          <TireMarks weeks={tireMarks} />
          {(Object.keys(result.positionsByDay) as CarId[]).map((id) => (
            <Car
              key={id}
              compactPodium={!!stand}
              checkInLap={checkInLap}
              lapProgress={lapProgress}
              id={id}
              racePose={field?.find((car) => car.id === id)}
              result={result}
              times={ghostTimes}
              day={controls.day}
              outcome={outcome}
              onClick={onCarClick}
              onPitDrag={onPitDrag}
              inGarage={inGarage}
              inPit={inPit}
            />
          ))}
          {outcome === "podium" && <Confetti />}
          <Camera view={view} cameraKeys={cameraKeys} compactPodium={!!stand} />
          {showMeter && <Meter />}
        </Canvas>
      </div>
    </>
  );
}
