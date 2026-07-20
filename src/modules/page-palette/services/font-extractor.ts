import type { FontEntry } from "@/modules/page-palette/types";

/**
 * Walks the DOM (capped for performance) collecting the computed
 * typography (family/size/weight/line-height) combinations in use,
 * deduplicated and ranked by usage count.
 */
export function extractFonts(root: Document = document): FontEntry[] {
  const map = new Map<string, FontEntry>();
  const elements = root.querySelectorAll<HTMLElement>("*");
  const MAX_ELEMENTS = 4000;
  const total = Math.min(elements.length, MAX_ELEMENTS);

  for (let i = 0; i < total; i++) {
    const el = elements[i];
    // Skip elements with no rendered text to avoid noise from wrapper divs.
    if (!hasDirectText(el)) continue;

    const style = getComputedStyle(el);
    const fontFamily = style.fontFamily;
    const fontSize = style.fontSize;
    const fontWeight = style.fontWeight;
    const lineHeight = style.lineHeight;
    const key = `${fontFamily}|${fontSize}|${fontWeight}|${lineHeight}`;

    const existing = map.get(key);
    if (existing) {
      existing.usageCount += 1;
    } else {
      map.set(key, { fontFamily, fontSize, fontWeight, lineHeight, usageCount: 1 });
    }
  }

  return Array.from(map.values()).sort((a, b) => b.usageCount - a.usageCount);
}

function hasDirectText(el: HTMLElement): boolean {
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE && (node.textContent ?? "").trim().length > 0) {
      return true;
    }
  }
  return false;
}

/** Cleans a font-family stack down to its primary (first) font name. */
export function primaryFontName(fontFamily: string): string {
  const first = fontFamily.split(",")[0] ?? fontFamily;
  return first.replace(/["']/g, "").trim();
}
