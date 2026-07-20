import { moduleManager } from "@/core/module-manager";
import { registerAllModules } from "@/modules/registry";

// Runs in the page's isolated world. Modules that touch the live DOM
// (Page Palette) or clipboard/copy events (URL Cleaner) do their work
// here. Each enabled module mounts itself; nothing runs for modules
// the user has disabled.
registerAllModules();
void moduleManager.bootstrap();
