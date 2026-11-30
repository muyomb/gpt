import { EventBus } from "./EventBus.js";

const PART_COUNT = 12;
const PART_PATH = index => `../legacy/part-${String(index).padStart(2, "0")}.js`;

/**
 * Loads the original engine as ordered classic scripts.
 * Classic-script execution is intentional: the source relies on shared globals.
 */
export class EngineRuntime {
  #document;
  #baseUrl;
  #events;
  #loadPromise = null;
  #loaded = new Set();
  #state = "idle";

  constructor({ document = globalThis.document, baseUrl = import.meta.url, events = new EventBus() } = {}) {
    this.#document = document;
    this.#baseUrl = baseUrl;
    this.#events = events;
  }

  get state() { return this.#state; }
  get loadedParts() { return [...this.#loaded]; }
  get events() { return this.#events; }

  load() {
    if (this.#state === "ready") return Promise.resolve(this);
    if (this.#loadPromise) return this.#loadPromise;
    if (!this.#document?.createElement) {
      return Promise.reject(new Error("EngineRuntime requires a browser document."));
    }

    this.#state = "loading";
    this.#loadPromise = this.#loadParts()
      .then(() => {
        this.#state = "ready";
        this.#events.emit("ready", this);
        return this;
      })
      .catch(error => {
        this.#state = "failed";
        this.#events.emit("error", error);
        this.#loadPromise = null;
        throw error;
      });

    return this.#loadPromise;
  }

  async #loadParts() {
    for (let index = 1; index <= PART_COUNT; index++) {
      if (this.#loaded.has(index)) continue;
      await this.#loadScript(new URL(PART_PATH(index), this.#baseUrl).href, index);
      this.#loaded.add(index);
      this.#events.emit("part:loaded", index);
    }
  }

  #loadScript(src, index) {
    return new Promise((resolve, reject) => {
      const script = this.#document.createElement("script");
      script.src = src;
      script.async = false;
      script.dataset.enginePart = String(index);
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        reject(new Error(`Failed to load legacy engine part ${index}: ${src}`));
      };
      (this.#document.head || this.#document.body || this.#document.documentElement).append(script);
    });
  }
}
