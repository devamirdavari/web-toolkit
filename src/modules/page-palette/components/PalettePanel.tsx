import { useState } from "react";
import { usePagePaletteStore } from "@/modules/page-palette/hooks/usePagePaletteStore";
import { ColorSwatch } from "@/modules/page-palette/components/ColorSwatch";
import { TypographyRow } from "@/modules/page-palette/components/TypographyRow";
import { downloadJson } from "@/shared/clipboard";

type Tab = "colors" | "typography" | "variables";

export function PalettePanel() {
  const { isOpen, isScanning, result, close, rescan } = usePagePaletteStore();
  const [tab, setTab] = useState<Tab>("colors");

  if (!isOpen) return null;

  const handleExport = () => {
    if (!result) return;
    const host = new URL(result.url).hostname.replace(/\W+/g, "-");
    downloadJson(`page-palette-${host}.json`, result);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[2147483647] w-80 max-h-[70vh] flex flex-col rounded-lg border border-devtool-border bg-devtool-bg text-devtool-text shadow-2xl font-sans">
      <header className="flex items-center justify-between px-3 py-2 border-b border-devtool-border">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-devtool-accent" />
          <h2 className="text-sm font-semibold">Page Palette</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={rescan}
            className="text-xs px-2 py-1 rounded hover:bg-devtool-panel text-devtool-muted hover:text-devtool-text"
            title="Rescan page"
          >
            ⟳
          </button>
          <button
            onClick={close}
            className="text-xs px-2 py-1 rounded hover:bg-devtool-panel text-devtool-muted hover:text-devtool-text"
            title="Close"
          >
            ✕
          </button>
        </div>
      </header>

      <nav className="flex border-b border-devtool-border text-xs">
        {(["colors", "typography", "variables"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-1.5 capitalize ${
              tab === t
                ? "text-devtool-accent border-b-2 border-devtool-accent"
                : "text-devtool-muted hover:text-devtool-text"
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {isScanning && <p className="text-xs text-devtool-muted p-2">Scanning page…</p>}

        {!isScanning && result && tab === "colors" && (
          <>
            {result.colors.length === 0 && <p className="text-xs text-devtool-muted p-2">No colors found.</p>}
            {result.colors.map((entry, i) => (
              <ColorSwatch key={`${entry.kind}-${entry.value}-${i}`} entry={entry} />
            ))}
          </>
        )}

        {!isScanning && result && tab === "typography" && (
          <>
            {result.fonts.length === 0 && <p className="text-xs text-devtool-muted p-2">No fonts found.</p>}
            {result.fonts.map((entry, i) => (
              <TypographyRow key={i} entry={entry} />
            ))}
          </>
        )}

        {!isScanning && result && tab === "variables" && (
          <>
            {result.cssVariables.length === 0 && (
              <p className="text-xs text-devtool-muted p-2">No CSS custom properties found.</p>
            )}
            {result.cssVariables.map((v) => (
              <div
                key={v.name}
                className="rounded-md border border-devtool-border bg-devtool-panel px-2 py-1.5 text-xs font-mono"
              >
                <span className="text-devtool-accent">{v.name}</span>
                <span className="text-devtool-muted">: {v.value}</span>
              </div>
            ))}
          </>
        )}
      </div>

      <footer className="border-t border-devtool-border p-2">
        <button
          onClick={handleExport}
          disabled={!result}
          className="w-full text-xs rounded-md bg-devtool-accent text-white py-1.5 font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Export JSON
        </button>
      </footer>
    </div>
  );
}
