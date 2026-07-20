# Contributing to Web Toolkit

Thanks for considering a contribution! This project is intentionally structured so that adding a self-contained tool doesn't require understanding the whole codebase.

## Ground rules

- **No network calls.** Every module must work fully offline, operating only on data already available in the browser (current page DOM, current tab URL, clipboard). PRs that add `fetch`/`XMLHttpRequest`/analytics/telemetry will be declined.
- **Clean up after yourself.** If your module's `initialize()` adds an event listener, creates a DOM node, or registers a `chrome.*` listener, its `destroy()` must remove it. Toggling a module off should leave zero trace.
- **TypeScript strict mode.** The project builds with `strict: true`; please don't introduce `any` without a good reason (and a comment explaining it).
- **Match the existing style.** Tailwind utility classes using the `devtool-*` design tokens (see `tailwind.config.js`), dark-mode-first, DevTools-inspired visuals.

## Adding a new module

1. `mkdir src/modules/<your-module-id>`
2. Create `manifest.ts`:
   ```ts
   export const yourModuleManifest = {
     id: "your-module-id",
     name: "Human Readable Name",
     description: "One sentence describing what it does.",
     version: "0.1.0",
     icon: "your-icon-key",
     permissions: [] as string[]
   } as const;
   ```
3. Create `index.ts` (or `.tsx` if it needs React) exporting an object implementing `ExtensionModule` (see `src/shared/types.ts`).
4. Wire it up:
   - Add `moduleManager.register(yourModule)` to `src/modules/registry.ts`
   - Add `yourModuleManifest` to the array in `src/modules/catalog.ts`
5. If your module needs a settings section in the options page, add it to `src/options/sections/` and render it from `src/options/App.tsx`.
6. Run `npm run lint` (type-checks) and `npm run build` before opening a PR.

## Pull request checklist

- [ ] Module cleans up fully in `destroy()`
- [ ] No new network requests introduced
- [ ] `npm run lint` passes
- [ ] `npm run build` produces a working unpacked extension (test by loading `dist/` in `chrome://extensions`)
- [ ] README/ARCHITECTURE updated if you changed public-facing behavior or core structure
- [ ] Screenshots/GIF in the PR description for anything with a visible UI change

## Reporting bugs / requesting features

Please open a GitHub issue with:
- Chrome version
- Steps to reproduce (for bugs)
- Which module is affected

## Code of conduct

Be respectful, assume good intent, and keep discussion focused on the code. This is a small open-source project maintained by volunteers.
