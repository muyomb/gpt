import { LegacyBridge } from "../core/LegacyBridge.js";

/**
 * Thin scene adapter. Scene constants and transitions remain owned by the
 * original game until each scene has a tested modular replacement.
 */
export class SceneController {
  constructor(scope = globalThis) {
    this.legacy = new LegacyBridge(scope);
  }

  get current() {
    return this.legacy.get("glo")?.scene?.cur;
  }

  get previous() {
    return this.legacy.get("glo")?.scene?.before;
  }

  enter(sceneId) {
    const glo = this.legacy.require("glo");
    if (!glo.scene) throw new Error("Legacy scene state is not initialized");
    glo.scene.before = glo.scene.cur;
    glo.scene.cur = sceneId;
    return { previous: glo.scene.before, current: glo.scene.cur };
  }

  invoke(name, ...args) {
    return this.legacy.call(name, ...args);
  }
}
