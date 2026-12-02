import { createRoot } from "react-dom/client";
import { parseISO } from "date-fns";
import { newWeek, useStore } from "./data/store";
import { today, weekDates, weekId } from "./data/dates";
import { ghosts } from "./engine/ghosts";
import { race } from "./engine/race";
import { World } from "./world";
import { Debug } from "./ui/Debug";
function App() {
  const { weeks, offset } = useStore(),
    date = today(offset),
    id = weekId(parseISO(date)),
    w = weeks.find((w) => w.id === id) ?? newWeek(id),
    r = race(w, ghosts(weeks.filter((w) => w.id < id)));
  return (
    <main>
      <h1>{id}</h1>
      <p>
        {date} | {w.mode} | Pit days: {w.pitDays.join(", ") || "None"} |
        Check-ins: {w.checkIns.length}
      </p>
      <p>
        {Object.entries(r.positionsByDay)
          .map(([car, pos]) => car + " P" + pos[weekDates(id).indexOf(date)])
          .join(" / ")}
      </p>
      <World />
      <Debug />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
