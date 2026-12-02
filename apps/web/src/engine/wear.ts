import {
  sectorIds,
  type Week,
  type SectorEntry,
  type Mode,
} from "../data/types";
import { weekDates } from "../data/dates";
import { config } from "./config";
export function sectorWear(
  wear: number,
  entry: SectorEntry | undefined,
  mode: Mode,
) {
  if (entry?.isBreak) return Math.max(0, wear - config.restRecovery);
  const drain = entry
    ? config.modeWearRate[mode] * config.drain[entry.feel]
    : 0;
  return Math.min(1, wear + drain + config.sectorWear);
}
export function wearByDay(week: Week) {
  let wear = 0;
  return weekDates(week.id).map((date) => {
    const day = week.checkIns.find((c) => c.date === date);
    for (const sector of sectorIds)
      wear = sectorWear(wear, day?.sectors[sector], week.mode);
    return wear;
  });
}
