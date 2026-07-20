import { useEffect, useRef, useState } from "react";
import { exportSettings, importSettings, getStorage } from "@/core/storage";
import { downloadJson } from "@/shared/clipboard";

export function StorageSection() {
  const [bytesInUse, setBytesInUse] = useState<number | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    chrome.storage.local.getBytesInUse(null, (bytes) => setBytesInUse(bytes));
  }, [status]);

  const handleExport = async () => {
    const json = await exportSettings();
    downloadJson("web-toolkit-settings.json", JSON.parse(json));
    setStatus("Settings exported.");
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importSettings(text);
      setStatus("Settings imported successfully. Reload the extension to apply.");
    } catch (err) {
      setStatus(`Import failed: ${err instanceof Error ? err.message : "invalid file"}`);
    } finally {
      e.target.value = "";
    }
  };

  const handleClearStorage = async () => {
    if (!confirm("This will reset all Web Toolkit settings to defaults. Continue?")) return;
    await chrome.storage.local.clear();
    await getStorage(); // re-seeds defaults on next read
    setStatus("Storage cleared. Defaults restored.");
  };

  return (
    <section id="storage" className="space-y-3">
      <h2 className="text-lg font-semibold text-devtool-text">Storage</h2>
      <p className="text-sm text-devtool-muted">
        All settings live in chrome.storage.local on this device only. Nothing is sent anywhere.
      </p>

      <div className="rounded-lg border border-devtool-border bg-devtool-panel p-4 space-y-3">
        <p className="text-sm text-devtool-text">
          Storage used: <span className="font-mono">{bytesInUse === null ? "…" : `${bytesInUse} bytes`}</span>
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExport}
            className="text-xs rounded-md bg-devtool-accent text-white px-3 py-1.5 font-medium hover:opacity-90"
          >
            Export settings
          </button>
          <button
            onClick={handleImportClick}
            className="text-xs rounded-md border border-devtool-border px-3 py-1.5 hover:border-devtool-accent hover:text-devtool-accent"
          >
            Import settings
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={handleFileChange} />
          <button
            onClick={handleClearStorage}
            className="text-xs rounded-md border border-red-900 text-red-400 px-3 py-1.5 hover:bg-red-950"
          >
            Reset to defaults
          </button>
        </div>

        {status && <p className="text-xs text-devtool-muted">{status}</p>}
      </div>
    </section>
  );
}
