import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { players, roles } from "../js/data.js";
import {
  ballRange,
  canStart,
  emptySlots,
  exampleRows,
  firstFreeStart,
  modesFor,
  removePick,
  restore,
  savePick,
  takenOvers,
} from "../js/rules.js";

const pick = (id, mode, start) => ({ id, mode, start });

test("slots fill from P1, and a gap is filled first", () => {
  let s = savePick(emptySlots(), pick("kumar", "bowl", 3));
  s = savePick(s, pick("rabada", "bowl", 5));
  s = savePick(removePick(s, "kumar"), pick("rahul", "bat", 1));
  assert.deepEqual(
    s.map((x) => x?.id),
    ["rahul", "rabada", undefined, undefined],
  );
});

test("changing a player keeps the slot and may overlap its own old overs", () => {
  let s = savePick(emptySlots(), pick("kumar", "bowl", 3));
  s = savePick(s, pick("kumar", "bowl", 4));
  assert.deepEqual(s, [pick("kumar", "bowl", 4), null, null, null]);
});

test("overs can't be shared in one innings but can across innings", () => {
  const s = savePick(emptySlots(), pick("kumar", "bowl", 3));
  for (const start of [2, 3, 4]) assert.equal(savePick(s, pick("rabada", "bowl", start)), s);
  assert.notEqual(savePick(s, pick("rabada", "bowl", 5)), s);
  assert.notEqual(savePick(s, pick("rahul", "bat", 3)), s);
});

test("the boost must fit inside 20 overs", () => {
  const none = new Set();
  assert.ok(canStart(none, 19));
  for (const bad of [0, 20, 2.5, "3", NaN]) assert.ok(!canStart(none, bad));
  assert.equal(firstFreeStart(new Set([2, 4])), 5);
});

test("batters and keepers can't be picked for bowling", () => {
  assert.deepEqual(modesFor("keeper"), ["bat"]);
  const s = emptySlots();
  assert.equal(savePick(s, pick("rahul", "bowl", 1)), s);
  assert.equal(savePick(s, pick("nobody", "bat", 1)), s);
});

test("a fifth player is refused", () => {
  let s = emptySlots();
  ["kumar", "rabada", "chahal", "maharaj"].forEach((id, i) => (s = savePick(s, pick(id, "bowl", 1 + i * 2))));
  assert.equal(savePick(s, pick("rahul", "bat", 1)), s);
  assert.equal(takenOvers(s, "bowl").size, 8);
});

test("saved picks come back in the same slots, and broken ones are dropped", () => {
  const good = [null, pick("kumar", "bowl", 3), null, pick("rahul", "bat", 7)];
  assert.deepEqual(restore(JSON.parse(JSON.stringify(good))), good);
  for (const bad of [null, {}, "x", [1, "a", { id: "kumar" }], [pick("gone", "bat", 1)]])
    assert.deepEqual(restore(bad), emptySlots());
  const repeated = restore([pick("kumar", "bowl", 3), pick("kumar", "bowl", 9), pick("rabada", "bowl", 4)]);
  assert.deepEqual(repeated, [pick("kumar", "bowl", 3), null, null, null]);
});

test("example points and ball ranges", () => {
  assert.deepEqual(
    exampleRows(2).map((r) => [r.normal, r.boosted]),
    [
      [25, 50],
      [50, 100],
      [37.5, 75],
    ],
  );
  assert.equal(ballRange(3), "3.1 to 4.6");
});

test("every picture used exists", () => {
  const html = readFileSync("index.html", "utf8");
  const used = [...html.matchAll(/src="(assets\/[^"]+)"/g)].map((m) => m[1]);
  used.push(
    ...Object.values(roles).map((r) => `assets/${r.icon}`),
    ...players.flatMap((p) => (p.photo ? [`assets/${p.photo}`] : [])),
  );
  for (const f of used) assert.ok(existsSync(f), f);
});
