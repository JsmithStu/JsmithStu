import test from "node:test";
import assert from "node:assert/strict";
import { jobs } from "../dist/jobs.mjs";
import { activityFor, makeStore, recordAction, resetDemo } from "../dist/activity.mjs";

const [native, external, early, empty, , unknown] = jobs;

test("saving, opening a native form and repeated submissions count one completed application", () => {
  const store = makeStore();
  store.write(native.id, "saved");
  recordAction(native, store, "open");
  assert.equal(activityFor(native, store).total, 24);
  recordAction(native, store, "submit");
  recordAction(native, store, "submit");
  assert.deepEqual(activityFor(native, store), { total: 25, hasApplied: true, isEarly: false });
});

test("external visits are unique and a self-report never adds a confirmed applicant", () => {
  const store = makeStore();
  recordAction(external, store, "report");
  assert.equal(activityFor(external, store).hasApplied, false);
  for (const event of ["open", "open", "submit", "report", "report"]) recordAction(external, store, event);
  assert.deepEqual(activityFor(external, store), { total: 109, hasApplied: true, isEarly: false });
  assert.equal(store.read(external.id, "submitted"), false);
});

test("missing activity stays unknown after a visit and a reported submission", () => {
  const store = makeStore();
  recordAction(unknown, store, "open");
  recordAction(unknown, store, "report");
  assert.deepEqual(activityFor(unknown, store), { total: null, hasApplied: true, isEarly: false });
  assert.equal(activityFor(empty, store).total, 0);
  recordAction(empty, store, "submit");
  assert.equal(activityFor(empty, store).total, 1);
});

test("the under-ten filter follows the confirmed total at the boundary", () => {
  const store = makeStore();
  assert.equal(activityFor(early, store).isEarly, true);
  recordAction(early, store, "submit");
  assert.equal(activityFor(early, store).isEarly, false);
  assert.equal(activityFor({ ...external, baseline: 3 }, store).isEarly, false);
});

test("two tabs and a reload share idempotent activity and reset only demo flags", () => {
  const rows = new Map([["other-app", "keep"]]);
  const storage = { getItem: k => rows.get(k) ?? null, setItem: (k, v) => rows.set(k, v), removeItem: k => rows.delete(k) };
  const first = makeStore(storage);
  const second = makeStore(storage);
  recordAction(native, first, "submit");
  recordAction(native, second, "submit");
  second.write(native.id, "saved");
  assert.equal(activityFor(native, makeStore(storage)).total, 25);
  assert.equal(first.read(native.id, "saved"), true);
  resetDemo(jobs, first);
  assert.equal(activityFor(native, second).total, 24);
  assert.deepEqual([...rows], [["other-app", "keep"]]);
});

test("a browser that denies storage writes can complete the flow in memory", () => {
  const store = makeStore({ getItem: () => null, setItem() { throw new Error("Storage unavailable"); } });
  recordAction(native, store, "submit");
  assert.equal(activityFor(native, store).total, 25);
});
