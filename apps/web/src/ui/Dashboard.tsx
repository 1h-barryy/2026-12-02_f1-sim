import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  lazy,
  Suspense,
} from "react";
import { parseISO, subWeeks, differenceInCalendarWeeks } from "date-fns";
import { today, weekId, weekDates } from "../data/dates";
import { useStore, newWeek } from "../data/store";
import { race, totals } from "../engine/race";
import { season } from "../engine/ghosts";
import { Setup, CheckIn, dayName } from "./Forms";
import { AnswerCard, type Answer } from "./Answer";
import { sectorForHour } from "../world/sectors";
import type { DayCheckIn, SectorId } from "../data/types";
import { engineerLine } from "../engine/engineer";
import { demoPreset, exitDemoUrl } from "../data/demo";
import { Result } from "./Result";

import { acceptsShortcut } from "../world/keyboard";
import { World } from "../world";
import { usePlayback } from "../world/usePlayback";
import { startingOrder, raceField } from "../world/grid";
import { RaceField } from "./RaceField";
import { ReplayControls } from "./ReplayControls";
import { Debug } from "./Debug";
import "./style.css";
const Stats = lazy(() => import("./Stats"));

export function Dashboard() {
  const [lightsReady, setLightsReady] = useState(false);
  const [lap, setLap] = useState<DayCheckIn>();
  const [pitSector, setPitSector] = useState<SectorId>();
  const [answer, setAnswer] = useState<Answer | string>();
  const dismissAnswer = useCallback(() => setAnswer(undefined), []);
  useEffect(() => {
    if (!answer) return;
    const timer = window.setTimeout(dismissAnswer, 6500);
    return () => window.clearTimeout(timer);
  }, [answer, dismissAnswer]);
  const s = useStore();
  const { weeks, rollover, nextDay, finishWeek } = s;
  const intro = !s.weeks.length && !s.introSeen;
  const demo = demoPreset(location.search);
  const params = new URLSearchParams(location.search);
  const debug = params.get("debug") === "1";
  const record = params.get("record") === "1";
  const [, refreshDate] = useState(0);
  useEffect(() => {
    const refresh = () => refreshDate((n) => n + 1);
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const date = today(s.offset),
    id = weekId(parseISO(date)),
    saved = s.weeks.find((w) => w.id === id);
  const week = useMemo(() => saved ?? newWeek(id), [id, saved]);
  const dates = weekDates(id),
    day = dates.indexOf(date) + 1;
  const [panel, open] = useState(location.hash === "#setup" ? "setup" : "home"),
    [edit, setEdit] = useState(date),
    [watch, showRace] = useState(false),
    [resultId, showResult] = useState(
      location.hash.startsWith("#result/") ? location.hash.slice(8) : "",
    );
  const priorId = weekId(subWeeks(parseISO(date), 1)),
    prior = s.weeks.find((w) => w.id === priorId);
  const { history: all, grid: nextGrid } = useMemo(
    () => season(s.weeks.filter((w) => w.id <= id)),
    [s.weeks, id],
  );
  const currentRace = all.find((entry) => entry.week.id === id);
  const grid = currentRace?.grid ?? nextGrid;
  const result = useMemo(
    () => currentRace?.result ?? race(week, grid),
    [currentRace, week, grid],
  );
  const finished =
    currentRace ?? all.find((entry) => entry.week.id === resultId);
  const endDay = finished ? 7 : day;
  const playback = usePlayback(day, endDay),
    { seek, play } = playback;
  useEffect(() => {
    if (!watch) {
      seek(day);
      play(false);
    }
  }, [day, id, watch, seek, play]);
  useEffect(() => {
    if (intro || saved) return;
    const hadHistory = weeks.some((w) => w.id < id);
    rollover(id);
    showRace(false);
    showResult(hadHistory ? priorId : "");
    window.history.replaceState(
      null,
      "",
      hadHistory ? "#result/" + priorId : "#setup",
    );
    open("setup");
  }, [intro, saved, id, priorId, weeks, rollover]);
  const { setSpeed, start } = playback;
  const startReplay = useCallback(() => {
    open("home");
    dismissAnswer();
    start(lightsReady);
    showRace(true);
  }, [start, dismissAnswer, lightsReady]);
  useEffect(() => {
    if (!debug && !demo) return;
    function shortcut(e: KeyboardEvent) {
      if (!acceptsShortcut(e)) return;
      const key = e.key.toLowerCase();
      if (key === "n") {
        showRace(false);
        nextDay();
      } else if (key === "f") {
        showRace(false);
        finishWeek();
      } else if (key === "r" && !intro) startReplay();
      else if (["1", "2", "4", "8"].includes(key)) setSpeed(Number(key));
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [debug, demo, intro, nextDay, finishWeek, startReplay, setSpeed]);
  useEffect(() => {
    if (watch && !finished && playback.day === endDay) showRace(false);
  }, [watch, finished, playback.day, endDay]);
  function next() {
    if (watch && !finished) {
      showRace(false);
      open("home");
      return;
    }
    if (finished?.week.id === id) {
      s.nextWeek();
      s.rollover(weekId(parseISO(today(useStore.getState().offset))));
    }
    window.history.replaceState(null, "", "#setup");
    showResult("");
    showRace(false);
    play(false);
    open("setup");
  }
  function check(d: string) {
    setEdit(d);
    open("check");
  }
  const tapCar = useCallback(() => {
    setEdit(date);
    open("check");
  }, [date]);
  const pitDrag = useCallback(() => {
    setPitSector(sectorForHour(new Date().getHours()));
    setEdit(date);
    open("pit");
  }, [date]);
  const inGarage = panel === "setup" && !finished && !watch;
  const ended = watch && playback.day === endDay;
  const outcome = ended ? finished?.result.outcome : undefined;
  const replayResult = finished?.result ?? result;
  const replayTimes = finished?.grid ?? grid;
  const order = useMemo(
    () => startingOrder(replayTimes, endDay),
    [replayTimes, endDay],
  );
  const field = watch
    ? raceField(replayResult, replayTimes, order, playback.day)
    : undefined;
  const monday = dates[0];
  const marks = useMemo(
    () =>
      all.map(({ week: w, result: r }) => ({
        ageInWeeks: differenceInCalendarWeeks(
          parseISO(monday),
          parseISO(weekDates(w.id)[0]),
          { weekStartsOn: 1 },
        ),
        quality:
          r.outcome === "dnf"
            ? 0
            : 1 -
              (r.finalPosition - 1) /
                Math.max(1, Object.keys(r.positionsByDay).length - 1),
      })),
    [all, monday],
  );
  return (
    <>
      <World
        field={field}
        onLightsReady={setLightsReady}
        cameraKeys={record || debug}
        showMeter={debug && !record}
        inGarage={inGarage}
        checkInLap={lap}
        playback={playback}
        view={
          outcome === "podium"
            ? "podium"
            : outcome || inGarage
              ? "garage"
              : watch && playback.starting
                ? "grid"
                : "track"
        }
        result={watch && finished ? finished.result : result}
        ghostTimes={watch && finished ? finished.grid : grid}
        outcome={outcome}
        tireMarks={marks}
        onCarClick={intro || watch || finished ? undefined : tapCar}
        onPitDrag={intro || watch || finished ? undefined : pitDrag}
        inPit={!finished && panel === "pit"}
      />
      <main className={"dashboard" + (watch && !ended ? " racing" : "")}>
        {demo && !record && (
          <div className="demo-badge">
            <strong>Demo</strong>
            <button
              onClick={() => {
                useStore.persist?.clearStorage();
                location.replace(exitDemoUrl(location.href));
              }}
            >
              Exit demo
            </button>
          </div>
        )}
        {intro ? (
          <section className="panel intro-card">
            <h1>Your week is a race.</h1>
            <p>
              Each day is a lap. Pick a color for morning, afternoon and
              evening.
            </p>
            <p>Plan a few breaks on Sunday. Each break is a pit stop.</p>
            <p>
              The see-through cars are your past weeks. Beat them to reach the
              podium.
            </p>
            <button
              className="primary"
              onClick={() => {
                s.dismissIntro();
                open("setup");
              }}
            >
              Set up my car
            </button>
          </section>
        ) : (
          <>
            <header>
              <div>
                <h1>Weekly Grand Prix</h1>
                <p>
                  {id} · {dayName(date)} · {week.mode}
                </p>
              </div>
              <label className="wear">
                Tire wear{" "}
                <progress
                  max="1"
                  value={result.wearByDay[dates.indexOf(date)]}
                />
              </label>
              <button disabled={watch && !ended} onClick={() => open("stats")}>
                Your week
              </button>
            </header>
            <nav aria-label="Race week">
              {dates.map((d) => {
                const checked = week.checkIns.some(
                    (c) => c.date === d && Object.keys(c.sectors).length > 0,
                  ),
                  status = checked
                    ? "Logged"
                    : d === date
                      ? "Today"
                      : d < date
                        ? "No lap"
                        : "Upcoming";
                return (
                  <button
                    key={d}
                    disabled={d > date || !!finished}
                    aria-current={d === date ? "date" : undefined}
                    onClick={() => check(d)}
                  >
                    <b>{dayName(d)}</b>
                    <small>
                      {status}
                      {week.pitSectors.some((p) => p.date === d)
                        ? " · Pit"
                        : ""}
                    </small>
                  </button>
                );
              })}
            </nav>
            <div className="toolbar">
              <button
                disabled={!!finished}
                onClick={() => {
                  dismissAnswer();
                  open("setup");
                }}
              >
                Car setup
              </button>
              <button disabled={!!finished} onClick={() => check(date)}>
                Daily check-in
              </button>
              {panel === "home" && !watch && (
                <>
                  <button className="primary" onClick={startReplay}>
                    Race
                  </button>
                  {!grid.lastWeek && (
                    <small className="rookie-note">
                      Your ghost cars appear after your first finished week.
                    </small>
                  )}
                </>
              )}
            </div>
            {panel === "stats" ? (
              <Suspense
                fallback={
                  <p className="panel" role="status">
                    Loading your week...
                  </p>
                }
              >
                <Stats week={week} history={all} close={() => open("home")} />
              </Suspense>
            ) : field && !ended ? (
              <section className="panel race-panel" aria-label="Race standings">
                <div className="row">
                  <strong>
                    {playback.starting
                      ? "Starting grid"
                      : `Race replay · Lap ${Math.min(endDay, Math.floor(playback.day) + 1)} of ${endDay}`}
                  </strong>
                  {playback.starting ? (
                    <button
                      onClick={() => {
                        seek(0);
                        play(true);
                      }}
                    >
                      Skip start
                    </button>
                  ) : (
                    <button onClick={next}>Continue</button>
                  )}
                </div>
                <RaceField
                  field={field}
                  times={replayTimes}
                  history={all}
                  weekId={replayResult.weekId}
                />
              </section>
            ) : finished ? (
              <Result
                key={finished.week.id}
                week={finished.week}
                result={finished.result}
                save={(line) => s.setCarryLine(line, finished.week.id)}
                watch={startReplay}
                next={next}
              />
            ) : panel === "setup" ? (
              <Setup
                key={id}
                week={week}
                carry={prior?.carryLine}
                onSave={(mode, focus, pits) => {
                  s.setSetup(mode, focus, pits);
                  setLap(undefined);
                  seek(0);
                  play(false);
                  const count = (n: number, noun: string) =>
                    n + " " + noun + (n === 1 ? "" : "s");
                  setAnswer(
                    mode[0].toUpperCase() +
                      mode.slice(1) +
                      " week · " +
                      count(focus.length, "focus item") +
                      " · " +
                      count(pits.length, "pit stop") +
                      " planned",
                  );
                  window.history.replaceState(
                    null,
                    "",
                    location.pathname + location.search,
                  );
                  open("home");
                }}
              />
            ) : panel === "check" || panel === "pit" ? (
              <CheckIn
                key={panel + edit}
                pitSector={panel === "pit" ? pitSector : undefined}
                focus={week.focus}
                date={edit}
                entry={week.checkIns.find((c) => c.date === edit)}
                onSave={(c) => {
                  s.saveCheckIn(c);
                  const updated = useStore
                    .getState()
                    .weeks.find((w) => w.id === week.id)!;
                  const after = race(updated, grid);
                  const i = dates.indexOf(c.date);
                  setLap(c);
                  setAnswer({
                    day: c,
                    position: [
                      result.positionsByDay.you[i],
                      after.positionsByDay.you[i],
                    ],
                    wear: [result.wearByDay[i], after.wearByDay[i]],
                    line: engineerLine(
                      updated,
                      c.date,
                      totals(after.lapTimes)[i],
                      grid.bestWeek?.[i],
                    ),
                  });
                  seek(day);
                  window.history.replaceState(
                    null,
                    "",
                    location.pathname + location.search,
                  );
                  open("home");
                }}
                onClose={() => open("home")}
              />
            ) : null}
          </>
        )}
        {answer && panel === "home" && !finished && !watch && (
          <AnswerCard answer={answer} dismiss={dismissAnswer} />
        )}
        {debug && !record && <Debug />}
        {(((debug || demo) && !record) || (watch && !ended)) && (
          <ReplayControls playback={playback} />
        )}
      </main>
    </>
  );
}
