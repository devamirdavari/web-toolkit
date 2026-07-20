export const DEFAULT_THEME = "dark" as const;

/** Default enabled state for a brand-new module the user has never seen before. */
export const DEFAULT_MODULE_ENABLED = true;

export const MESSAGE_TYPES = {
  GET_MODULE_STATE: "web-toolkit/get-module-state",
  TOGGLE_MODULE: "web-toolkit/toggle-module",
  PAGE_PALETTE_SCAN: "web-toolkit/page-palette/scan",
  PAGE_PALETTE_RESULT: "web-toolkit/page-palette/result",
  URL_CLEANER_CLEAN: "web-toolkit/url-cleaner/clean",
  URL_CLEANER_CONTEXT_MENU_CLICKED: "web-toolkit/url-cleaner/context-menu-clicked"
} as const;
