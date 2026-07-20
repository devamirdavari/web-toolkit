import type { PagePaletteResult } from "@/modules/page-palette/types";
import { extractColors, extractCssVariables } from "@/modules/page-palette/services/color-extractor";
import { extractFonts } from "@/modules/page-palette/services/font-extractor";

export function scanPage(): PagePaletteResult {
  return {
    url: window.location.href,
    scannedAt: new Date().toISOString(),
    colors: extractColors(),
    fonts: extractFonts(),
    cssVariables: extractCssVariables()
  };
}
