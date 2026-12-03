import { useState, useEffect, useCallback } from "react";
const lightInterval = 0.6;
const startDuration = 6 * lightInterval;

export function usePlayback(initial: number, endDay: number) {
  const [day, seek] = useState(initial),
    [playing, play] = useState(false),
    [speed, setSpeed] = useState(1);
  const [withLights, setWithLights] = useState(false);
  const start = useCallback((lightsReady: boolean) => {
    setWithLights(lightsReady);
    // Negative time stages the cars. Zero is lights out and the first lap.
    seek(lightsReady ? -startDuration : -lightInterval);
    play(true);
  }, []);
  useEffect(() => {
    if (!playing) return;
    let frame = 0,
      last = performance.now();
    function tick(now: number) {
      const dt = (now - last) / 1000;
      last = now;
      seek((d) => Math.min(endDay, d + dt * speed));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, endDay]);
  useEffect(() => {
    if (day >= endDay) play(false);
  }, [day, endDay]);
  return {
    start,
    endDay,
    starting: day < 0,
    lights:
      withLights && day < 0
        ? Math.floor((day + startDuration) / lightInterval)
        : 0,
    day: Math.max(0, Math.min(day, endDay)),
    seek,
    playing,
    play,
    speed,
    setSpeed,
  };
}
