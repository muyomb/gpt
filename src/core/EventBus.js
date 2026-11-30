/** Synchronous event bus with snapshot-based emission. */
export class EventBus {
  #events = new Map();
  on(type, listener) {
    this.#assert(type, listener);
    let set = this.#events.get(type);
    if (!set) this.#events.set(type, set = new Set());
    set.add(listener);
    return () => this.off(type, listener);
  }
  once(type, listener) {
    this.#assert(type, listener);
    let unsubscribe;
    const wrapped = (...args) => { unsubscribe(); return listener(...args); };
    unsubscribe = this.on(type, wrapped);
    return unsubscribe;
  }
  off(type, listener) {
    const set = this.#events.get(type);
    if (!set) return false;
    const removed = set.delete(listener);
    if (!set.size) this.#events.delete(type);
    return removed;
  }
  emit(type, ...args) {
    const set = this.#events.get(type);
    if (!set?.size) return 0;
    const snapshot = [...set];
    for (const listener of snapshot) if (set.has(listener)) listener(...args);
    return snapshot.length;
  }
  listenerCount(type) { return this.#events.get(type)?.size ?? 0; }
  clear(type) {
    if (arguments.length) return this.#events.delete(type);
    this.#events.clear();
  }
  #assert(type, listener) {
    if (type == null || type === "") throw new TypeError("Event type is required");
    if (typeof listener !== "function") throw new TypeError("Listener must be a function");
  }
}
