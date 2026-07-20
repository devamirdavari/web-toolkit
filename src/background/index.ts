import { moduleManager } from "@/core/module-manager";
import { registerAllModules } from "@/modules/registry";

// The background service worker is where modules that need privileged
// APIs (contextMenus, commands, alarms, etc.) run. Each execution
// context gets its own ModuleManager instance and independently reacts
// to the same chrome.storage.local state, so enabling/disabling a
// module from the popup is instantly reflected here too.
registerAllModules();
void moduleManager.bootstrap();

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.info("[Web Toolkit] Installed. All processing stays local — no external servers, no analytics.");
  }
});
