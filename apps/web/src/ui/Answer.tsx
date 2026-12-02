import { useEffect } from "react";
import { sectorIds, type DayCheckIn } from "../data/types";

export interface Answer {
  day: DayCheckIn;
  position: [number, number];
  wear: [number, number];
  line?: string;
}

export function AnswerCard({
  answer,
  dismiss,
}: {
  answer: Answer;
  dismiss: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(dismiss, 6500);
    return () => window.clearTimeout(timer);
  }, [answer, dismiss]);
  return (
    <div role="status" className="panel answer">
      <button aria-label="Dismiss check-in summary" onClick={dismiss}>
        <strong>
          Position · P{answer.position[0]} → P{answer.position[1]}
        </strong>
        <span>
          Tire wear · {Math.round(answer.wear[0] * 100)}% →{" "}
          {Math.round(answer.wear[1] * 100)}%
        </span>
        <span className="answer-sectors">
          {sectorIds.map((id) => (
            <span
              key={id}
              className={"sector-tag " + (answer.day.sectors[id]?.feel ?? "")}
            >
              <i />
              {id} · {answer.day.sectors[id]?.feel ?? "unlogged"}
            </span>
          ))}
        </span>
        {answer.line && <span>{answer.line}</span>}
      </button>
    </div>
  );
}
