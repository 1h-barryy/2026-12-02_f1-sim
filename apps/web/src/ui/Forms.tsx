import { Fragment, useState } from "react";
import { format, parseISO } from "date-fns";
import {
  feels,
  sectorIds,
  type Mode,
  type Week,
  type DayCheckIn,
  type SectorId,
  type SectorEntry,
} from "../data/types";
import { weekDates } from "../data/dates";
export const dayName = (date: string) => format(parseISO(date), "EEE");

export function Setup({
  week,
  carry,
  onSave,
}: {
  week: Week;
  carry?: string;
  onSave: (mode: Mode, focus: Week["focus"], pits: Week["pitSectors"]) => void;
}) {
  const [mode, setMode] = useState(week.mode);
  const slots = [0, 1, 2] as const;
  const [items, setItems] = useState(() =>
    slots.map(
      (slot) => week.focus.find((f) => f.colorSlot === slot)?.text ?? "",
    ),
  );
  const [pits, setPits] = useState(week.pitSectors);
  return (
    <section className="panel setup" aria-label="Car setup">
      <h2>Car setup</h2>
      {carry && (
        <blockquote>
          <small>From last week</small>
          {carry}
        </blockquote>
      )}
      <fieldset>
        <legend>This week I care about</legend>
        {slots.map((slot) => (
          <label className="focus-field" key={slot}>
            <i className={"focus-dot slot-" + slot} aria-hidden="true" />
            <input
              aria-label={"Focus item " + (slot + 1)}
              placeholder={"Focus item " + (slot + 1) + " (optional)"}
              maxLength={60}
              value={items[slot]}
              onChange={(e) =>
                setItems(
                  items.map((text, i) => (i === slot ? e.target.value : text)),
                )
              }
            />
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Weekly mode</legend>
        <div className="modes">
          {(["push", "balanced", "easy"] as const).map((v, i) => (
            <button
              key={v}
              aria-pressed={mode === v}
              onClick={() => setMode(v)}
            >
              <strong>{v}</strong>
              <small>
                {["A big, busy week", "A normal week", "A recovery week"][i]}
              </small>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Plan pit stops</legend>
        <p className="hint">Try leaving room for two breaks.</p>
        <div className="pit-grid">
          <span />
          {sectorIds.map((id) => (
            <small key={id}>{id}</small>
          ))}
          {weekDates(week.id).map((date) => (
            <Fragment key={date}>
              <b>{dayName(date)}</b>
              {sectorIds.map((sector) => {
                const selected = pits.some(
                  (p) => p.date === date && p.sector === sector,
                );
                return (
                  <button
                    key={sector}
                    aria-label={dayName(date) + " " + sector}
                    aria-pressed={selected}
                    onClick={() =>
                      setPits(
                        selected
                          ? pits.filter(
                              (p) => p.date !== date || p.sector !== sector,
                            )
                          : [...pits, { date, sector }],
                      )
                    }
                  >
                    {selected ? "✓" : "+"}
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>
      </fieldset>
      <div className="actions">
        <button
          className="primary"
          onClick={() =>
            onSave(
              mode,
              slots.flatMap((colorSlot) => {
                const text = items[colorSlot].trim();
                return text
                  ? [
                      {
                        id:
                          week.focus.find((f) => f.colorSlot === colorSlot)
                            ?.id ?? crypto.randomUUID(),
                        colorSlot,
                        text,
                      },
                    ]
                  : [];
              }),
              pits,
            )
          }
        >
          Save setup
        </button>
        <button onClick={() => onSave(week.mode, week.focus, week.pitSectors)}>
          Skip
        </button>
      </div>
    </section>
  );
}
export function CheckIn({
  date,
  entry,
  focus,
  pitSector,
  onSave,
  onClose,
}: {
  date: string;
  entry?: DayCheckIn;
  focus: Week["focus"];
  pitSector?: SectorId;
  onSave: (day: DayCheckIn) => void;
  onClose: () => void;
}) {
  const [sectors, setSectors] = useState<DayCheckIn["sectors"]>(() => {
    const draft = { ...entry?.sectors };
    if (pitSector) draft[pitSector] = { ...draft[pitSector], isBreak: true };
    return draft;
  });
  const [note, setNote] = useState(entry?.note ?? "");
  function update(id: SectorId, entry?: SectorEntry) {
    setSectors((previous) => {
      const next = { ...previous };
      if (entry) next[id] = entry;
      else delete next[id];
      return next;
    });
  }
  return (
    <section className="panel check-sheet" aria-label="Daily check-in">
      <h2>{dayName(date)} check-in</h2>
      {sectorIds.map((id) => {
        const row = sectors[id];
        return (
          <fieldset className="sector-row" key={id}>
            <legend>{id}</legend>
            <div className="feel-choices">
              {feels.map((feel) => (
                <button
                  key={feel}
                  className={"feel " + feel}
                  aria-pressed={row?.feel === feel}
                  onClick={() =>
                    update(id, { ...row, feel, isBreak: row?.isBreak ?? false })
                  }
                >
                  {feel}
                </button>
              ))}
            </div>
            <div className="choices sector-options">
              {focus.map((item) => (
                <button
                  key={item.id}
                  disabled={!row}
                  aria-pressed={row?.focusId === item.id}
                  onClick={() =>
                    row &&
                    update(id, {
                      ...row,
                      focusId: row?.focusId === item.id ? undefined : item.id,
                    })
                  }
                >
                  <i className={"focus-dot slot-" + item.colorSlot} />
                  {item.text}
                </button>
              ))}
              <button
                aria-pressed={row?.isBreak ?? false}
                onClick={() =>
                  update(
                    id,
                    row?.isBreak
                      ? row.feel
                        ? { ...row, feel: row.feel, isBreak: false }
                        : undefined
                      : { ...row, isBreak: true },
                  )
                }
              >
                Break
              </button>
            </div>
          </fieldset>
        );
      })}
      <label>
        Short note (optional)
        <input
          maxLength={180}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <div className="actions">
        <button
          className="primary"
          disabled={!Object.keys(sectors).length && !note.trim() && !entry}
          onClick={() => onSave({ date, sectors, note: note.trim() })}
        >
          Save check-in
        </button>
        <button onClick={onClose}>Cancel</button>
      </div>
    </section>
  );
}
