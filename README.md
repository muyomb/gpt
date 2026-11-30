# GPT Engine Modernization

Compatibility-first modernization workspace for the legacy game engine.

## Current state

The repository now contains a small ES-module foundation and adapters for the existing browser runtime. The supplied source file, GTD.min_20251002_1000.js, is approximately 8.26 MB and tightly coupled to browser globals. It has not yet been committed to this repository: the initial single-file upload exceeded the connector's request limit. A full behaviour-preserving rewrite has **not** been completed or regression-verified. Keep the original bundle loaded as a classic script while migrating.

## Modules

- src/core/Registry.js — Map-backed keyed registry.
- src/core/EventBus.js — event dispatcher with unsubscribe and once support.
- src/core/LegacyBridge.js — explicit access to legacy globals.
- src/input/KeyMap.js — adapter around platform-specific KeyDefine.
- src/core/Engine.js — service orchestration, lifecycle events, and explicit legacy attachment.
- src/compat/LegacyEngineLoader.js — deduplicating classic-script loader.
- src/game/SceneController.js — compatibility adapter for existing scene state.
- src/index.js — public exports.

## Integration

Load the legacy bundle first as a classic script, then import src/index.js from a module. The adapters do not initialize the game, change platform selection, or overwrite existing globals.

## Migration rules

Preserve legacy names and behaviour. Do not change timing, rendering order, storage keys, event names, or platform branches without regression tests. Migrate one subsystem at a time. A smaller file is not evidence of equivalent behaviour; size reduction is accepted only after tests pass.

Verify input, scene transitions, UI, storage, timers, animation, and network behaviour on every supported target before removing legacy code.
