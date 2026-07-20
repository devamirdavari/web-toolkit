/**
 * Static metadata for the Page Palette module.
 * Kept separate from index.ts so UI surfaces (popup/options) can display
 * module info without pulling in the DOM-scanning runtime code.
 */
export const pagePaletteManifest = {
  id: "page-palette",
  name: "Page Palette",
  description: "Extract colors, fonts and CSS variables from the current page's design system.",
  version: "0.1.0",
  icon: "palette",
  permissions: [] as string[]
} as const;
