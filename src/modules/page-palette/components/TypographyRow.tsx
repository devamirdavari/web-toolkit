import { useState } from "react";
import type { FontEntry } from "@/modules/page-palette/types";
import { primaryFontName } from "@/modules/page-palette/services/font-extractor";
import { copyToClipboard } from "@/shared/clipboard";

export function TypographyRow({ entry }: { entry: FontEntry }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const css = `font-family: ${entry.fontFamily};\nfont-size: ${entry.fontSize};\nfont-weight: ${entry.fontWeight};\nline-height: ${entry.lineHeight};`;
    const ok = await copyToClipboard(css);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }
  };

  return (
    <button
      onClick={handleCopy}
      title="Click to copy CSS"
      className="group flex items-center justify-between rounded-md border border-devtool-border bg-devtool-panel px-2 py-1.5 text-left hover:border-devtool-accent transition-colors w-full"
    >
      <span className="min-w-0">
        <span
          className="block truncate text-sm text-devtool-text"
          style={{ fontFamily: entry.fontFamily, fontWeight: entry.fontWeight as unknown as number }}
        >
          {primaryFontName(entry.fontFamily)}
        </span>
        <span className="block text-[10px] text-devtool-muted font-mono">
          {entry.fontSize} · {entry.fontWeight} · lh {entry.lineHeight}
        </span>
      </span>
      <span className="text-[10px] text-devtool-accent opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
        {copied ? "Copied!" : "Copy"}
      </span>
    </button>
  );
}
