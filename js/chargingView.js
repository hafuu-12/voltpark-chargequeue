import { CityNetwork, register, serialize, load, newStations, list } from "./charging.js";
const KEY = "chargequeue", city = new CityNetwork();
let stations, cur = 0, warning = "";
try { stations = load(localStorage.getItem(KEY)); }
catch { stations = newStations(); warning = "Saved station data could not be read. Starting empty."; }
export const chargingRevenue = () => stations.reduce((sum, s) => sum + s.revenue(), 0);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const table = (heads, rows, empty) => `<div class="scroll"><table><thead><tr>${heads.map(h => `<th>${h}`).join("")}</thead><tbody>${
  rows.map(r => "<tr>" + r.map(c => `<td>${esc(c)}`).join("")).join("") || `<tr><td colspan="${heads.length}">${empty}`}</tbody></table></div>`;

export function chargingPage() {
  const s = stations[cur], dist = city.shortest(cur), tasks = [], queue = list(s.waitingQueue);
  s.maintenance.inorder(n => tasks.push([String(n.date).replace(/(\d{4})(\d\d)(\d\d)/, "$1-$2-$3"), n.task]));
  return `<h1>Charging stations</h1>${warning && `<p role="alert">${warning}</p>`}
  <p>${stations.map((x, i) => `<button data-station="${i}" class="${i === cur ? "primary" : ""}">${x.name} (${x.freePoints()} free)</button>`).join(" ")}</p>
  <div class="cards">${s.chargingPoints.map((id, i) => `<form class="panel" data-form="complete" data-point="${i + 1}"><h2>Point ${i + 1}</h2>${id
    ? `<p>Vehicle <b>${id}</b></p><label>Energy (kWh)<input name="energy" type="number" min="0.01" step="any" required></label><button class="primary">Complete charging</button>`
    : `<p class="muted">Free</p>`}</form>`).join("")}</div>
  <h2>Register vehicle</h2><form class="panel" data-form="register"><label>Vehicle ID<input name="vid" type="number" min="1" step="1" required></label>
    ${s.freePoints() ? "" : `<label>This station is full<select name="choice"><option value="wait">Wait at ${s.name}</option>${stations.map((x, i) => i === cur ? "" : `<option value="${i}">${x.name}, ${dist[i]} km, ${x.freePoints()} free</option>`).join("")}</select></label>`}
    <button class="primary">Register vehicle</button></form>
  <p>Waiting queue (${queue.length}): ${queue.join(", ") || "empty"}</p>
  <h2>Vehicle records</h2>${table(["Vehicle ID", "Status"], list(s.records).map(r => [r.id, r.status]), "No active vehicle records.")}
  <h2>Other stations</h2>${table(["Station", "Distance", "Free points"], stations.flatMap((x, i) => i === cur ? [] : [[x.name, dist[i] + " km", x.freePoints()]]), "")}
  <h2>Billing, latest first</h2>${table(["Vehicle ID", "Energy (kWh)", "Bill (Rs)"], list(s.billingStack).map(b => [b.id, b.energy, b.amount]), "No billing records yet.")}
  <h2>Maintenance</h2><form class="panel" data-form="task"><label>Date<input name="date" type="date" required></label><label>Task<input name="task" required maxlength="60"></label><button class="primary">Add task</button></form>
  ${table(["Date", "Task"], tasks, "No maintenance tasks.")}`;
}
export function chargingEvents(main, say, render) {
  main.addEventListener("click", e => { const b = e.target.closest("[data-station]"); if (b) { cur = Number(b.dataset.station); render(); } });
  main.addEventListener("submit", e => {
    const kind = e.target.dataset.form; if (!kind) return;
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    try {
      let msg = "Maintenance task added.";
      if (kind === "register") msg = register(stations, cur, Number(f.vid), f.choice);
      else if (kind === "complete") msg = stations[cur].completeCharging(Number(e.target.dataset.point), Number(f.energy));
      else {
        if (!f.date || !f.task.trim()) throw new Error("Enter a date and a task.");
        stations[cur].maintenance.insert(Number(f.date.replaceAll("-", "")), f.task.trim());
      }
      try { localStorage.setItem(KEY, serialize(stations)); say(msg); }
      catch { say("Changes could not be saved in this browser.", true); }
      render();
    } catch (err) { say(err.message, true); }
  });
}
