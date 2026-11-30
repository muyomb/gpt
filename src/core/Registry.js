/** Map-backed registry for managers, services, and runtime objects. */
export class Registry {
  #items = new Map();
  constructor(entries = []) { for (const [key, value] of entries) this.set(key, value); }
  get size() { return this.#items.size; }
  has(key) { return this.#items.has(key); }
  get(key) { return this.#items.get(key); }
  set(key, value) {
    if (key == null || key === "") throw new TypeError("Registry key is required");
    this.#items.set(key, value);
    return this;
  }
  getOrCreate(key, factory) {
    if (this.#items.has(key)) return this.#items.get(key);
    if (typeof factory !== "function") throw new TypeError("factory must be a function");
    const value = factory(key);
    this.#items.set(key, value);
    return value;
  }
  delete(key) { return this.#items.delete(key); }
  clear() { this.#items.clear(); }
  keys() { return this.#items.keys(); }
  values() { return this.#items.values(); }
  entries() { return this.#items.entries(); }
  forEach(callback, thisArg) { this.#items.forEach((value, key) => callback.call(thisArg, value, key, this)); }
  [Symbol.iterator]() { return this.entries(); }
}
