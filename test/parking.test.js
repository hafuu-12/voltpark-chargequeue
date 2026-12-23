import test from "node:test";
import assert from "node:assert/strict";
import { ParkingLot } from "../js/parking.js";

test("fees, services, revenue and persistence", () => {
  let lot = new ParkingLot();
  lot.vehicleEntry("EV Car", "ev1", "Ali Khan", 2);
  lot.carWash("EV1"); lot.evCharging("EV1");
  lot = ParkingLot.load(lot.serialize());
  assert.equal(lot.tickets[0].getTicket(), 1001);
  assert.equal(lot.vehicleExit("ev1"), 1000);
  assert.equal(lot.revenue(), 1000);
  assert.equal(lot.findSlot(), 0);
});
test("invalid operations", () => {
  const lot = new ParkingLot();
  assert.throws(() => lot.vehicleEntry("Car", "A", "B", 0), /Hours/);
  lot.vehicleEntry("Bike", "A", "B", 1);
  assert.throws(() => lot.vehicleEntry("Car", "a", "C", 1), /already/);
  assert.throws(() => lot.evCharging("A"), /Only/);
  assert.throws(() => lot.vehicleExit("Z"), /not found/);
  for (let i = 1; i < 30; i++) lot.vehicleEntry("Truck", "T" + i, "O", 1);
  assert.throws(() => lot.vehicleEntry("Car", "X", "O", 1), /full/);
});
