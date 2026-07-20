import type { ExtensionModule } from "@/shared/types";
import { urlCleanerManifest } from "@/modules/url-cleaner/manifest";
import { cleanUrl, hasTrackingParams } from "@/modules/url-cleaner/services/clean-url";

const CONTEXT_MENU_ID = "web-toolkit-clean-this-url";

let copyListener: ((event: ClipboardEvent) => void) | null = null;
let contextMenuClickListener: ((info: chrome.contextMenus.OnClickData, tab?: chrome.tabs.Tab) => void) | null = null;
let commandListener: ((command: string) => void) | null = null;

const isBackgroundContext = () => typeof chrome !== "undefined" && !!chrome.contextMenus;
const isContentScriptContext = () => typeof document !== "undefined" && typeof window !== "undefined";

/**
 * URL Cleaner module. Behaves differently depending on which execution
 * context it is running in (each context bootstraps its own
 * ModuleManager instance):
 *  - Background (service worker): registers the "Clean this URL"
 *    context-menu entry and the keyboard command.
 *  - Content-script: intercepts copy events and rewrites clipboard
 *    text when the copied content is a URL with tracking parameters.
 */
export const urlCleanerModule: ExtensionModule = {
  ...urlCleanerManifest,
  enabled: true,

  initialize() {
    if (isBackgroundContext()) {
      chrome.contextMenus.create(
        {
          id: CONTEXT_MENU_ID,
          title: "Clean this URL",
          contexts: ["link", "page"]
        },
        () => void chrome.runtime.lastError // swallow "already exists" on hot reload
      );

      contextMenuClickListener = (info, tab) => {
        if (info.menuItemId !== CONTEXT_MENU_ID) return;
        const target = info.linkUrl ?? info.pageUrl;
        if (!target) return;
        const cleaned = cleanUrl(target);
        if (tab?.id !== undefined) {
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: (text: string) => navigator.clipboard.writeText(text),
            args: [cleaned]
          });
        }
      };
      chrome.contextMenus.onClicked.addListener(contextMenuClickListener);

      commandListener = (command) => {
        if (command !== "clean-current-url") return;
        chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
          if (!tab?.url || tab.id === undefined) return;
          const cleaned = cleanUrl(tab.url);
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: (text: string) => navigator.clipboard.writeText(text),
            args: [cleaned]
          });
        });
      };
      chrome.commands.onCommand.addListener(commandListener);
      return;
    }

    if (isContentScriptContext()) {
      copyListener = (event: ClipboardEvent) => {
        const selection = window.getSelection()?.toString().trim();
        if (!selection || !hasTrackingParams(selection)) return;
        const cleaned = cleanUrl(selection);
        event.clipboardData?.setData("text/plain", cleaned);
        event.preventDefault();
      };
      document.addEventListener("copy", copyListener);
    }
  },

  destroy() {
    if (contextMenuClickListener) {
      chrome.contextMenus.onClicked.removeListener(contextMenuClickListener);
      contextMenuClickListener = null;
    }
    if (commandListener) {
      chrome.commands.onCommand.removeListener(commandListener);
      commandListener = null;
    }
    if (isBackgroundContext()) {
      chrome.contextMenus.remove(CONTEXT_MENU_ID, () => void chrome.runtime.lastError);
    }
    if (copyListener) {
      document.removeEventListener("copy", copyListener);
      copyListener = null;
    }
  }
};
