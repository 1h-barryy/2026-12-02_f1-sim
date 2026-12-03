import { Fragment } from "react";
import { feels, sectorIds, type Week, type RaceResult } from "../data/types";
import { weekDates } from "../data/dates";
import { dayName } from "./Forms";

const entries = (week: Week) =>
  week.checkIns.flatMap((d) => Object.values(d.sectors));
export default function Stats({
  week,
  history,
  close,
}: {
  week: Week;
  history: { week: Week; result: RaceResult }[];
  close: () => void;
}) {
  const sectors = entries(week);
  const weeks = [
    ...history.map((h) => h.week).filter((w) => w.id !== week.id),
    week,
  ];
  const rhythm = Array.from({ length: 7 }, () =>
    sectorIds.map(() => ({ count: 0, total: 0, breaks: 0 })),
  );
  for (const w of weeks) {
    const dates = weekDates(w.id);
    for (const day of w.checkIns) {
      const row = rhythm[dates.indexOf(day.date)];
      sectorIds.forEach((sector, i) => {
        const entry = day.sectors[sector];
        if (entry?.isBreak) row[i].breaks++;
        else if (entry) {
          row[i].count++;
          row[i].total += feels.indexOf(entry.feel);
        }
      });
    }
  }
  const carry = weeks.filter((w) => w.carryLine?.trim());
  const best = history
    .filter((h) => h.result.outcome !== "dnf")
    .reduce<(typeof history)[number] | undefined>((best, h) => {
      const time = (r: RaceResult) => r.lapTimes.reduce((sum, t) => sum + t, 0);
      return !best || time(h.result) < time(best.result) ? h : best;
    }, undefined);
  const taken = week.pitSectors.filter(
    (p) =>
      week.checkIns.find((d) => d.date === p.date)?.sectors[p.sector]?.isBreak,
  ).length;
  return (
    <section className="panel stats">
      <div className="row">
        <h2>Your week</h2>
        <button onClick={close}>Close</button>
      </div>
      <h3>This week's focus</h3>
      {week.focus.length ? (
        <ul>
          {week.focus.map((f) => (
            <li key={f.id}>
              <i className={"focus-dot slot-" + f.colorSlot} />
              {f.text}
              <b>
                {sectors.filter((s) => s.focusId === f.id).length}{" "}
                {sectors.filter((s) => s.focusId === f.id).length === 1
                  ? "sector"
                  : "sectors"}
              </b>
            </li>
          ))}
        </ul>
      ) : (
        <p>No focus items for this week.</p>
      )}
      <h3>Your rhythm</h3>
      <p>Average feel across logged weeks</p>
      <div className="rhythm-grid">
        <span />
        {sectorIds.map((id) => (
          <small key={id}>{id}</small>
        ))}
        {weekDates(week.id).map((date, d) => (
          <Fragment key={date}>
            <b>{dayName(date)}</b>
            {rhythm[d].map(({ total, count, breaks }, i) => {
              const feel = count ? feels[Math.round(total / count)] : undefined;
              const label = [feel, breaks ? "pit stop" : undefined]
                .filter(Boolean)
                .join(" / ");
              return (
                <span
                  className={"rhythm-cell " + (feel ?? (breaks ? "pit" : ""))}
                  key={i}
                  aria-label={
                    dayName(date) +
                    " " +
                    sectorIds[i] +
                    ": " +
                    (label || "unlogged")
                  }
                >
                  {label || "—"}
                </span>
              );
            })}
          </Fragment>
        ))}
      </div>
      <h3>Pit stops</h3>
      <p>
        {taken} of {week.pitSectors.length} planned stops taken ·{" "}
        {sectors.filter((s) => s.isBreak).length} total breaks
      </p>
      <h3>One thing to carry</h3>
      {carry.length ? (
        <ul>
          {carry.map((w) => (
            <li key={w.id}>
              <small>{w.id}</small> {w.carryLine}
            </li>
          ))}
        </ul>
      ) : (
        <p>Your carry lines will appear here.</p>
      )}
      <h3>Best week</h3>
      {best ? (
        <>
          <p>
            {best.week.id} · {best.week.mode} · P{best.result.finalPosition}
          </p>
          <p>
            {best.week.focus.map((f) => f.text).join(", ") || "No focus items"}{" "}
            · {entries(best.week).filter((e) => e.isBreak).length} pit stops
            taken
          </p>
        </>
      ) : (
        <p>Finish a race to see your best week.</p>
      )}
      <h3>Season finishes</h3>
      {history.length ? (
        <ul>
          {history.map((h) => (
            <li key={h.week.id}>
              {h.week.id}
              <b>
                {h.result.outcome === "dnf"
                  ? "Unfinished"
                  : "P" + h.result.finalPosition}
              </b>
            </li>
          ))}
        </ul>
      ) : (
        <p>Your first finish will appear here.</p>
      )}
    </section>
  );
}
