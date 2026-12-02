import { useState } from "react";
import type { RaceResult, Week } from "../data/types";
export function Result({
  week,
  result,
  watch,
  save,
  next,
}: {
  week: Week;
  result: RaceResult;
  watch: () => void;
  save: (line: string) => void;
  next: () => void;
}) {
  const [line, setLine] = useState(week.carryLine ?? ""),
    [answered, setAnswered] = useState(false);
  return (
    <section className="panel">
      <small>{week.id}</small>
      <h2>
        {result.outcome === "dnf"
          ? "Not enough laps this week. Next race starts Monday."
          : "P" +
            result.finalPosition +
            (result.outcome === "podium"
              ? ". Podium week."
              : ". Race complete.")}
      </h2>
      {result.outcome === "dnf" && (
        <p>Final running position · P{result.finalPosition}</p>
      )}
      {result.outcome !== "podium" && !answered && (
        <div>
          <label>
            One thing to take into the next race?
            <input
              maxLength={140}
              value={line}
              onChange={(e) => setLine(e.target.value)}
            />
          </label>
          <button
            onClick={() => {
              save(line);
              setAnswered(true);
            }}
          >
            Save line
          </button>
          <button onClick={() => setAnswered(true)}>Skip line</button>
        </div>
      )}
      <div className="actions">
        <button className="primary" onClick={watch}>
          Watch the race
        </button>
        <button onClick={next}>Continue</button>
      </div>
    </section>
  );
}
