import { useState, useEffect } from "react";
import { parseISO, subWeeks } from "date-fns";
import { today, weekId, weekDates } from "../data/dates";
import { useStore, newWeek } from "../data/store";
import { race } from "../engine/race";
import { ghosts } from "../engine/ghosts";
import { Setup, CheckIn, dayName } from "./Forms";
import { Result } from "./Result";
import { Stats } from "./Stats";
import { World } from "../world";
import { usePlayback } from "../world/usePlayback";
import { Debug } from "./Debug";
import "./style.css";
export function Dashboard() {
  const s = useStore(),
    date = today(s.offset),
    id = weekId(parseISO(date)),
    saved = s.weeks.find((w) => w.id === id),
    week = saved ?? newWeek(id);
  const [panel, open] = useState("home"),
    [edit, setEdit] = useState(date),
    [watch, showRace] = useState(false);
  const playback = usePlayback();
  const dates = weekDates(id),
    history = s.weeks.filter((w) => w.status === "finished" && w.id < id),
    grid = ghosts(history),
    result = race(week, grid);
  const prior = s.weeks.find(
    (w) => w.id === weekId(subWeeks(parseISO(date), 1)),
  );
  const unfinished = s.weeks.find((w) => w.status === "open" && w.id < id);
  useEffect(() => {
    if (unfinished)
      useStore.setState((state) => ({
        weeks: state.weeks.map((w) =>
          w.id === unfinished.id ? { ...w, status: "finished" } : w,
        ),
      }));
  }, [unfinished]);
  const [dismissed, dismiss] = useState(""),
    finished =
      week.status === "finished"
        ? week
        : !saved && prior?.status === "finished" && prior.id !== dismissed
          ? prior
          : undefined;
  const viewing = finished && finished.id !== dismissed,
    showSetup = panel === "setup" || (!saved && panel === "home" && !viewing);
  const finishedGrid = finished
      ? ghosts(s.weeks.filter((w) => w.id < finished.id))
      : grid,
    finishedRace = finished ? race(finished, finishedGrid) : result;
  function check(d: string) {
    setEdit(d);
    open("check");
  }
  const all = s.weeks
    .filter((w) => w.status === "finished")
    .map((w) => ({
      week: w,
      result: race(w, ghosts(s.weeks.filter((h) => h.id < w.id))),
    }));
  return (
    <>
      <World
        playback={playback}
        view={watch ? "track" : "garage"}
        result={watch ? finishedRace : result}
        ghostTimes={watch ? finishedGrid : grid}
      />
      <main className="dashboard">
        <header>
          <div>
            <h1>Weekly Grand Prix</h1>
            <p>
              {id} · {dayName(date)} · {week.mode}
            </p>
          </div>
          <label className="wear">
            Tire wear{" "}
            <progress max="1" value={result.wearByDay[dates.indexOf(date)]} />
          </label>
          <button onClick={() => open("stats")}>Stats</button>
        </header>
        <nav aria-label="Race week">
          {dates.map((d) => {
            const checked = week.checkIns.some((c) => c.date === d),
              status = checked
                ? "Logged"
                : d === date
                  ? "Today"
                  : d < date
                    ? "Missed"
                    : "Upcoming";
            return (
              <button
                key={d}
                disabled={d > date || week.status === "finished"}
                aria-current={d === date ? "date" : undefined}
                onClick={() => check(d)}
              >
                <b>{dayName(d)}</b>
                <small>
                  {status}
                  {week.pitDays.includes(d) ? " · Pit" : ""}
                </small>
              </button>
            );
          })}
        </nav>
        <div className="toolbar">
          <button
            disabled={week.status === "finished"}
            onClick={() => open("setup")}
          >
            Car setup
          </button>
          <button
            disabled={week.status === "finished"}
            onClick={() => check(date)}
          >
            Daily check-in
          </button>
        </div>
        {panel === "stats" ? (
          <Stats
            week={week}
            result={result}
            history={all}
            close={() => open("home")}
          />
        ) : viewing && finished ? (
          <Result
            key={finished.id}
            week={finished}
            result={finishedRace}
            save={(line) => s.setCarryLine(line, finished.id)}
            watch={() => {
              playback.seek(0);
              playback.play(true);
              showRace(true);
            }}
            next={() => {
              playback.play(false);
              showRace(false);
              dismiss(finished.id);
              open("home");
            }}
          />
        ) : showSetup ? (
          <Setup
            key={id}
            week={week}
            carry={prior?.carryLine}
            onSave={(m, d) => {
              s.setSetup(m, d);
              open("home");
            }}
          />
        ) : panel === "check" ? (
          <CheckIn
            key={edit}
            date={edit}
            entry={week.checkIns.find((c) => c.date === edit)}
            onSave={(c) => {
              s.checkIn(c);
              open("home");
            }}
            onClose={() => open("home")}
          />
        ) : null}
        <Debug />
      </main>
    </>
  );
}
