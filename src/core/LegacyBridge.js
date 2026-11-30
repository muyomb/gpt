/** Explicit bridge to globals created by the legacy classic script. */
export class LegacyBridge {
  constructor(scope = globalThis) {
    if (scope == null || (typeof scope !== "object" && typeof scope !== "function")) throw new TypeError("A global-like scope is required");
    this.scope = scope;
  }
  has(name) { return name in this.scope; }
  get(name, fallback = undefined) { return this.has(name) ? this.scope[name] : fallback; }
  require(name) {
    if (!this.has(name)) throw new ReferenceError("Legacy global " + name + " is unavailable");
    return this.scope[name];
  }
  call(name, ...args) {
    const fn = this.require(name);
    if (typeof fn !== "function") throw new TypeError("Legacy global " + name + " is not callable");
    return fn.apply(this.scope, args);
  }
  set(name, value) { this.scope[name] = value; return value; }
}
