import test from "node:test";
import assert from "node:assert/strict";
import { Registry, EventBus, LegacyBridge, KeyMap } from "../src/index.js";

test("Registry stores, retrieves, and lazily creates values", () => {
  const registry = new Registry();
  const value = { ready: true };
  assert.equal(registry.set("engine", value), registry);
  assert.equal(registry.get("engine"), value);
  assert.equal(registry.getOrCreate("engine", () => null), value);
  assert.equal(registry.getOrCreate("input", key => ({ key })).key, "input");
  assert.equal(registry.size, 2);
  assert.equal(registry.delete("engine"), true);
});

test("EventBus supports unsubscribe and once listeners", () => {
  const bus = new EventBus();
  const calls = [];
  const off = bus.on("tick", value => calls.push(value));
  bus.once("tick", value => calls.push(value * 10));
  bus.emit("tick", 2);
  bus.emit("tick", 3);
  off();
  bus.emit("tick", 4);
  assert.deepEqual(calls, [2, 20, 3]);
  assert.equal(bus.listenerCount("tick"), 0);
});

test("EventBus safely skips a listener removed during emission", () => {
  const bus = new EventBus();
  const calls = [];
  let removeSecond;
  bus.on("event", () => { calls.push("first"); removeSecond(); });
  removeSecond = bus.on("event", () => calls.push("second"));
  bus.emit("event");
  assert.deepEqual(calls, ["first"]);
});

test("LegacyBridge resolves and calls explicit scope properties", () => {
  const scope = { total: 4, add(value) { return this.total + value; } };
  const bridge = new LegacyBridge(scope);
  assert.equal(bridge.get("missing", null), null);
  assert.equal(bridge.call("add", 3), 7);
  assert.throws(() => bridge.require("missing"), ReferenceError);
});

test("KeyMap delegates initialization and exposes a frozen snapshot", () => {
  const source = { enter: 13, init() { this.enter = 14; } };
  const keys = new KeyMap(source).initialize();
  assert.equal(keys.get("enter"), 14);
  const snapshot = keys.snapshot();
  assert.equal(Object.isFrozen(snapshot), true);
  assert.equal(snapshot.enter, 14);
});
