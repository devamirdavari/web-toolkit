import { pagePaletteManifest } from "@/modules/page-palette/manifest";
import { urlCleanerManifest } from "@/modules/url-cleaner/manifest";

/**
 * Metadata-only catalog used by the popup and options UI to render
 * module cards without importing any DOM-manipulation runtime code.
 * Keep this list in sync with src/modules/registry.ts — add one line
 * here and one line there per new module.
 */
export const moduleCatalog = [pagePaletteManifest, urlCleanerManifest] as const;

export type ModuleManifest = (typeof moduleCatalog)[number];
