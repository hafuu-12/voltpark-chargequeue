import { ParkingLot, MAX, TYPES } from "./parking.js";

import { chargingPage, chargingEvents, chargingRevenue } from "./chargingView.js";

const KEY = "parking-lot", $ = s => document.querySelector(s);
let lot, selected = "", query = "";
try { lot = ParkingLot.load(localStorage.getItem(KEY)); }
catch { lot = new ParkingLot(); setTimeout(() => say("Saved data could not be read. Starting empty.", true)); }

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rs = n => "Rs " + n.toLocaleString("en-PK");
function say(msg, bad) { const t = $("#toast"); t.textContent = msg; t.className = bad ? "show bad" : "show"; }
function save() {
  try { localStorage.setItem(KEY, lot.serialize()); return true; }
  catch { say("Changes could not be saved in this browser.", true); return false; }
}
const parked = () => [...Array(MAX).keys()].filter(i => lot.occupied[i]);

function detail() {
  const i = lot.find(selected);
  if (i < 0) return `<p class="muted">Select an occupied bay to see its ticket and bill.</p>`;
  return `<h2>${esc(lot.vehicleNo[i])}</h2><dl>
    <dt>Owner</dt><dd>${esc(lot.ownerName[i])}</dd><dt>Type</dt><dd>${lot.vehicleType[i]}</dd>
    <dt>Slot</dt><dd>${i + 1}</dd><dt>Ticket</dt><dd>${lot.tickets[i].getTicket()}</dd>
    <dt>Hours</dt><dd>${lot.vehicleHours[i]}</dd><dt>Bill</dt><dd><b>${rs(lot.bill(i))}</b></dd></dl>
    <button data-act="wash" ${lot.wash[i] ? "disabled" : ""}>${lot.wash[i] ? "Car wash added" : "Add car wash (Rs 300)"}</button>
    ${lot.vehicleType[i] === "EV Car" ? `<button data-act="charge" ${lot.charging[i] ? "disabled" : ""}>${lot.charging[i] ? "Charging added" : "Add charging (Rs 500)"}</button>` : ""}
    <button class="primary" data-act="exit">Check out vehicle</button>`;
}
const views = {
  charging: chargingPage,
  dashboard: () => `<h1>Parking floor</h1>
    <p class="stats"><span><b>${parked().length}</b> occupied</span><span><b>${MAX - parked().length}</b> available</span><span><b>${rs(lot.revenue())}</b> revenue</span></p>
    <div class="split"><div class="bays">${lot.occupied.map((o, i) => o
      ? `<button class="bay full" data-pick="${esc(lot.vehicleNo[i])}"><small>${i + 1}</small>${esc(lot.vehicleNo[i])}</button>`
      : `<a class="bay" href="#entry" aria-label="Slot ${i + 1} available"><small>${i + 1}</small>Free</a>`).join("")}</div>
    <aside class="panel">${detail()}</aside></div>`,
  entry: () => `<h1>Vehicle entry</h1><form class="panel" id="entry">
    <label>Vehicle type<select name="type">${Object.entries(TYPES).map(([t, C]) => `<option value="${t}">${t}, ${rs(new C("", "", 1).calculateFee())} per hour</option>`).join("")}</select></label>
    <label>Vehicle number<input name="number" required maxlength="12"></label>
    <label>Owner name<input name="owner" required maxlength="40"></label>
    <label>Hours<input name="hours" type="number" min="1" max="720" required></label>
    <button class="primary">Park vehicle</button></form>`,
  vehicles: () => `<h1>Vehicles</h1><label>Search by vehicle number<input id="search" value="${esc(query)}"></label>
    <div class="scroll"><table><thead><tr><th>Number<th>Owner<th>Type<th>Slot<th>Ticket<th>Bill</thead><tbody id="rows">${rows()}</tbody></table></div>`,
  reports: () => `<h1>Reports</h1><p class="stats"><span><b>${lot.totalVehicles}</b> vehicles parked in total</span><span><b>${rs(lot.revenue())}</b> parking revenue</span><span><b>${rs(chargingRevenue())}</b> station revenue</span><span><b>${rs(lot.revenue() + chargingRevenue())}</b> combined</span></p>
    <button class="primary" data-act="download">Download report.txt</button> <button data-act="records">Download records.txt</button>`,
};
function rows() {
  const list = parked().filter(i => lot.vehicleNo[i].includes(query.trim().toUpperCase()));
  return list.map(i => `<tr><td><button data-pick="${esc(lot.vehicleNo[i])}">${esc(lot.vehicleNo[i])}</button><td>${esc(lot.ownerName[i])}<td>${lot.vehicleType[i]}<td>${i + 1}<td>${lot.tickets[i].getTicket()}<td>${rs(lot.bill(i))}`).join("")
    || `<tr><td colspan="6">${query ? "Vehicle not found." : "No vehicles are parked."}`;
}
function render() {
  const page = views[location.hash.slice(1)] ? location.hash.slice(1) : "dashboard";
  $("main").innerHTML = views[page]();
  document.querySelectorAll("nav a").forEach(a => a.toggleAttribute("aria-current", a.hash === "#" + page));
}
function download(name, text) {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([text])), download: name });
  a.click(); URL.revokeObjectURL(a.href);
}
$("main").addEventListener("submit", e => {
  if (e.target.id !== "entry") return;
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  try {
    const i = lot.vehicleEntry(f.type, f.number, f.owner, f.hours);
    selected = lot.vehicleNo[i];
    if (save()) say(`Parked in slot ${i + 1}. Ticket ${lot.tickets[i].getTicket()}.`);
    location.hash = "dashboard";
  } catch (err) { say(err.message, true); }
});
$("main").addEventListener("input", e => { if (e.target.id === "search") { query = e.target.value; $("#rows").innerHTML = rows(); } });
$("main").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const { pick, act } = b.dataset;
  if (pick) { selected = pick; if (location.hash === "#vehicles") location.hash = "dashboard"; else render(); return; }
  if (act === "download") return download("report.txt", lot.reportText());
  if (act === "records") return download("records.txt", lot.records.join("\n"));
  if (!act) return;
  try {
    let msg;
    if (act === "wash") { lot.carWash(selected); msg = "Car wash added."; }
    if (act === "charge") { lot.evCharging(selected); msg = "EV charging added."; }
    if (act === "exit") msg = `Checked out. Total bill ${rs(lot.vehicleExit(selected))}.`;
    if (save()) say(msg);
    render();
  } catch (err) { say(err.message, true); }
});
chargingEvents($("main"), say, render);
addEventListener("hashchange", render);
render();
