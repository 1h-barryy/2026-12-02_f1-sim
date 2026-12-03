import { useMemo } from "react";
import { totals, type GhostTimes } from "../engine/race";
import type { season } from "../engine/ghosts";
import { cars, type raceField } from "../world/grid";
import type { CarId } from "../data/types";

export function RaceField({
  field,
  history,
  weekId,
  times,
}: {
  field: ReturnType<typeof raceField>;
  history: ReturnType<typeof season>["history"];
  weekId: string;
  times: GhostTimes;
}) {
  const descriptions = useMemo(() => {
    const previous = history.filter((entry) => entry.week.id < weekId);
    // The engine keeps the earliest eligible week on a best-time tie.
    const best = previous.find(
      ({ result }) =>
        result.outcome !== "dnf" &&
        totals(result.lapTimes)[6] === times.bestWeek?.[6],
    );
    return {
      you: "This week up to today, from your check-ins",
      lastWeek: `Your last finished week (${previous.at(-1)?.week.id})`,
      bestWeek: `Your best finished week (${best?.week.id}, P${best?.result.finalPosition})`,
      average: "The average of your last 4 finished weeks",
      rookie: "A steady pace car. Leaves after your 2nd finished week.",
    } satisfies Record<CarId, string>;
  }, [history, weekId, times]);
  return (
    <ol className="race-field" aria-label="Who you race">
      {field.map(({ id }, i) => (
        <li key={id}>
          <span className="field-position">P{i + 1}</span>
          <i aria-hidden="true" style={{ backgroundColor: cars[id].color }} />
          <span>{cars[id].name}</span>
          <small>{descriptions[id]}</small>
        </li>
      ))}
    </ol>
  );
}
