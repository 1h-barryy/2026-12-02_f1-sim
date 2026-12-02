import { differenceInCalendarDays, parseISO } from "date-fns";
import { weekDates, weekId } from "./dates";
import { fakeHistory } from "./fakeHistory";
import { newWeek } from "./rollover";
import { sectorIds, type Week, type Feel } from "./types";

const presets = [
  "firstrun",
  "midweek",
  "podium",
  "finish",
  "dnf",
  "season",
] as const;
type Preset = (typeof presets)[number];
export function demoPreset(search: string) {
  const value = new URLSearchParams(search).get("demo");
  return presets.find((preset) => preset === value);
}

export function seedDemo(preset: Preset, now = new Date()) {
  const week = newWeek(weekId(now));
  const dates = weekDates(week.id);
  const open = preset === "midweek" || preset === "season";
  const day = preset === "firstrun" ? 0 : open ? 2 : 6;
  const offset = differenceInCalendarDays(parseISO(dates[day]), now);
  if (preset === "firstrun")
    return { weeks: [] as Week[], introSeen: false, offset };
  const history = fakeHistory(preset === "season" ? 10 : 4, 42, dates[0]);
  history[history.length - 1].carryLine = "Leave room for a walk.";
  week.mode = preset === "finish" ? "push" : "balanced";
  week.focus = [
    { id: "outside", text: "Walk by the river", colorSlot: 0 },
    { id: "friends", text: "Call a friend", colorSlot: 1 },
  ];
  week.pitSectors = [
    { date: dates[1], sector: "evening" },
    { date: dates[4], sector: "afternoon" },
  ];
  week.status = open ? "open" : "finished";
  const count = preset === "dnf" ? 2 : day + 1;
  const colors: Feel[] = ["great", "good", "okay"];
  week.checkIns = dates.slice(0, count).map((date, d) => ({
    date,
    sectors: Object.fromEntries(
      sectorIds.map((sector, i) => [
        sector,
        {
          feel:
            preset === "finish" ? "drained" : colors[(d + i) % colors.length],
          isBreak: preset !== "finish" && i === 2,
          focusId: week.focus[(d + i) % week.focus.length].id,
        },
      ]),
    ),
  }));
  return { weeks: [...history, week], introSeen: true, offset };
}

export function exitDemoUrl(href: string) {
  const url = new URL(href);
  url.searchParams.delete("demo");
  url.hash = "";
  return url;
}
