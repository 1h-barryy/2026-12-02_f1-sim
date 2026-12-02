import { useState } from "react";
import { format, parseISO } from "date-fns";
import type { Mode, Week, DayCheckIn } from "../data/types";
import { weekDates } from "../data/dates";
export const dayName = (date: string) => format(parseISO(date), "EEE");
export function Setup({
  week,
  carry,
  onSave,
}: {
  week: Week;
  carry?: string;
  onSave: (mode: Mode, days: string[]) => void;
}) {
  const [mode, setMode] = useState(week.mode),
    [days, setDays] = useState([
      ...new Set(week.pitSectors.map((p) => p.date)),
    ]);
  return (
    <section className="panel" aria-label="Car setup">
      <h2>Car setup</h2>
      {carry && (
        <blockquote>
          <small>From last week</small>
          {carry}
        </blockquote>
      )}
      <fieldset>
        <legend>Weekly mode</legend>
        {(["push", "balanced", "easy"] as const).map((m, i) => (
          <button key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>
            <strong>{m}</strong> ·{" "}
            {["A faster pace", "An even pace", "More room for rest"][i]}
          </button>
        ))}
      </fieldset>
      <fieldset>
        <legend>Pit days · choose up to two</legend>
        <div className="choices">
          {weekDates(week.id).map((d) => (
            <button
              key={d}
              disabled={!days.includes(d) && days.length === 2}
              aria-pressed={days.includes(d)}
              onClick={() =>
                setDays(
                  days.includes(d) ? days.filter((v) => v !== d) : [...days, d],
                )
              }
            >
              {dayName(d)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="actions">
        <button className="primary" onClick={() => onSave(mode, days)}>
          Save setup
        </button>
        <button onClick={() => onSave("balanced", [])}>Skip</button>
      </div>
    </section>
  );
}
export function CheckIn({
  date,
  entry,
  pitStop = false,
  onSave,
  onClose,
}: {
  date: string;
  entry?: DayCheckIn;
  pitStop?: boolean;
  onSave: (c: DayCheckIn) => void;
  onClose: () => void;
}) {
  const [energy, setEnergy] = useState<number | undefined>(
      (entry?.sectors.evening
        ? 5 -
          ["great", "good", "okay", "drained"].indexOf(
            entry.sectors.evening.feel,
          )
        : undefined) ?? (pitStop ? undefined : 3),
    ),
    [onPlan, plan] = useState<string | undefined>(
      pitStop ? undefined : "partly",
    ),
    [rested, rest] = useState(
      pitStop || (entry?.sectors.evening?.isBreak ?? false),
    ),
    [note, setNote] = useState(entry?.note ?? "");
  return (
    <section className="panel" aria-label="Daily check-in">
      <h2>{dayName(date)} check-in</h2>
      <fieldset>
        <legend>Energy</legend>
        {([1, 2, 3, 4, 5] as const).map((v) => (
          <button
            key={v}
            aria-pressed={energy === v}
            onClick={() => setEnergy(v)}
          >
            {v}
          </button>
        ))}
      </fieldset>
      <fieldset>
        <legend>Did today go to plan?</legend>
        {(["no", "partly", "yes"] as const).map((v) => (
          <button key={v} aria-pressed={v === onPlan} onClick={() => plan(v)}>
            {v}
          </button>
        ))}
      </fieldset>
      <label>
        <input
          type="checkbox"
          checked={rested}
          onChange={(e) => rest(e.target.checked)}
        />{" "}
        Rested today?
      </label>
      <label>
        Short note (optional)
        <input
          value={note}
          maxLength={180}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <div className="actions">
        <button
          className="primary"
          disabled={!energy || !onPlan}
          onClick={() => {
            if (energy && onPlan)
              onSave({
                date,
                sectors: {
                  ...entry?.sectors,
                  evening: {
                    feel:
                      energy >= 5
                        ? "great"
                        : energy === 4
                          ? "good"
                          : energy === 3
                            ? "okay"
                            : "drained",
                    isBreak: rested,
                  },
                },
                note,
              });
          }}
        >
          Save check-in
        </button>
        <button onClick={onClose}>Cancel</button>
      </div>
    </section>
  );
}
