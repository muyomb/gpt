import { EventBus } from "./EventBus.js";
import { Registry } from "./Registry.js";
import { LegacyBridge } from "./LegacyBridge.js";

/**
 * Coordinates modular services while preserving the original global engine.
 * It deliberately does not initialize game systems as a side effect.
 */
export class Engine {
  #state = "idle";

  constructor({ scope = globalThis, registry = new Registry(), events = new EventBus() } = {}) {
    this.scope = scope;
    this.registry = registry;
    this.events = events;
    this.legacy = new LegacyBridge(scope);
  }

  get state() { return this.#state; }

  register(name, service) {
    this.registry.set(name, service);
    this.events.emit("module:registered", { name, service });
    return service;
  }

  resolve(name) { return this.registry.get(name); }

  require(name) {
    if (!this.registry.has(name)) throw new Error(`Engine module "${name}" is not registered`);
    return this.registry.get(name);
  }

  attachLegacy(names = []) {
    const attached = [];
    for (const name of names) {
      if (!this.legacy.has(name)) continue;
      if (!this.registry.has(name)) this.registry.set(name, this.legacy.get(name));
      attached.push(name);
    }
    this.#state = "legacy-attached";
    this.events.emit("legacy:attached", attached);
    return attached;
  }

  callLegacy(name, ...args) {
    return this.legacy.call(name, ...args);
  }

  transition(next, metadata = {}) {
    const previous = this.#state;
    this.#state = next;
    this.events.emit("engine:state", { previous, current: next, ...metadata });
    return this;
  }

  dispose() {
    this.events.emit("engine:dispose");
    this.events.clear();
    this.registry.clear();
    this.#state = "disposed";
  }
}
