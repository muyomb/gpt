/** Adapter that delegates platform selection to the legacy KeyDefine object. */
export class KeyMap {
  constructor(source) {
    if (!source || typeof source !== "object") throw new TypeError("KeyMap requires KeyDefine");
    this.source = source;
  }
  initialize() {
    if (typeof this.source.init !== "function") throw new TypeError("KeyDefine.init() is unavailable");
    this.source.init();
    return this;
  }
  get(name, fallback = undefined) { return Object.hasOwn(this.source, name) ? this.source[name] : fallback; }
  has(name) { return Object.hasOwn(this.source, name); }
  snapshot() { return Object.freeze({ ...this.source }); }
}
