import test from "node:test";
import assert from "node:assert/strict";
import { newStations, register, serialize, load, list, CityNetwork } from "../js/charging.js";

test("queue, billing stack, tree, Dijkstra, persistence", () => {
  let st = newStations();
  for (const id of [1, 2, 3, 4, 5]) register(st, 0, id);
  register(st, 0, 6, "1");
  assert.equal(st[1].chargingPoints[0], 6);
  assert.throws(() => register(st, 2, 4), /exists/);
  for (const d of [20270105, 20261230, 20270301]) st[0].maintenance.insert(d, "x");
  st = load(serialize(st));
  st[0].completeCharging(2, 10);
  assert.equal(st[0].chargingPoints[1], 4);
  st[0].completeCharging(1, 2);
  assert.deepEqual(list(st[0].billingStack).map(b => b.id), [1, 2]);
  assert.equal(st[0].revenue(), 600);
  assert.deepEqual(list(st[0].records).map(r => r.id), [3, 4, 5]);
  const dates = []; st[0].maintenance.inorder(n => dates.push(n.date));
  assert.deepEqual(dates, [20261230, 20270105, 20270301]);
  assert.deepEqual(new CityNetwork().shortest(0), [0, 4, 6]);
});
