import { createRoot, type Root } from "react-dom/client";
import type { ExtensionModule, RuntimeMessage } from "@/shared/types";
import { pagePaletteManifest } from "@/modules/page-palette/manifest";
import { PalettePanel } from "@/modules/page-palette/components/PalettePanel";
import { usePagePaletteStore } from "@/modules/page-palette/hooks/usePagePaletteStore";
import { MESSAGE_TYPES } from "@/shared/constants";

const MOUNT_ID = "web-toolkit-page-palette-root";

let root: Root | null = null;
let container: HTMLDivElement | null = null;
let messageListener: ((message: RuntimeMessage) => void) | null = null;

/**
 * Page Palette module. Only meaningful inside the content-script
 * execution context (it manipulates the live page DOM). Registering it
 * in other contexts, like the options page, is harmless because
 * initialize()/destroy() are only invoked there if this module is
 * actually enabled, and they no-op gracefully if `document.body`
 * doesn't behave like a normal page (chrome.storage still records state).
 */
export const pagePaletteModule: ExtensionModule = {
  ...pagePaletteManifest,
  enabled: true,

  initialize() {
    if (container) return; // already mounted

    container = document.createElement("div");
    container.id = MOUNT_ID;
    document.body.appendChild(container);

    root = createRoot(container);
    root.render(<PalettePanel />);

    messageListener = (message: RuntimeMessage) => {
      if (message.type === MESSAGE_TYPES.PAGE_PALETTE_SCAN) {
        usePagePaletteStore.getState().toggle();
      }
    };
    chrome.runtime.onMessage.addListener(messageListener);
  },

  destroy() {
    if (messageListener) {
      chrome.runtime.onMessage.removeListener(messageListener);
      messageListener = null;
    }
    root?.unmount();
    root = null;
    container?.remove();
    container = null;
  }
};
