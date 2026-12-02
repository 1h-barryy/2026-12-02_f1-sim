import { create } from "zustand";
import { persist } from "zustand/middleware";
import { differenceInCalendarDays, nextMonday, parseISO } from "date-fns";
import type { Week, Mode, DayCheckIn, SectorEntry, SectorId } from "./types";
import { today, weekId } from "./dates";
import { fakeHistory } from "./fakeHistory";
import { advanceWeeks, newWeek } from "./rollover";
export { newWeek } from "./rollover";
import { demoPreset, seedDemo } from "./demo";
const demo = demoPreset(location.search);
const storageKey = demo ? "f1-world-v2-demo-" + demo : "f1-world-v2";
const params = new URLSearchParams(location.search);
const initialOffset =
  params.get("debug") === "1" ? Number(params.get("offset") || 0) : 0;
function debugOffset(offset: number) {
  const url = new URL(location.href);
  if (!demo && url.searchParams.get("debug") === "1") {
    if (offset) url.searchParams.set("offset", String(offset));
    else url.searchParams.delete("offset");
    window.history.replaceState(null, "", url);
  }
  return offset;
}
interface State {
  introSeen: boolean;
  dismissIntro: () => void;
  weeks: Week[];
  offset: number;
  setSetup: (
    mode: Mode,
    focus: Week["focus"],
    pitSectors: Week["pitSectors"],
  ) => void;
  logSector: (date: string, sector: SectorId, entry: SectorEntry) => void;
  setNote: (date: string, text: string) => void;
  setCarryLine: (text: string, id?: string) => void;
  finishWeek: () => void;
  rollover: (id: string) => void;
  nextWeek: () => void;
  nextDay: () => void;
  fill: () => void;
  reset: () => void;
}
export const useStore = create<State>()(
  persist(
    (set, get) => {
      const current = () => weekId(parseISO(today(get().offset)));
      function update(edit: (week: Week) => Week, id = current()) {
        set((s) => ({
          weeks: [
            ...s.weeks.filter((w) => w.id !== id),
            edit(s.weeks.find((w) => w.id === id) ?? newWeek(id)),
          ].sort((a, b) => a.id.localeCompare(b.id)),
        }));
      }
      function updateDay(date: string, edit: (day: DayCheckIn) => DayCheckIn) {
        update(
          (w) => {
            const day = w.checkIns.find((c) => c.date === date) ?? {
              date,
              sectors: {},
            };
            return {
              ...w,
              checkIns: [
                ...w.checkIns.filter((c) => c.date !== date),
                edit(day),
              ].sort((a, b) => a.date.localeCompare(b.date)),
            };
          },
          weekId(parseISO(date)),
        );
      }
      return {
        ...(demo
          ? seedDemo(demo)
          : { weeks: [], introSeen: false, offset: initialOffset }),
        dismissIntro: () => set({ introSeen: true }),
        setSetup: (mode, focus, pitSectors) =>
          update((w) => ({ ...w, mode, focus: focus.slice(0, 3), pitSectors })),
        logSector: (date, sector, entry) =>
          updateDay(date, (day) => ({
            ...day,
            sectors: { ...day.sectors, [sector]: entry },
          })),
        setNote: (date, note) => updateDay(date, (day) => ({ ...day, note })),
        setCarryLine: (carryLine, id) =>
          update((w) => ({ ...w, carryLine }), id),
        finishWeek: () => update((w) => ({ ...w, status: "finished" })),
        rollover: (id) => set((s) => ({ weeks: advanceWeeks(s.weeks, id) })),
        nextWeek: () =>
          set((s) => ({
            offset: debugOffset(
              differenceInCalendarDays(
                nextMonday(parseISO(today(s.offset))),
                new Date(),
              ),
            ),
          })),
        nextDay: () => set((s) => ({ offset: debugOffset(s.offset + 1) })),
        fill: () => {
          const past = fakeHistory(6, 42, today(get().offset));
          set((s) => ({
            weeks: [
              ...past,
              ...s.weeks.filter((w) => !past.some((p) => p.id === w.id)),
            ],
          }));
        },
        reset: () =>
          set({ weeks: [], introSeen: false, offset: debugOffset(0) }),
      };
    },
    {
      name: storageKey,
      version: 2,
      merge: (persisted, initial) => {
        const saved = persisted as
          | (Partial<Pick<State, "weeks" | "introSeen">> & {
              demoDate?: string;
            })
          | undefined;
        if (!saved) return initial;
        const { demoDate, ...data } = saved;
        return {
          ...initial,
          ...data,
          offset:
            demo && demoDate
              ? differenceInCalendarDays(parseISO(demoDate), new Date())
              : initial.offset,
        };
      },
      partialize: (s) => ({
        weeks: s.weeks,
        introSeen: s.introSeen,
        ...(demo ? { demoDate: today(s.offset) } : {}),
      }),
    },
  ),
);

// Materialize a new demo save even when the first screen is only viewed.
if (demo) useStore.setState({});
