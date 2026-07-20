import { moduleManager } from "@/core/module-manager";
import { pagePaletteModule } from "@/modules/page-palette";
import { urlCleanerModule } from "@/modules/url-cleaner";

/**
 * The ONLY place that needs to change when adding a new module.
 * Each module lives in its own folder under src/modules/<id>/ and
 * exports a single object implementing ExtensionModule. Import it
 * here and register it — nothing else in core/ needs to know it exists.
 *
 * To add a module:
 *   1. Create src/modules/<your-module>/index.ts exporting an
 *      ExtensionModule (see src/modules/page-palette for a template).
 *   2. Import it below and call moduleManager.register(yourModule).
 */
export function registerAllModules(): void {
  moduleManager.register(pagePaletteModule);
  moduleManager.register(urlCleanerModule);
}
