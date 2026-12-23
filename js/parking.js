// Port of cpp/main.cpp. Class names, rules and array logic match the original.
export const MAX = 30;

export class Vehicle {                       // base class
  constructor(number = "", owner = "", hours = 0) { this.setData(number, owner, hours); }
  setData(n, o, h) { this.number = n; this.owner = o; this.hours = h; }
  getNumber() { return this.number; }
  getOwner() { return this.owner; }
  getHours() { return this.hours; }
  calculateFee() { return this.hours * 50; } // overridden below
  getType() { return "Vehicle"; }
}
export class Car extends Vehicle { calculateFee() { return this.hours * 100; } getType() { return "Car"; } }
export class Bike extends Vehicle { calculateFee() { return this.hours * 50; } getType() { return "Bike"; } }
export class Truck extends Vehicle { calculateFee() { return this.hours * 150; } getType() { return "Truck"; } }
export class EVCar extends Vehicle { calculateFee() { return this.hours * 100; } getType() { return "EV Car"; } }
export const TYPES = { "Car": Car, "Bike": Bike, "Truck": Truck, "EV Car": EVCar };

export class Ticket {
  #ticketId = 0;
  setTicket(id) { this.#ticketId = id; }
  getTicket() { return this.#ticketId; }
}
export class Service { washCharge() { return 300; } chargingCharge() { return 500; } }
export class Report {
  #totalRevenue = 0;
  addRevenue(amount) { this.#totalRevenue += amount; }
  static showRevenue(r) { return r.#totalRevenue; } // stands in for the C++ friend function
}

const arr = v => new Array(MAX).fill(v);

export class ParkingLot {
  constructor() {
    this.vehicleNo = arr(""); this.ownerName = arr(""); this.vehicleType = arr("");
    this.vehicleHours = arr(0); this.occupied = arr(false); this.wash = arr(false); this.charging = arr(false);
    this.tickets = Array.from({ length: MAX }, () => new Ticket());
    this.totalVehicles = 0; this.records = [];
    this.report = new Report(); this.service = new Service();
  }
  generateTicket() { return 1000 + this.totalVehicles + 1; }
  findSlot() {                                 // linear search for first free slot
    for (let i = 0; i < MAX; i++) if (!this.occupied[i]) return i;
    return -1;
  }
  find(number) {                               // linear search by plate
    const n = String(number).trim().toUpperCase();
    for (let i = 0; i < MAX; i++) if (this.occupied[i] && this.vehicleNo[i] === n) return i;
    return -1;
  }
  need(number) {
    const i = this.find(number);
    if (i === -1) throw new Error("Vehicle not found.");
    return i;
  }
  vehicleEntry(type, number, owner, hours) {
    const index = this.findSlot();
    if (index === -1) throw new Error("Parking is full.");
    const num = String(number).trim().toUpperCase(), name = String(owner).trim(), h = Number(hours);
    if (!Object.hasOwn(TYPES, type)) throw new Error("Choose a vehicle type.");
    if (!num || !name) throw new Error("Enter the vehicle number and owner name.");
    if (!Number.isInteger(h) || h < 1 || h > 720) throw new Error("Hours must be a whole number from 1 to 720.");
    if (this.find(num) !== -1) throw new Error("This vehicle is already parked.");
    const v = new TYPES[type](num, name, h);
    this.vehicleNo[index] = v.getNumber(); this.ownerName[index] = v.getOwner();
    this.vehicleType[index] = v.getType(); this.vehicleHours[index] = v.getHours();
    this.occupied[index] = true; this.wash[index] = false; this.charging[index] = false;
    this.tickets[index].setTicket(this.generateTicket());
    this.totalVehicles++;
    this.records.push(`${num} ${name} ${type} ${index + 1}`);
    return index;
  }
  bill(i) {
    const v = new TYPES[this.vehicleType[i]](this.vehicleNo[i], this.ownerName[i], this.vehicleHours[i]);
    return v.calculateFee() // polymorphism
      + (this.wash[i] ? this.service.washCharge() : 0)
      + (this.charging[i] ? this.service.chargingCharge() : 0);
  }
  vehicleExit(number) {
    const i = this.need(number), total = this.bill(i);
    this.report.addRevenue(total);
    this.occupied[i] = this.wash[i] = this.charging[i] = false;
    this.vehicleNo[i] = this.ownerName[i] = this.vehicleType[i] = "";
    this.vehicleHours[i] = 0;
    return total;
  }
  evCharging(number) {
    const i = this.need(number);
    if (this.vehicleType[i] !== "EV Car") throw new Error("Only an EV Car can use charging.");
    this.charging[i] = true;
  }
  carWash(number) { this.wash[this.need(number)] = true; }
  revenue() { return Report.showRevenue(this.report); }
  reportText() { return `Total Vehicles Parked: ${this.totalVehicles}\nTotal Revenue: ${this.revenue()}\n`; }

  serialize() {
    const { vehicleNo, ownerName, vehicleType, vehicleHours, occupied, wash, charging, totalVehicles, records } = this;
    return JSON.stringify({ vehicleNo, ownerName, vehicleType, vehicleHours, occupied, wash, charging, totalVehicles, records,
      ids: this.tickets.map(t => t.getTicket()), revenue: this.revenue() });
  }
  static load(text) {
    const lot = new ParkingLot();
    if (!text) return lot;
    const { ids, revenue, ...data } = JSON.parse(text);
    Object.assign(lot, data);
    ids.forEach((id, i) => lot.tickets[i].setTicket(id));
    lot.report.addRevenue(revenue);
    return lot;
  }
}
