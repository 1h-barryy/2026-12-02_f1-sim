import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { RaceResult } from "../data/types";
import type { GhostTimes } from "../engine/race";
import { Camera, Car, Confetti, Terrain, type View } from "./Scene";
import { TireMarks, type Mark } from "./TireMarks";
import { usePlayback } from "./usePlayback";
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
  view?: View;
  result: RaceResult;
  ghostTimes: GhostTimes;
  playback: ReturnType<typeof usePlayback>;
  outcome?: RaceResult["outcome"];
  tireMarks?: Mark[];
  onCarClick?: () => void;
  onPitDrag?: () => void;
  inPit?: boolean;
}
export function World({
  view = "track",
  result,
  ghostTimes,
  playback: controls,
  outcome,
  tireMarks = [],
  onCarClick,
  onPitDrag,
  inPit = false,
}: Props) {
  const debug = new URLSearchParams(location.search).get("debug") === "1";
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
          <Terrain />
          <TireMarks weeks={tireMarks} />
          {Object.keys(result.positionsByDay).map((id) => (
            <Car
              key={id}
              id={id}
              result={result}
              times={ghostTimes}
              day={controls.day}
              outcome={outcome}
              onClick={onCarClick}
              onPitDrag={onPitDrag}
              inPit={inPit}
            />
          ))}
          {outcome === "podium" && <Confetti />}
          <Camera view={view} />
          {debug && <Meter />}
        </Canvas>
      </div>
      {debug && (
        <div
          style={{
            position: "fixed",
            bottom: 8,
            right: 12,
            zIndex: 2,
            background: "#fff",
            padding: 4,
          }}
        >
          <label>
            Replay day{" "}
            <input
              aria-label="Replay day"
              type="range"
              min="0"
              max="7"
              step=".01"
              value={controls.day}
              onChange={(e) => controls.seek(+e.target.value)}
            />
          </label>
          <button
            onClick={() => {
              if (controls.day === 7) controls.seek(0);
              controls.play(!controls.playing);
            }}
          >
            {controls.playing ? "Pause" : "Play"}
          </button>
          <select
            aria-label="Playback speed"
            value={controls.speed}
            onChange={(e) => controls.setSpeed(+e.target.value)}
          >
            {[0.5, 1, 2].map((v) => (
              <option key={v} value={v}>
                {v}x
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
}
