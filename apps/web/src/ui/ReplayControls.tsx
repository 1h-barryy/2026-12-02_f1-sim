import type { usePlayback } from "../world/usePlayback";
export function ReplayControls({
  playback,
}: {
  playback: ReturnType<typeof usePlayback>;
}) {
  const { endDay, day, seek, playing, play, speed, setSpeed } = playback;
  return (
    <section className="panel replay-controls" aria-label="Replay controls">
      <button
        className="primary replay-toggle"
        onClick={() => {
          if (day === endDay) seek(0);
          play(!playing);
        }}
      >
        <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span>{" "}
        {playing ? "Pause" : "Play"}
      </button>
      <label>
        Replay day{" "}
        <output>
          {day.toFixed(1)} / {endDay}
        </output>
        <input
          aria-label="Replay day"
          type="range"
          min="0"
          max={endDay}
          step=".01"
          value={day}
          onChange={(e) => seek(e.target.valueAsNumber)}
        />
      </label>
      <div role="group" aria-label="Playback speed">
        {[1, 2, 4, 8].map((v) => (
          <button
            key={v}
            aria-pressed={speed === v}
            onClick={() => setSpeed(v)}
          >
            {v}x
          </button>
        ))}
      </div>
    </section>
  );
}
