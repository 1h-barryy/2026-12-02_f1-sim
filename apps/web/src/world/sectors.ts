import { sectorIds, type DayCheckIn, type SectorId } from "../data/types";
import { pitLaneOffset } from "./pit";

export function sectorForHour(hour: number): SectorId {
  return hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
}

export function sectorAt(progress: number): SectorId {
  return sectorIds[Math.floor((progress - Math.floor(progress)) * 3)];
}

// Four and a half seconds gives each sector time to be seen.
export const checkInLapSeconds = 4.5;

export function checkInLane(
  progress: number,
  day: DayCheckIn,
  racingLane: number,
) {
  const index = Math.floor(progress * 3);
  if (!day.sectors[sectorIds[index]]?.isBreak) return racingLane;
  const fraction = progress * 3 - index;
  const enter = day.sectors[sectorIds[index - 1]]?.isBreak
    ? 1
    : fraction / 0.18;
  const leave = day.sectors[sectorIds[index + 1]]?.isBreak
    ? 1
    : (1 - fraction) / 0.18;
  const blend = Math.min(enter, leave, 1);
  return (
    racingLane + (pitLaneOffset - racingLane) * blend * blend * (3 - 2 * blend)
  );
}
