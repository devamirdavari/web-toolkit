import { create } from "zustand";
import type { PagePaletteResult } from "@/modules/page-palette/types";
import { scanPage } from "@/modules/page-palette/services/scan";

interface PagePaletteState {
  isOpen: boolean;
  isScanning: boolean;
  result: PagePaletteResult | null;
  copiedValue: string | null;
  open: () => void;
  close: () => void;
  toggle: () => void;
  rescan: () => void;
  setCopiedValue: (value: string | null) => void;
}

export const usePagePaletteStore = create<PagePaletteState>((set, get) => ({
  isOpen: false,
  isScanning: false,
  result: null,
  copiedValue: null,

  open: () => {
    set({ isOpen: true });
    if (!get().result) get().rescan();
  },
  close: () => set({ isOpen: false }),
  toggle: () => {
    const { isOpen } = get();
    if (isOpen) {
      get().close();
    } else {
      get().open();
    }
  },
  rescan: () => {
    set({ isScanning: true });
    // Yield a frame so the "scanning" state can paint before the
    // (synchronous, potentially expensive) DOM walk blocks the thread.
    requestAnimationFrame(() => {
      const result = scanPage();
      set({ result, isScanning: false });
    });
  },
  setCopiedValue: (value) => set({ copiedValue: value })
}));
