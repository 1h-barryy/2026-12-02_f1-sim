import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import type { Week, RaceResult } from "../data/types";
import { weekDates } from "../data/dates";
import { dayName } from "./Forms";
export default function Stats({
  week,
  result,
  history,
  close,
}: {
  week: Week;
  result: RaceResult;
  history: { week: Week; result: RaceResult }[];
  close: () => void;
}) {
  const energy = weekDates(week.id).flatMap((date, i) => {
    const d = week.checkIns.find((c) => c.date === date);
    return d
      ? [
          {
            day: dayName(date),
            energy: d.sectors.evening
              ? 5 -
                ["great", "good", "okay", "drained"].indexOf(
                  d.sectors.evening.feel,
                )
              : undefined,
            wear: Math.round(result.wearByDay[i] * 100),
          },
        ]
      : [];
  });
  const standings = history.map(({ week: w, result: r }) => ({
      week: w.id.slice(5),
      position: r.finalPosition,
    })),
    rest = history
      .filter(({ week: w }) => w.pitSectors.length)
      .map(({ week: w }) => ({
        week: w.id.slice(5),
        rest: Math.round(
          (100 *
            w.pitSectors.filter((d) =>
              w.checkIns.some(
                (c) => c.date === d.date && c.sectors[d.sector]?.isBreak,
              ),
            ).length) /
            w.pitSectors.length,
        ),
      }));
  return (
    <section className="panel stats">
      <div className="row">
        <h2>Race stats</h2>
        <button onClick={close}>Close stats</button>
      </div>
      <h3>Weekly finishing position</h3>
      {standings.length ? (
        <ResponsiveContainer width="100%" height={130}>
          <LineChart data={standings}>
            <XAxis dataKey="week" />
            <YAxis reversed domain={[1, 5]} allowDecimals={false} />
            <CartesianGrid strokeDasharray="3 3" />
            <Tooltip />
            <Line dataKey="position" stroke="#b73e24" />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <p>Finish a week to see its position.</p>
      )}
      <h3>Energy and tire wear</h3>
      {energy.length ? (
        <>
          <small>Energy (1-5) · Tire wear (%)</small>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={energy}>
              <XAxis dataKey="day" />
              <YAxis yAxisId="energy" domain={[0, 5]} />
              <YAxis yAxisId="wear" orientation="right" domain={[0, 100]} />
              <Tooltip />
              <Line dataKey="energy" yAxisId="energy" stroke="#3f7560" />
              <Line dataKey="wear" yAxisId="wear" stroke="#b73e24" />
            </LineChart>
          </ResponsiveContainer>
        </>
      ) : (
        <p>Check in to see energy and wear.</p>
      )}
      <h3>Planned pit days taken</h3>
      {rest.length ? (
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={rest}>
            <XAxis dataKey="week" />
            <YAxis domain={[0, 100]} unit="%" />
            <Tooltip />
            <Bar dataKey="rest" fill="#547361" />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <p>Finish a week with a planned pit day to see your rest share.</p>
      )}
    </section>
  );
}
