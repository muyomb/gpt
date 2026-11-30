import test from "node:test";
import assert from "node:assert/strict";
import { Engine, SceneController } from "../src/index.js";

test("Engine registers modules and emits lifecycle events", () => {
  const engine = new Engine({ scope: {} });
  const events = [];
  engine.events.on("module:registered", ({ name }) => events.push(name));
  const service = { run() { return true; } };
  engine.register("service", service);
  assert.equal(engine.require("service"), service);
  assert.deepEqual(events, ["service"]);
  engine.dispose();
  assert.equal(engine.state, "disposed");
});

test("Engine attaches only available legacy globals", () => {
  const scope = { util: { ready: true }, glo: {} };
  const engine = new Engine({ scope });
  assert.deepEqual(engine.attachLegacy(["util", "glo", "missing"]), ["util", "glo"]);
  assert.equal(engine.resolve("util"), scope.util);
});

test("SceneController changes scene state without replacing legacy state", () => {
  const scope = { glo: { scene: { cur: 2, before: 1 } } };
  const scenes = new SceneController(scope);
  assert.deepEqual(scenes.enter(3), { previous: 2, current: 3 });
  assert.equal(scenes.current, 3);
  assert.equal(scenes.previous, 2);
});
