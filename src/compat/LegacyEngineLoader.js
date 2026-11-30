/**
 * Loads a classic-script bundle once so its var/function declarations remain
 * available to the legacy application as globals.
 */
export class LegacyEngineLoader {
  #promise = null;

  constructor({
    src = "./GTD.min_20251002_1000.js",
    documentRef = globalThis.document,
    timeout = 30_000,
    id = "gpt-legacy-engine"
  } = {}) {
    if (!documentRef?.createElement) throw new Error("A browser document is required");
    this.src = src;
    this.document = documentRef;
    this.timeout = timeout;
    this.id = id;
    this.state = "idle";
  }

  load() {
    if (this.#promise) return this.#promise;
    const existing = this.document.getElementById(this.id);
    if (existing?.dataset.loaded === "true") {
      this.state = "loaded";
      return Promise.resolve(existing);
    }

    this.state = "loading";
    this.#promise = new Promise((resolve, reject) => {
      const script = existing || this.document.createElement("script");
      let timer;

      const finish = (error) => {
        clearTimeout(timer);
        script.removeEventListener("load", onLoad);
        script.removeEventListener("error", onError);
        if (error) {
          this.state = "failed";
          this.#promise = null;
          reject(error);
        } else {
          script.dataset.loaded = "true";
          this.state = "loaded";
          resolve(script);
        }
      };
      const onLoad = () => finish();
      const onError = () => finish(new Error(`Unable to load legacy engine: ${this.src}`));

      script.id = this.id;
      script.async = false;
      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", onError, { once: true });
      timer = setTimeout(
        () => finish(new Error(`Legacy engine load timed out after ${this.timeout}ms`)),
        this.timeout
      );

      if (!existing) {
        script.src = this.src;
        (this.document.head || this.document.documentElement).appendChild(script);
      }
    });
    return this.#promise;
  }
}
