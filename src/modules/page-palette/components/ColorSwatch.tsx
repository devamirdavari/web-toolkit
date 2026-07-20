import { useState } from "react";
import type { ColorEntry } from "@/modules/page-palette/types";
import { copyToClipboard } from "@/shared/clipboard";

export function ColorSwatch({ entry }: { entry: ColorEntry }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(entry.value);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }
  };

  const isGradient = entry.kind === "gradient";

  return (
    <button
      onClick={handleCopy}
      title="Click to copy"
      className="group flex items-center gap-2 rounded-md border border-devtool-border bg-devtool-panel px-2 py-1.5 text-left hover:border-devtool-accent transition-colors w-full"
    >
      <span
        className="h-6 w-6 shrink-0 rounded border border-devtool-border"
        style={isGradient ? { backgroundImage: entry.value } : { backgroundColor: entry.value }}
      />
      <span className="flex-1 min-w-0">
        <span className="block truncate text-xs font-mono text-devtool-text">{entry.value}</span>
        <span className="block text-[10px] text-devtool-muted">
          {entry.kind} · used {entry.usageCount}×
        </span>
      </span>
      <span className="text-[10px] text-devtool-accent opacity-0 group-hover:opacity-100 transition-opacity">
        {copied ? "Copied!" : "Copy"}
      </span>
    </button>
  );
}
