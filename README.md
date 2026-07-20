# Web Toolkit

A modular, plugin-based Chrome Extension (Manifest V3) that bundles independent developer/productivity tools into one lightweight, open-source install. Everything runs **100% locally** — no external servers, no analytics, no tracking.

![license](https://img.shields.io/badge/license-MIT-blue.svg)
![manifest](https://img.shields.io/badge/Manifest-V3-green.svg)

## Included modules

| Module | Status | What it does |
|---|---|---|
| **Page Palette** | ✅ Implemented | Extracts colors (background/text/border/gradient), typography, and CSS custom properties from the current page. Floating panel with copy-to-clipboard and JSON export. |
| **URL Cleaner** | ✅ Implemented | Strips tracking parameters (`utm_*`, `fbclid`, `gclid`, `ref`, `mc_cid`, `mc_eid`, …) from URLs. Right-click "Clean this URL", a keyboard shortcut, and automatic cleanup of copied links. |
| **JSON Viewer** | 🗺️ Planned | Pretty/tree view for JSON responses, search, path-copy, download. See [ARCHITECTURE.md](./ARCHITECTURE.md) for how to add it. |

Modules can be individually enabled/disabled from the popup or the settings page. Adding a new module never requires touching the module manager — see [Adding a module](#adding-a-module) below.

## Quick start

```bash
git clone https://github.com/your-org/web-toolkit.git
cd web-toolkit
npm install
npm run build
```

Then load it in Chrome:

1. Go to `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the generated `dist/` folder

For active development with hot-reload:

```bash
npm run dev
```

Full setup/build instructions: [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md).

## Architecture at a glance

```
src/
 ├── modules/            # Independent, self-contained plugins
 │    ├── page-palette/
 │    ├── url-cleaner/
 │    ├── registry.ts    # ← only file touched to register a new module
 │    └── catalog.ts     # metadata-only list, used by popup/options UI
 ├── core/
 │    ├── module-manager/  # register / enable / disable / lifecycle
 │    ├── storage/         # typed chrome.storage.local wrapper
 │    ├── permissions/     # optional-permission request helpers
 │    └── events/          # in-context typed event bus
 ├── popup/               # Dashboard popup (React)
 ├── options/             # Settings page (React)
 ├── background/          # MV3 service worker
 ├── content-script/      # Injected into every page
 └── shared/              # Types, constants, clipboard/util helpers
```

Full write-up: [ARCHITECTURE.md](./ARCHITECTURE.md).

## Adding a module

1. Create `src/modules/<your-module>/` with at least:
   - `manifest.ts` — static metadata (id, name, description, version, icon)
   - `index.ts` (or `.tsx`) — exports an object implementing `ExtensionModule`
2. Add one line to `src/modules/registry.ts` (`moduleManager.register(...)`)
3. Add one line to `src/modules/catalog.ts` so it shows up in the popup/settings UI

Nothing in `core/` needs to change. See `src/modules/page-palette` for a full example (DOM scanning + React panel + Zustand store) and `src/modules/url-cleaner` for a background/content-script hybrid example.

## Security & privacy

- No network requests are made by this extension — everything runs in-browser.
- No analytics, telemetry, or third-party scripts.
- `host_permissions: <all_urls>` is used only so Page Palette and URL Cleaner can run on any page you're viewing; it is never used to read data off-device.
- All settings are stored in `chrome.storage.local` on your machine.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
