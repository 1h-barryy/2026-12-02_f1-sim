import { useState, useEffect } from "react";
export function usePlayback(initial = 0) {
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
      seek((d) => Math.min(7, d + dt * speed));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed]);
  useEffect(() => {
    if (day === 7) play(false);
  }, [day]);
  return { day, seek, playing, play, speed, setSpeed };
}
