# Development setup & build instructions

## Prerequisites

- Node.js 18+ and npm
- Google Chrome (or any Chromium-based browser: Edge, Brave, Arc, …)

## Install dependencies

```bash
npm install
```

> This project isn't published to npm — you're expected to clone the repo and install dependencies locally, which is what you've just done by downloading/unzipping it.

## Development (hot reload)

```bash
npm run dev
```

This starts Vite in watch mode via the [`@crxjs/vite-plugin`](https://crxjs.dev/vite-plugin), which rebuilds `dist/` on every file save and (once loaded in Chrome) triggers the extension to auto-reload.

1. Run `npm run dev`
2. Go to `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, select the `dist/` folder
3. Keep the terminal running — edits to any file under `src/` rebuild automatically and the extension reloads itself in Chrome

## Production build

```bash
npm run build
```

Output goes to `dist/`. This folder is a complete, loadable, unpacked Chrome extension — it's also what you'd zip up for the Chrome Web Store.

To package it for distribution:

```bash
cd dist
zip -r ../web-toolkit.zip .
```

## Type checking

```bash
npm run lint
```

Runs `tsc --noEmit` across the whole project (strict mode).

## Project scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Vite build in watch mode, for local development |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the built popup/options HTML outside the extension shell (limited — `chrome.*` APIs won't work) |
| `npm run lint` | TypeScript type-check only, no emit |

## Folder you should never edit directly

`dist/` is generated. It's git-ignored and gets wiped on every build (`emptyOutDir: true` in `vite.config.ts`).

## Troubleshooting

- **"Service worker registration failed"** — usually means a syntax/type error in `src/background/index.ts` or something it imports. Check the Vite terminal output; `tsc -b` runs before `vite build` in `npm run build` and will surface most issues before they even reach Chrome.
- **Content script changes don't show up** — after `npm run dev` rebuilds, existing tabs need a manual refresh; only newly-opened tabs (or a refreshed one) get the updated content script.
- **Context menu item duplicated after reload** — harmless during development; `chrome.contextMenus.create` errors are swallowed on purpose (`chrome.runtime.lastError`) since Chrome keeps the previous menu registered briefly during hot-reload.
