import { useStore } from "../data/store";
import { SECTOR_SCORE_IS_PLACEHOLDER } from "../engine/sectorScore";
export function Debug() {
  const s = useStore();
  if (new URLSearchParams(location.search).get("debug") !== "1") return null;
  return (
    <aside aria-label="Debug controls">
      <button onClick={s.nextDay}>Next day</button>
      <button onClick={s.fill}>Fill 6 fake past weeks</button>
      <button onClick={s.finishWeek}>Finish week now</button>
      <button onClick={s.reset}>Reset everything</button>
      <small>
        Sector score: {SECTOR_SCORE_IS_PLACEHOLDER ? "placeholder" : "active"}
      </small>
    </aside>
  );
}
