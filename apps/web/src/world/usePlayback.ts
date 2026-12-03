import { useState, useEffect } from "react";
export function usePlayback(initial: number, endDay: number) {
  const [day, seek] = useState(initial),
    [playing, play] = useState(false),
    [speed, setSpeed] = useState(1);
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
    endDay,
    day: Math.min(day, endDay),
    seek,
    playing,
    play,
    speed,
    setSpeed,
  };
}
