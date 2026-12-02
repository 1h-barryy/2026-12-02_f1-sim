import type { Week } from "../data/types";
import { weekDates } from "../data/dates";
import { config } from "./config";
export function wearByDay(week: Week) {
  let wear = 0;
  return weekDates(week.id).map((date) => {
    const day = week.checkIns.find((entry) => entry.date === date);
    if (day?.rested) {
      wear = Math.max(0, wear - config.restRecovery);
    } else {
      const energy = day?.energy ?? config.missingCheckInEnergy;
      const energyWear = (config.modeWearRate[week.mode] * (5 - energy)) / 4;
      wear = Math.min(1, wear + config.dailyWear + energyWear);
    }
    return wear;
  });
}
