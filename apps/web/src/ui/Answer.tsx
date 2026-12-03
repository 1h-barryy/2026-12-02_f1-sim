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
  answer: Answer | string;
  dismiss: () => void;
}) {
  return (
    <div role="status" className="panel answer">
      <button
        aria-label={
          typeof answer === "string"
            ? "Dismiss setup summary"
            : "Dismiss check-in summary"
        }
        aria-describedby="week-answer"
        onClick={dismiss}
      >
        <span className="answer-content" id="week-answer">
          {typeof answer === "string" ? (
            answer
          ) : (
            <>
              <strong>
                Position · P{answer.position[0]} → P{answer.position[1]}
              </strong>
              <span>
                Tire wear · {Math.round(answer.wear[0] * 100)}% →{" "}
                {Math.round(answer.wear[1] * 100)}%
              </span>
              <span className="answer-sectors">
                {sectorIds.map((id) => {
                  const entry = answer.day.sectors[id];
                  const label = entry?.isBreak
                    ? "pit stop"
                    : (entry?.feel ?? "unlogged");
                  return (
                    <span
                      key={id}
                      className={
                        "sector-tag " +
                        (entry?.isBreak ? "pit" : (entry?.feel ?? ""))
                      }
                    >
                      <i />
                      {id} · {label}
                    </span>
                  );
                })}
              </span>
              {answer.line && <span>{answer.line}</span>}
            </>
          )}
        </span>
      </button>
    </div>
  );
}
