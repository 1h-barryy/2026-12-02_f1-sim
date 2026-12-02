import { create } from "zustand";
import { persist } from "zustand/middleware";
import { parseISO } from "date-fns";
import type { Week, Mode, DayCheckIn } from "./types";
import { today, weekId } from "./dates";
import { fakeHistory } from "./fakeHistory";
export function newWeek(id: string): Week {
  return { id, status: "open", mode: "balanced", pitDays: [], checkIns: [] };
}
interface State {
  weeks: Week[];
  offset: number;
  setSetup: (mode: Mode, pitDays: string[]) => void;
  checkIn: (day: DayCheckIn) => void;
  setCarryLine: (text: string, id?: string) => void;
  finishWeek: () => void;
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
        weeks: [],
        offset: 0,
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
        nextDay: () => set((s) => ({ offset: s.offset + 1 })),
        fill: () => {
          const past = fakeHistory(6, 42, today(get().offset));
          set((s) => ({
            weeks: [
              ...past,
              ...s.weeks.filter((w) => !past.some((p) => p.id === w.id)),
            ],
          }));
        },
        reset: () => set({ weeks: [], offset: 0 }),
      };
    },
    {
      name: "f1-world-v1",
      version: 1,
      partialize: (s) => ({ weeks: s.weeks }),
    },
  ),
);
