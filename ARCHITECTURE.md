# Architecture

## Goals

1. **Modularity** — each tool is an independent, self-contained plugin. The core never hardcodes a module's behavior.
2. **Predictable lifecycle** — every module implements the same `initialize()` / `destroy()` contract, so enabling/disabling is always clean (no leaked listeners, no orphaned DOM nodes).
3. **Multi-context awareness** — a Manifest V3 extension runs the same source in several isolated JS worlds (background service worker, content-script, popup, options page). The module system is designed so a single module definition can behave differently depending on which context it's running in, without the core knowing about that distinction.
4. **Zero network dependency** — every module operates purely on data already available in the browser (the current page's DOM, the current tab's URL, clipboard events). No `fetch` calls to anything outside the browser.

## The `ExtensionModule` contract

```ts
interface ExtensionModule {
  id: string;
  name: string;
  description: string;
  version: string;
  enabled: boolean;
  permissions?: string[];
  icon?: string;
  initialize(): void | Promise<void>;
  destroy(): void | Promise<void>;
}
```

- `initialize()` must be **idempotent-safe**: the `ModuleManager` guarantees it only calls `initialize()` once per "enabled" transition, but modules still guard against double-mounting defensively (see `page-palette/index.tsx`).
- `destroy()` must remove *everything* `initialize()` added — DOM nodes, event listeners, `chrome.*` listeners, context-menu entries, timers. This is what makes "disable module" actually stop all its code from running, rather than just hiding UI.

## `ModuleManager` (`src/core/module-manager`)

- `register(module)` — adds a module definition to the in-memory registry. Called once per execution context, from `src/modules/registry.ts`.
- `bootstrap()` — reads persisted enable/disable state from `chrome.storage.local` (defaulting to "enabled" for modules the user has never toggled), then calls `initialize()` on every module that should be active. Also subscribes to `chrome.storage.onChanged` so that toggling a module in the popup instantly enables/disables it in every other open context (background, any tab's content-script) without a page reload.
- `enable(id)` / `disable(id)` / `toggle(id)` — persist the new state and drive the lifecycle in the *current* context.

Each context (background, content-script per tab, popup, options) instantiates its **own** `ModuleManager` singleton (module-level `export const moduleManager = new ModuleManager()`), but they all read/write the same `chrome.storage.local` key, which is what keeps them in sync.

## Registry vs. Catalog

Two intentionally separate files avoid pulling DOM-manipulation code into UI bundles that don't need it:

- **`src/modules/registry.ts`** — imports the *runtime* module objects (including their `initialize`/`destroy` implementations) and registers them with `moduleManager`. Imported only by `background/index.ts` and `content-script/index.ts`, the two contexts that actually need to run module code.
- **`src/modules/catalog.ts`** — imports only the lightweight `manifest.ts` metadata (id/name/description/icon) from each module. Imported by the popup and options page, which only need to *display* modules and toggle their enabled flag in storage — they never call `initialize()`/`destroy()` themselves.

## Storage (`src/core/storage`)

A single JSON blob is kept under one `chrome.storage.local` key (`web-toolkit:settings`):

```ts
interface WebToolkitStorage {
  modules: Record<string, { enabled: boolean; config?: Record<string, unknown> }>;
  theme: "dark" | "light" | "system";
  shortcuts: Record<string, string>;
}
```

Keeping everything under one key makes export/import (Settings → Storage & backup) a single `JSON.stringify`/`JSON.parse` round-trip, and makes `chrome.storage.onChanged` events trivial to listen for (one key to watch).

## Permissions (`src/core/permissions`)

Base permissions (`storage`, `activeTab`, `scripting`, `contextMenus`, `clipboardWrite`) are declared directly in `manifest.json` since every bundled module needs at least a subset of them. A module that needs something more invasive (e.g. a future "Screenshot Tool" wanting `<all_urls>` host access beyond `activeTab`) declares it in its own `manifest.ts` via the optional `permissions` field; `core/permissions` provides `requestPermissions()`/`removePermissions()` helpers to request those **optional** permissions at runtime (via `chrome.permissions.request`), rather than bloating the extension's install-time permission prompt for every user regardless of which modules they actually use.

## Events (`src/core/events`)

A minimal typed pub/sub (`EventBus`) for communication *within* a single JS execution context — e.g. a module wanting to notify the module manager it finished an async init step. It is **not** used for cross-context messaging; that goes through `chrome.runtime.sendMessage` / `chrome.tabs.sendMessage` / `chrome.storage.onChanged`, which are the only channels that actually cross the background/content-script/popup boundary in MV3.

## Module deep dive: Page Palette

- `services/color-extractor.ts`, `services/font-extractor.ts` — pure functions that walk `document.querySelectorAll("*")` (capped at 4000 elements for performance) and use `getComputedStyle` to collect deduplicated color/typography usage, ranked by frequency. CSS custom properties are collected separately by walking accessible (same-origin) stylesheets' `CSSRuleList`.
- `hooks/usePagePaletteStore.ts` — a small Zustand store holding panel open/closed state and the last scan result, shared between the mount point and any component that needs it.
- `components/PalettePanel.tsx` — the floating panel UI (colors / typography / CSS variables tabs, copy-to-clipboard, export JSON).
- `index.tsx` — the `ExtensionModule` implementation. `initialize()` mounts a React root into a plain `<div>` appended to `document.body`; `destroy()` unmounts and removes it. (A future improvement noted in the code: mounting inside a `ShadowRoot` would fully isolate the panel's Tailwind classes from host-page CSS.)

## Module deep dive: URL Cleaner

This module is a good example of **one module, two contexts**:

- In the **background service worker**, `initialize()` registers the "Clean this URL" context-menu item and a `chrome.commands` keyboard-shortcut listener.
- In the **content-script**, `initialize()` instead listens for the browser's native `copy` event and, if the current text selection looks like a URL with tracking parameters, rewrites the clipboard payload before the copy completes.

Both branches share the same pure `cleanUrl()` function from `services/clean-url.ts`, so the tracking-parameter list only has to be maintained in one place.

## Future modules

Because nothing in `core/` references a specific module id, adding **Screenshot Tool**, **Image Downloader**, **Color Picker**, **Markdown Copier**, or **Local Storage Manager** only requires:

1. A new `src/modules/<id>/` folder implementing `ExtensionModule`.
2. One import line in `src/modules/registry.ts`.
3. One import line in `src/modules/catalog.ts`.
