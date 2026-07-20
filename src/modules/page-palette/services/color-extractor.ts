import type { ColorEntry, CssVariableEntry } from "@/modules/page-palette/types";

const IGNORED_VALUES = new Set(["transparent", "rgba(0, 0, 0, 0)", "none", "initial", "inherit", "unset", ""]);

function isMeaningfulColor(value: string): boolean {
  return !IGNORED_VALUES.has(value.trim());
}

/**
 * Walks every element currently in the DOM (capped for performance) and
 * collects computed background/text/border colors, deduplicating by
 * value + kind while counting how many elements use each one.
 */
export function extractColors(root: Document = document): ColorEntry[] {
  const map = new Map<string, ColorEntry>();
  const elements = root.querySelectorAll<HTMLElement>("*");
  const MAX_ELEMENTS = 4000;
  const total = Math.min(elements.length, MAX_ELEMENTS);

  for (let i = 0; i < total; i++) {
    const el = elements[i];
    const style = getComputedStyle(el);

    addColor(map, style.backgroundColor, "background");
    addColor(map, style.color, "text");
    addColor(map, style.borderColor || style.borderTopColor, "border");

    const bgImage = style.backgroundImage;
    if (bgImage && bgImage.includes("gradient")) {
      addColor(map, bgImage, "gradient");
    }
  }

  return Array.from(map.values()).sort((a, b) => b.usageCount - a.usageCount);
}

function addColor(map: Map<string, ColorEntry>, value: string, kind: ColorEntry["kind"]): void {
  if (!value || !isMeaningfulColor(value)) return;
  const key = `${kind}:${value}`;
  const existing = map.get(key);
  if (existing) {
    existing.usageCount += 1;
  } else {
    map.set(key, { value, kind, usageCount: 1 });
  }
}

/**
 * Scans same-origin stylesheets for custom properties (--foo: bar)
 * declared on :root / html / body selectors. Cross-origin stylesheets
 * throw a SecurityError on `.cssRules` access and are silently skipped.
 */
export function extractCssVariables(): CssVariableEntry[] {
  const results = new Map<string, string>();

  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // cross-origin stylesheet, inaccessible per CORS
    }
    scanRules(rules, results);
  }

  return Array.from(results.entries()).map(([name, value]) => ({ name, value }));
}

function scanRules(rules: CSSRuleList, results: Map<string, string>): void {
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSStyleRule) {
      for (const prop of Array.from(rule.style)) {
        if (prop.startsWith("--")) {
          const value = rule.style.getPropertyValue(prop).trim();
          if (value) results.set(prop, value);
        }
      }
    } else if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule) {
      scanRules(rule.cssRules, results);
    }
  }
}
