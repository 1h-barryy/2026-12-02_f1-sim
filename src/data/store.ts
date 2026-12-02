import { create } from "zustand";
import { persist } from "zustand/middleware";
import { differenceInCalendarDays, nextMonday, parseISO } from "date-fns";
import type { Week, Mode, DayCheckIn } from "./types";
import { today, weekId } from "./dates";
import { fakeHistory } from "./fakeHistory";
import { advanceWeeks, newWeek } from "./rollover";
export { newWeek } from "./rollover";
const params = new URLSearchParams(location.search);
const initialOffset =
  params.get("debug") === "1" ? Number(params.get("offset") || 0) : 0;
function debugOffset(offset: number) {
  const url = new URL(location.href);
  if (url.searchParams.get("debug") === "1") {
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
  setSetup: (mode: Mode, pitDays: string[]) => void;
  checkIn: (day: DayCheckIn) => void;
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
      return {
        introSeen: false,
        dismissIntro: () => set({ introSeen: true }),
        weeks: [],
        offset: initialOffset,
        setSetup: (mode, pitDays) => update((w) => ({ ...w, mode, pitDays })),
        checkIn: (day) =>
          update(
            (w) => ({
              ...w,
              checkIns: [...w.checkIns.filter((c) => c.date !== day.date), day],
            }),
            weekId(parseISO(day.date)),
          ),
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
      name: "f1-world-v1",
      version: 1,
      partialize: (s) => ({ weeks: s.weeks, introSeen: s.introSeen }),
    },
  ),
);
