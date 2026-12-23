import { LinkedList, Queue, Stack, MaintenanceBST } from "./ds.js";
export const list = s => { const a = []; s.forEach(x => a.push(x)); return a; };

export class Station {
  chargingPoints = [0, 0, 0];
  waitingQueue = new Queue(); records = new LinkedList();
  billingStack = new Stack(); maintenance = new MaintenanceBST();
  constructor(name) { this.name = name; }
  freePoints() { return this.chargingPoints.filter(p => p === 0).length; }
  registerVehicle(id) {
    const point = this.chargingPoints.indexOf(0);
    if (point !== -1) {
      this.chargingPoints[point] = id; this.records.insert(id, "Charging");
      return `Vehicle ${id} assigned to point ${point + 1} at ${this.name}.`;
    }
    this.waitingQueue.push(id); this.records.insert(id, "Waiting");
    return `Vehicle ${id} added to the waiting queue at ${this.name}.`;
  }
  completeCharging(point, energy) {
    const id = this.chargingPoints[point - 1];
    if (!id) throw new Error("This point is already free.");
    if (!(energy > 0 && Number.isFinite(energy))) throw new Error("Enter energy above 0 kWh.");
    const bill = { id, energy, amount: energy * 50 };
    this.billingStack.push(bill); this.records.remove(id);
    const next = this.waitingQueue.pop();
    this.chargingPoints[point - 1] = next ?? 0;
    if (next !== null) this.records.updateStatus(next, "Charging");
    return `Vehicle ${id} billed Rs ${bill.amount}.` + (next !== null ? ` Vehicle ${next} moved from the queue.` : "");
  }
  revenue() { return list(this.billingStack).reduce((sum, b) => sum + b.amount, 0); }
}

export class CityNetwork {
  distance = [[0, 4, 7], [4, 0, 2], [7, 2, 0]]; // km, adjacency matrix
  shortest(current) {                            // Dijkstra's algorithm
    const dist = [9999, 9999, 9999], visited = [false, false, false];
    dist[current] = 0;
    for (let count = 0; count < 3; count++) {
      let min = 9999, u = -1;
      for (let i = 0; i < 3; i++) if (!visited[i] && dist[i] < min) { min = dist[i]; u = i; }
      if (u === -1) break;
      visited[u] = true;
      for (let v = 0; v < 3; v++)
        if (!visited[v] && this.distance[u][v] !== 0 && dist[u] + this.distance[u][v] < dist[v])
          dist[v] = dist[u] + this.distance[u][v];
    }
    return dist;
  }
}

export const newStations = () => ["Station A", "Station B", "Station C"].map(n => new Station(n));

// choice is "wait" or the index of another station, used only when station s is full
export function register(stations, s, id, choice = "wait") {
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Vehicle ID must be a positive whole number.");
  if (stations.some(st => st.records.search(id))) throw new Error("Vehicle ID already exists in the system.");
  if (stations[s].freePoints() > 0 || choice === "wait") return stations[s].registerVehicle(id);
  const other = stations[Number(choice)];
  if (!other.freePoints()) throw new Error("Selected station is also full.");
  return other.registerVehicle(id);
}

export const serialize = stations => JSON.stringify(stations.map(s => {
  const tasks = [];
  s.maintenance.preorder(n => tasks.push([n.date, n.task])); // preorder keeps tree shape
  return { points: s.chargingPoints, queue: list(s.waitingQueue), bills: list(s.billingStack).reverse(),
    records: list(s.records).map(r => [r.id, r.status]), tasks };
}));
export function load(text) {
  const stations = newStations();
  if (text) JSON.parse(text).forEach((d, i) => {
    const s = stations[i];
    s.chargingPoints = d.points;
    d.queue.forEach(id => s.waitingQueue.push(id));
    d.bills.forEach(b => s.billingStack.push(b));
    d.records.forEach(r => s.records.insert(...r));
    d.tasks.forEach(t => s.maintenance.insert(...t));
  });
  return stations;
}
